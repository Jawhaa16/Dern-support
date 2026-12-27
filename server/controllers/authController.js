const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { db } = require('../config/db');

const secret = () => process.env.JWT_SECRET || 'development-only-secret-change-me';
const setAuthCookie = (res, user) => {
  const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, secret(), { expiresIn: '8h' });
  const csrfToken = crypto.randomBytes(24).toString('hex');
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 8 * 60 * 60 * 1000 });
  res.cookie('csrfToken', csrfToken, { httpOnly: false, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 8 * 60 * 60 * 1000 });
  res.setHeader('X-CSRF-Token', csrfToken);
};

function publicUser(row) {
  if (!row) return null;
  const customer = row.customer_id ? { id: row.customer_id, customerType: row.customer_type, companyName: row.company_name, contactPerson: row.contact_person, address: row.address, district: row.district } : null;
  return { id: row.id, fullName: row.full_name, email: row.email, phone: row.phone, role: row.role, isActive: row.is_active, customer };
}

exports.register = (req, res, next) => {
  try {
    const { customerType, fullName, email, phone, password, confirmPassword, companyName, contactPerson, address, district } = req.body;
    if (!['individual','business'].includes(customerType)) return res.status(422).json({ success:false, message:'Customer type must be individual or business' });
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(422).json({ success:false, message:'Enter a valid email address' });
    if (!password || password.length < 8) return res.status(422).json({ success:false, message:'Password must be at least 8 characters' });
    if (password !== confirmPassword) return res.status(422).json({ success:false, message:'Password confirmation does not match' });
    if (customerType === 'individual' && (!fullName || !phone)) return res.status(422).json({ success:false, message:'Full name and phone number are required' });
    if (customerType === 'business' && (!companyName || !contactPerson || !address)) return res.status(422).json({ success:false, message:'Company name, contact person and address are required' });

    if (db.prepare('SELECT id FROM users WHERE email = ?').get(email.trim().toLowerCase())) return res.status(409).json({ success:false, message:'Email address is already registered' });

    const transaction = db.transaction(() => {
      const passwordHash = bcrypt.hashSync(password, 10);
      const displayName = customerType === 'individual' ? fullName : contactPerson;
      const user = db.prepare('INSERT INTO users(full_name,email,password_hash,phone,role) VALUES (?,?,?,?,?)')
        .run(displayName.trim(), email.trim().toLowerCase(), passwordHash, phone || null, customerType).lastInsertRowid;
      db.prepare('INSERT INTO customers(user_id,customer_type,company_name,contact_person,address,district) VALUES (?,?,?,?,?,?)')
        .run(user, customerType, customerType === 'business' ? companyName : null, customerType === 'business' ? contactPerson : null, address || null, district || null);
      return user;
    });
    const userId = transaction();
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    setAuthCookie(res, user);
    return res.status(201).json({ success:true, message:'Registration successful', data:{ id:user.id, fullName:user.full_name, email:user.email, role:user.role } });
  } catch (error) { next(error); }
};

exports.login = (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(422).json({ success:false, message:'Email and password are required' });
    const user = db.prepare('SELECT * FROM users WHERE email = ? AND is_active = 1').get(email.trim().toLowerCase());
    if (!user || !bcrypt.compareSync(password, user.password_hash)) return res.status(401).json({ success:false, message:'Incorrect email or password' });
    setAuthCookie(res, user);
    const current = db.prepare(`SELECT u.*,c.id customer_id,c.customer_type,c.company_name,c.contact_person,c.address,c.district
      FROM users u LEFT JOIN customers c ON c.user_id=u.id WHERE u.id=?`).get(user.id);
    return res.json({ success:true, message:'Login successful', data:publicUser(current) });
  } catch (error) { next(error); }
};

exports.logout = (req, res) => {
  res.clearCookie('token');
  res.clearCookie('csrfToken');
  res.json({ success:true, message:'Logged out successfully' });
};

exports.me = (req, res, next) => {
  try {
    const current = db.prepare(`SELECT u.*,c.id customer_id,c.customer_type,c.company_name,c.contact_person,c.address,c.district
      FROM users u LEFT JOIN customers c ON c.user_id=u.id WHERE u.id=?`).get(req.user.id);
    if (!current) return res.status(404).json({ success:false, message:'User not found' });
    res.json({ success:true, data:publicUser(current) });
  } catch (error) { next(error); }
};

exports.updateProfile = (req, res, next) => {
  try {
    const { fullName, phone, companyName, contactPerson, address, district } = req.body;
    const transaction = db.transaction(() => {
      db.prepare('UPDATE users SET full_name=?,phone=?,updated_at=datetime("now") WHERE id=?').run(fullName, phone || null, req.user.id);
      const customer = db.prepare('SELECT id FROM customers WHERE user_id=?').get(req.user.id);
      if (customer) db.prepare('UPDATE customers SET company_name=?,contact_person=?,address=?,district=?,updated_at=datetime("now") WHERE id=?')
        .run(companyName || null, contactPerson || null, address || null, district || null, customer.id);
    });
    transaction();
    res.json({ success:true, message:'Profile updated' });
  } catch (error) { next(error); }
};

exports.updatePassword = (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE id=?').get(req.user.id);
    if (!bcrypt.compareSync(currentPassword || '', user.password_hash)) return res.status(401).json({ success:false, message:'Current password is incorrect' });
    if (!newPassword || newPassword.length < 8) return res.status(422).json({ success:false, message:'New password must be at least 8 characters' });
    if (newPassword !== confirmPassword) return res.status(422).json({ success:false, message:'Password confirmation does not match' });
    db.prepare('UPDATE users SET password_hash=?,updated_at=datetime("now") WHERE id=?').run(bcrypt.hashSync(newPassword,10), user.id);
    res.json({ success:true, message:'Password updated successfully' });
  } catch (error) { next(error); }
};

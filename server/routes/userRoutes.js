const router = require('express').Router();
const { db } = require('../config/db');
const { authRequired, roleRequired } = require('../middleware/authMiddleware');

router.use(authRequired);
router.get('/technicians', roleRequired('manager','technician','inventory'), (req,res) => {
  const technicians=db.prepare("SELECT id,full_name email,phone FROM users WHERE role='technician' AND is_active=1").all();
  res.json({ success:true, data:technicians.map(t=>({ id:t.id, fullName:t.full_name, email:t.email, phone:t.phone })) });
});
router.get('/', roleRequired('manager','inventory'), (req,res) => {
  res.json({ success:true, data:db.prepare(`SELECT u.id,u.full_name,u.email,u.phone,u.role,u.is_active,c.id customer_id,c.customer_type,c.company_name
    FROM users u LEFT JOIN customers c ON c.user_id=u.id ORDER BY u.created_at DESC`).all() });
});
router.get('/:id', roleRequired('manager','inventory'), (req,res) => {
  const user=db.prepare(`SELECT u.id,u.full_name,u.email,u.phone,u.role,u.is_active,c.id customer_id,c.customer_type,c.company_name
    FROM users u LEFT JOIN customers c ON c.user_id=u.id WHERE u.id=?`).get(req.params.id);
  if(!user)return res.status(404).json({success:false,message:'User not found'});
  res.json({success:true,data:user});
});
module.exports=router;

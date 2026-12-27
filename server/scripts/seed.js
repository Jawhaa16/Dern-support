require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const { db } = require('../config/db');

const now = new Date();
const iso = (d) => d.toISOString();
const addDays = (days) => iso(new Date(now.getTime() + days * 86400000));

const seed = db.transaction(() => {
  const hash = bcrypt.hashSync('Demo123!', 10);

  function ensureUser(fullName, email, phone, role) {
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) return existing.id;
    return db.prepare('INSERT INTO users(full_name,email,password_hash,phone,role) VALUES (?,?,?,?,?)')
      .run(fullName, email, hash, phone, role).lastInsertRowid;
  }

  function ensureCustomer(userId, customerType, companyName, contactPerson, address, district) {
    let customer = db.prepare('SELECT id FROM customers WHERE user_id = ?').get(userId);
    if (!customer) {
      customer = db.prepare(`INSERT INTO customers(user_id,customer_type,company_name,contact_person,address,district)
        VALUES (?,?,?,?,?,?)`).run(userId, customerType, companyName, contactPerson, address, district);
      customer = { id: customer.lastInsertRowid };
    }
    return customer.id;
  }

  const individualId = ensureUser('Nomin Bat', 'customer@dern.test', '+976 9911 1001', 'individual');
  const businessId = ensureUser('Business Customer', 'business@dern.test', '+976 9911 1002', 'business');
  const technicianId = ensureUser('Temuulen Technician', 'technician@dern.test', '+976 9911 1003', 'technician');
  const inventoryId = ensureUser('Inventory Staff', 'inventory@dern.test', '+976 9911 1004', 'inventory');
  const managerId = ensureUser('Manager User', 'manager@dern.test', '+976 9911 1005', 'manager');

  ensureCustomer(individualId, 'individual', null, null, 'Peace Avenue 123, Ulaanbaatar', 'Sukhbaatar');
  ensureCustomer(businessId, 'business', 'Mongol Tech LLC', 'Bold Ariun', 'Chingeltei District 45', 'Chingeltei');

  const individualNames = ['Nomin Bat','Enerel Munkh','Tugsuu Erdene','Anar Bold','Saruul Gan','Bayaraa Ch','Uyanga Dorj','Odgerel S','Naranbold T','Khulan Am'];
  const customerIds = [];
  individualNames.forEach((name, i) => {
    const uid = ensureUser(name, `customer${i + 1}@dern.test`, `+976 9911 ${String(i + 10).padStart(4,'0')}`, 'individual');
    customerIds.push(ensureCustomer(uid, 'individual', null, null, `${i + 10} Peace Avenue, Ulaanbaatar`, ['Sukhbaatar','Bayanzurkh','Chingeltei','Songinokhairkhan'][i % 4]));
  });

  const mainIndividual = db.prepare('SELECT id FROM customers WHERE user_id = ?').get(individualId).id;
  if (!customerIds.includes(mainIndividual)) customerIds.unshift(mainIndividual);

  const companies = ['Altai Group LLC','Erdenet Commerce','Khongor Design','Gobi Energy','Skyline Services'];
  const businessCustomerIds = [];
  companies.forEach((company, i) => {
    const uid = ensureUser(`Business Contact ${i + 1}`, `business${i + 1}@dern.test`, `+976 8811 ${String(i + 20).padStart(4,'0')}`, 'business');
    businessCustomerIds.push(ensureCustomer(uid, 'business', company, `Contact ${i + 1}`, `${i + 20} Business Street`, ['Bayanzurkh','Chingeltei','Sukhbaatar','Songinokhairkhan','Khan-Uul'][i]));
  });

  const technicianIds = [technicianId];
  ['Bat Technician','Tsetsgee Technician','Odko Technician','Munkh Technician'].forEach((name, i) => {
    technicianIds.push(ensureUser(name, `technician${i + 1}@dern.test`, `+976 8811 ${String(i + 30).padStart(4,'0')}`, 'technician'));
  });

  const partDefinitions = [
    ['SP-256','SSD 256GB','Storage','2.5 inch SSD',85000,12,3,'A-01'],
    ['SP-512','SSD 512GB','Storage','NVMe SSD',120000,8,2,'A-02'],
    ['SP-1TB','SSD 1TB','Storage','NVMe SSD',210000,5,1,'A-03'],
    ['RAM-DDR4-8','DDR4 RAM 8GB','Memory','DDR4 desktop memory',95000,20,4,'B-01'],
    ['RAM-DDR4-16','DDR4 RAM 16GB','Memory','DDR4 desktop memory',180000,4,2,'B-02'],
    ['RAM-DDR5-16','DDR5 RAM 16GB','Memory','DDR5 desktop memory',260000,3,1,'B-03'],
    ['BAT-LAP','Laptop Battery','Battery','Replacement laptop battery',145000,6,2,'C-01'],
    ['CHG-LAP','Laptop Charger','Power','Universal laptop charger',75000,15,3,'C-04'],
    ['FAN-CPU','CPU Cooling Fan','Cooling','CPU cooling fan',55000,3,1,'D-02'],
    ['PSU-500','Power Supply','Power','500W desktop PSU',180000,2,1,'D-04'],
    ['NET-ADP','Network Adapter','Network','Ethernet network adapter',48000,18,3,'E-03'],
    ['HDMI-2','HDMI Cable','Cable','HDMI 2.0 cable',22000,25,5,'E-05'],
    ['MB-ATX','Motherboard','Motherboard','ATX compatible motherboard',380000,2,1,'F-01'],
    ['KB-STD','Keyboard','Peripherals','Standard wired keyboard',42000,10,2,'F-04'],
    ['DSP-LAP','Laptop Display','Display','Laptop display panel',320000,3,1,'G-01'],
    ['USB-ADP','USB Adapter','Adapter','USB-C adapter',35000,14,3,'G-04'],
    ['THERM-1','Thermal Paste','Maintenance','CPU thermal paste',18000,30,5,'H-01'],
    ['WIFI-CARD','Wi-Fi Card','Network','Desktop Wi-Fi card',65000,8,2,'H-03'],
    ['ETH-CABLE','Ethernet Cable','Cable','Cat6 ethernet cable',25000,22,4,'H-05'],
    ['CASE-MID','Computer Case','Case','Mid tower computer case',280000,4,1,'I-01']
  ];

  const partIds = {};
  for (const [sku,name,category,description,price,stock,minimum,location] of partDefinitions) {
    const existing = db.prepare('SELECT id FROM parts WHERE sku = ?').get(sku);
    let id;
    if (existing) id = existing.id;
    else id = db.prepare(`INSERT INTO parts(sku,name,category,description,unit_price,physical_stock,minimum_stock,storage_location)
      VALUES (?,?,?,?,?,?,?,?)`).run(sku,name,category,description,price,stock,minimum,location).lastInsertRowid;
    partIds[sku] = id;
  }

  const insertRequest = db.prepare(`INSERT OR IGNORE INTO support_requests
    (request_number,customer_id,device_type,manufacturer,model,operating_system,problem_category,problem_description,troubleshooting_steps,service_method,branch,service_address,district,priority,status,created_at,updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);

  const requestIds = {};
  for (let i = 1; i <= 40; i++) {
    const requestNumber = `DS-${1000 + i}`;
    const business = i % 7 === 0;
    const customerId = business ? businessCustomerIds[i % businessCustomerIds.length] : customerIds[i % customerIds.length];
    const serviceMethod = business ? 'onsite' : (i % 3 === 0 ? 'courier' : 'branch_dropoff');
    const statusList = ['Submitted','Scheduled','Diagnosing','Awaiting Quote Approval','Approved','In Repair','Waiting for Parts','Completed','Cancelled'];
    const status = i <= 30 ? statusList[(i - 1) % statusList.length] : 'Submitted';
    insertRequest.run(requestNumber, customerId, i % 5 === 0 ? 'Desktop PC' : 'Laptop', 'Dell', `Model-${i}`, 'Windows 11', ['Hardware Failure','Software Issue','Network','Operating System'][i % 4],
      i === 42 ? 'Computer freezes when opening files' : `Demonstration repair issue ${i}`, 'Restarted device and checked external devices', serviceMethod,
      serviceMethod === 'branch_dropoff' ? 'Central Ulaanbaatar Branch' : null,
      serviceMethod === 'courier' ? 'Ulaanbaatar delivery address' : (business ? 'Business site, Ulaanbaatar' : null),
      ['Sukhbaatar','Bayanzurkh','Chingeltei','Songinokhairkhan','Khan-Uul'][i % 5], i % 9 === 0 ? 'Urgent' : (i % 5 === 0 ? 'High' : 'Medium'), status,
      addDays(-i), addDays(-i));
    requestIds[requestNumber] = db.prepare('SELECT id FROM support_requests WHERE request_number = ?').get(requestNumber).id;
  }

  const specialCustomerId = db.prepare('SELECT id FROM customers WHERE user_id = ?').get(individualId).id;
  insertRequest.run('DS-1042', specialCustomerId, 'Laptop', 'Dell', 'Latitude 7440', 'Windows 11', 'Hardware Failure', 'Computer freezes when opening files', 'Restarted the laptop and ran basic storage checks', 'branch_dropoff', 'Central Ulaanbaatar Branch', null, 'Sukhbaatar', 'High', 'Awaiting Quote Approval', addDays(-9), addDays(-1));
  requestIds['DS-1042'] = db.prepare('SELECT id FROM support_requests WHERE request_number = ?').get('DS-1042').id;

  const insertAppointment = db.prepare(`INSERT OR IGNORE INTO appointments(request_id,technician_id,start_time,end_time,location,status,created_at,updated_at)
    VALUES (?,?,?,?,?,?,?,?)`);
  const insertJob = db.prepare(`INSERT OR IGNORE INTO jobs(request_id,technician_id,appointment_id,priority,diagnosis,repair_notes,status,started_at,completed_at,created_at,updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)`);

  for (let i = 1; i <= 25; i++) {
    const requestNumber = i === 2 ? 'DS-1042' : `DS-${1000 + i}`;
    const requestId = requestIds[requestNumber];
    if (!requestId) continue;
    const technicianId = technicianIds[(i - 1) % technicianIds.length];
    const start = new Date(now.getTime() + (i - 13) * 86400000 + (i % 5) * 3600000);
    const end = new Date(start.getTime() + 90 * 60000);
    insertAppointment.run(requestId, technicianId, iso(start), iso(end), i % 7 === 0 ? 'Business site, Ulaanbaatar' : 'Central Ulaanbaatar Branch', i > 18 ? 'Confirmed' : 'Completed', iso(start), iso(end));
  }

  for (let i = 1; i <= 30; i++) {
    const requestNumber = i === 2 ? 'DS-1042' : `DS-${1000 + i}`;
    const requestId = requestIds[requestNumber];
    if (!requestId) continue;
    const technicianId = technicianIds[(i - 1) % technicianIds.length];
    const appointment = db.prepare('SELECT id FROM appointments WHERE request_id = ? ORDER BY id DESC LIMIT 1').get(requestId);
    const completed = i > 14;
    const status = i === 2 ? 'Awaiting Approval' : (completed ? 'Completed' : (i % 4 === 0 ? 'In Repair' : 'Diagnosing'));
    const diagnosis = i === 2 ? 'Storage device failure' : (i % 4 === 0 ? 'Memory module failure' : 'Hardware fault identified');
    const existingJob = db.prepare('SELECT id FROM jobs WHERE request_id=?').get(requestId);
    const jobId = existingJob ? existingJob.id : insertJob.run(requestId, technicianId, appointment ? appointment.id : null,
      i % 9 === 0 ? 'Urgent' : (i % 5 === 0 ? 'High' : 'Medium'), diagnosis,
      'Diagnosis and repair steps recorded.', status, completed ? addDays(-i) : null,
      completed ? addDays(-i + 3) : null, addDays(-i), addDays(-i)).lastInsertRowid;

    if (i <= 20) {
      const existingQuote = db.prepare('SELECT id FROM quotes WHERE job_id = ?').get(jobId);
      if (!existingQuote) {
        const labour = i === 2 ? 35000 : 25000 + i * 1000;
        const partSku = i === 2 ? 'SP-512' : (i % 4 === 0 ? 'RAM-DDR4-8' : 'SP-256');
        const partId = partIds[partSku];
        const part = db.prepare('SELECT name,unit_price FROM parts WHERE id = ?').get(partId);
        const quoteStatus = i === 2 ? 'Sent' : (completed ? 'Approved' : 'Draft');
        const quoteId = db.prepare(`INSERT INTO quotes(job_id,version_number,diagnosis,labour_cost,total_amount,status,created_by,issued_at,created_at)
          VALUES (?,?,?,?,?,?,?,?,?)`).run(jobId, 1, diagnosis, labour, part.unit_price + labour, quoteStatus, technicianId, addDays(-i + 1), addDays(-i)).lastInsertRowid;
        db.prepare(`INSERT INTO quote_items(quote_id,part_id,description,quantity,unit_price)
          VALUES (?,?,?,?,?)`).run(quoteId, partId, part.name, 1, part.unit_price);
        if (quoteStatus === 'Approved') {
          db.prepare(`INSERT OR IGNORE INTO job_parts(job_id,part_id,quote_item_id,quantity,status,reserved_at,used_at)
            VALUES (?,?,?,?,?,?,?)`).run(jobId, partId, db.prepare('SELECT id FROM quote_items WHERE quote_id = ?').get(quoteId).id, 1, 'used', addDays(-i), addDays(-i + 2));
        }
      }
    }
  }

  const specialRequestId = requestIds['DS-1042'];
  const specialJob = db.prepare('SELECT id FROM jobs WHERE request_id = ?').get(specialRequestId);
  if (specialJob) {
    const specialQuote = db.prepare('SELECT id FROM quotes WHERE job_id = ? ORDER BY id DESC LIMIT 1').get(specialJob.id);
    if (specialQuote) {
      db.prepare("UPDATE quotes SET status = 'Sent', issued_at = ? WHERE id = ?").run(addDays(-1), specialQuote.id);
    }
  }

  for (let i = 1; i <= 15; i++) {
    const job = db.prepare("SELECT j.id,c.id customer_id FROM jobs j JOIN support_requests r ON r.id=j.request_id JOIN customers c ON c.id=r.customer_id WHERE j.status='Completed' ORDER BY j.id LIMIT 1 OFFSET ?").get(i - 1);
    if (job) db.prepare('INSERT OR IGNORE INTO feedback(customer_id,job_id,rating,comments) VALUES (?,?,?,?)').run(job.customer_id, job.id, i % 5 === 0 ? 4 : 5, 'The repair was completed clearly and professionally.');
  }

  const articles = [
    ['Computer will not turn on','Hardware','Check power and startup components','No display or power','Power supply or loose cables','Computer starts normally'],
    ['Laptop running slowly','Software','Improve laptop performance','Slow applications','Low memory or startup processes','Responsive applications'],
    ['Monitor displays no signal','Hardware','Restore monitor display','Blank screen','Cable or input source','Monitor shows the desktop'],
    ['Wi-Fi connection problems','Network','Restore wireless connectivity','Wi-Fi unavailable','Router or adapter issue','Stable wireless connection'],
    ['Printer not responding','Hardware','Resolve printer communication','Printer offline','Driver or network issue','Printer accepts jobs'],
    ['Computer overheating','Hardware','Reduce overheating','Fan noise or shutdown','Dust or blocked airflow','Safe operating temperature'],
    ['Application crashing','Software','Diagnose application crashes','Application closes','Outdated software','Application remains stable'],
    ['Keyboard not responding','Hardware','Restore keyboard input','Keys do not respond','Connection or debris','Keyboard input works'],
    ['Slow internet connection','Network','Improve internet speed','Low download speed','Router or ISP issue','Stable internet speed'],
    ['Windows update failure','Operating System','Complete Windows updates','Update errors','Interrupted update','Update completes successfully']
  ];
  for (const [title,category,description,symptoms,causes,result] of articles) {
    let article = db.prepare('SELECT id FROM articles WHERE title = ?').get(title);
    if (!article) {
      article = db.prepare(`INSERT INTO articles(title,category,description,symptoms,possible_causes,expected_result,author_id,is_published)
        VALUES (?,?,?,?,?,?,?,1)`).run(title,category,description,symptoms,causes,result,managerId);
      const articleId = article.lastInsertRowid;
      const steps = ['Check the power and connections','Restart the device','Remove recently added devices','Follow system diagnostics','Request professional support if unresolved'];
      steps.forEach((step, i) => db.prepare('INSERT OR IGNORE INTO article_steps(article_id,step_number,instruction) VALUES (?,?,?)').run(articleId,i + 1,step));
    }
  }

  const requestHistory = db.prepare('INSERT OR IGNORE INTO request_history(request_id,previous_status,new_status,changed_by,notes,created_at) VALUES (?,?,?,?,?,?)');
  for (let i = 1; i <= 40; i++) {
    const requestNumber = i === 42 ? 'DS-1042' : `DS-${1000 + i}`;
    const requestId = requestIds[requestNumber];
    if (requestId) requestHistory.run(requestId, null, 'Submitted', managerId, 'Support request submitted.', addDays(-i));
  }

  for (const partDefinition of partDefinitions) {
    const part = db.prepare('SELECT id FROM parts WHERE sku=?').get(partDefinition[0]);
    if (part && db.prepare('SELECT id FROM stock_movements WHERE part_id=? AND movement_type=? LIMIT 1').get(part.id, 'receive') === undefined) {
      db.prepare(`INSERT INTO stock_movements(part_id,movement_type,quantity,reason,performed_by,created_at)
        VALUES (?,?,?,?,?,?)`).run(part.id, 'receive', partDefinition[5] || 1, 'Initial seeded stock', managerId, addDays(-30));
    }
  }

  const firstArticles = db.prepare('SELECT id FROM articles ORDER BY id LIMIT 5').all();
  firstArticles.forEach((article, i) => {
    db.prepare('INSERT OR IGNORE INTO article_feedback(article_id,user_id,is_helpful) VALUES (?,?,?)')
      .run(article.id, i % 2 ? individualId : businessId, i % 4 === 0 ? 0 : 1);
  });

  db.prepare(`INSERT OR IGNORE INTO notifications(user_id,title,message,is_read,created_at)
    VALUES (?,?,?,?,?)`).run(specialCustomerId, 'Quotation Ready', 'A quotation is ready for repair request DS-1042.', 0, addDays(-1));

  for (const userId of technicianIds) {
    db.prepare(`INSERT OR IGNORE INTO notifications(user_id,title,message,is_read,created_at)
      VALUES (?,?,?,?,?)`).run(userId, 'Daily Job Schedule', 'Assigned jobs are available in your daily schedule.', 0, iso(now));
  }
});

seed();
console.log('SQLite seed completed successfully.');
db.close();

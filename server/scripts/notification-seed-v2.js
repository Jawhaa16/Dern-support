const { db } = require('../config/db');

const seed = db.transaction(() => {
  const recipients = db.prepare("SELECT id FROM users WHERE role IN ('manager','inventory') AND is_active=1").all();
  const lowStockParts = db.prepare(`
    SELECT p.*,
      (SELECT COALESCE(SUM(jp.quantity),0) FROM job_parts jp WHERE jp.part_id=p.id AND jp.status='reserved') reserved
    FROM parts p
    WHERE p.is_active=1
  `).all().filter((part) => {
    const available = part.physical_stock - part.reserved;
    return (available > 0 && available < part.minimum_stock) || available === 0;
  }).slice(0, 5);

  for (const part of lowStockParts) {
    const available = part.physical_stock - part.reserved;
    const status = available === 0 && part.reserved >= part.physical_stock ? 'Бүгд нөөцлөгдсөн' : available === 0 ? 'Нөөц дууссан' : 'Нөөц бага';
    for (const recipient of recipients) {
      const key = `low-stock:${part.id}`;
      const existing = db.prepare('SELECT id FROM notifications WHERE user_id=? AND dedupe_key=?').get(recipient.id, key);
      if (!existing) {
        db.prepare('INSERT INTO notifications(user_id,title,message,dedupe_key,is_read) VALUES (?,?,?,?,0)').run(
          recipient.id,
          'Нөөц анхааруулга',
          `${part.name}: ${status}. Боломжит нөөц ${available}.`,
          key
        );
      }
    }
  }

  const assignedJobs = db.prepare(`
    SELECT j.id,j.request_id,j.technician_id,r.request_number
    FROM jobs j JOIN support_requests r ON r.id=j.request_id
    WHERE j.technician_id IS NOT NULL
    ORDER BY j.created_at DESC LIMIT 5
  `).all();

  for (const job of assignedJobs) {
    const existing = db.prepare('SELECT id FROM notifications WHERE user_id=? AND dedupe_key=?').get(job.technician_id, `job-assigned:${job.id}`);
    if (!existing) {
      db.prepare('INSERT INTO notifications(user_id,title,message,dedupe_key,is_read) VALUES (?,?,?,?,0)').run(
        job.technician_id,
        'Ажил хуваарилагдлаа',
        `${job.request_number} хүсэлтэд шинэ засварын ажил хуваарилагдлаа.`,
        `job-assigned:${job.id}`
      );
    }
  }
});

seed();
console.log('V2 notification data synchronized.');
db.close();

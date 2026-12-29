const router=require('express').Router();
const {db}=require('../config/db');
const {authRequired,roleRequired}=require('../middleware/authMiddleware');

router.use(authRequired);

function quoteWithItems(id){const quote=db.prepare('SELECT q.*,j.request_id,u.full_name technician_name FROM quotes q JOIN jobs j ON j.id=q.job_id LEFT JOIN users u ON u.id=q.created_by WHERE q.id=?').get(id);if(!quote)return null;const items=db.prepare('SELECT qi.*,p.name,p.sku FROM quote_items qi LEFT JOIN parts p ON p.id=qi.part_id WHERE qi.quote_id=?').all(id);return {...quote,items};}

router.get('/',(req,res)=>{
  let rows;
  if(['individual','business'].includes(req.user.role)){const customer=db.prepare('SELECT id FROM customers WHERE user_id=?').get(req.user.id);rows=db.prepare(`SELECT q.*,j.request_id,r.request_number,r.customer_id FROM quotes q JOIN jobs j ON j.id=q.job_id JOIN support_requests r ON r.id=j.request_id WHERE r.customer_id=? ORDER BY q.created_at DESC`).all(customer?.id)}
  else rows=db.prepare(`SELECT q.*,j.request_id,r.request_number FROM quotes q JOIN jobs j ON j.id=q.job_id JOIN support_requests r ON r.id=j.request_id ORDER BY q.created_at DESC`).all();
  res.json({success:true,data:rows});
});
router.get('/request/:requestId',(req,res)=>{
  const request=db.prepare('SELECT id,customer_id,request_number FROM support_requests WHERE id=?').get(req.params.requestId);if(!request)return res.status(404).json({success:false,message:'Support request not found'});
  if(['individual','business'].includes(req.user.role)){
    const customer=db.prepare('SELECT id FROM customers WHERE user_id=?').get(req.user.id);
    if(customer?.id!==request.customer_id) return res.status(403).json({success:false,message:'Access denied'});
  }
  const job=db.prepare('SELECT id FROM jobs WHERE request_id=?').get(request.id);const rows=job?db.prepare('SELECT * FROM quotes WHERE job_id=? ORDER BY version_number DESC').all(job.id):[];
  res.json({success:true,data:rows.map(q=>quoteWithItems(q.id))});
});
router.get('/:id',(req,res)=>{
  const quote=quoteWithItems(req.params.id);if(!quote)return res.status(404).json({success:false,message:'Quotation not found'});
  const owner=db.prepare(`SELECT r.customer_id FROM jobs j JOIN support_requests r ON r.id=j.request_id WHERE j.id=?`).get(quote.job_id);
  if(['individual','business'].includes(req.user.role)){
    const customer=db.prepare('SELECT id FROM customers WHERE user_id=?').get(req.user.id);
    if(customer?.id!==owner?.customer_id) return res.status(403).json({success:false,message:'Access denied'});
  }
  res.json({success:true,data:quote});
});
router.post('/',roleRequired('technician','manager'),(req,res,next)=>{
  try{const {jobId,diagnosis,labourCost=0,items=[]}=req.body;if(!jobId)return res.status(422).json({success:false,message:'Job ID is required'});
    if(!Number.isInteger(Number(labourCost))||Number(labourCost)<0)return res.status(422).json({success:false,message:'Labour cost must be a non-negative whole MNT amount'});
    const job=db.prepare('SELECT * FROM jobs WHERE id=?').get(jobId);if(!job)return res.status(404).json({success:false,message:'Job not found'});if(req.user.role==='technician'&&job.technician_id!==req.user.id)return res.status(403).json({success:false,message:'Access denied'});
    const transaction=db.transaction(()=>{
      const last=db.prepare('SELECT COALESCE(MAX(version_number),0) max_version FROM quotes WHERE job_id=?').get(jobId).max_version;
      db.prepare("UPDATE quotes SET status='Superseded' WHERE job_id=? AND status IN ('Draft','Sent')").run(jobId);
      let partsTotal=0;
      for(const item of items){if(!Number.isInteger(Number(item.quantity))||Number(item.quantity)<=0)throw Object.assign(new Error('Quantity must be a positive whole number'),{status:422});if(!item.partId)throw Object.assign(new Error('Each item requires a spare part'),{status:422});const part=db.prepare('SELECT unit_price FROM parts WHERE id=? AND is_active=1').get(item.partId);if(!part)throw Object.assign(new Error('Invalid spare part'),{status:422});partsTotal+=Number(item.quantity)*part.unit_price}
      const total=partsTotal+Number(labourCost);
      const quoteId=db.prepare(`INSERT INTO quotes(job_id,version_number,diagnosis,labour_cost,total_amount,status,created_by) VALUES (?,?,?,?,?,'Draft',?)`).run(jobId,last+1,diagnosis||job.diagnosis||null,Number(labourCost),total,req.user.id).lastInsertRowid;
      for(const item of items){const part=db.prepare('SELECT id,name,unit_price FROM parts WHERE id=?').get(item.partId);db.prepare('INSERT INTO quote_items(quote_id,part_id,description,quantity,unit_price) VALUES (?,?,?,?,?)').run(quoteId,part.id,part.name,Number(item.quantity),part.unit_price)}
      db.prepare("UPDATE jobs SET status='Awaiting Quote',updated_at=datetime('now') WHERE id=?").run(jobId);
      db.prepare("UPDATE support_requests SET status='Awaiting Quote Approval',updated_at=datetime('now') WHERE id=(SELECT request_id FROM jobs WHERE id=?)").run(jobId);
      return quoteId;
    });const quoteId=transaction();res.status(201).json({success:true,message:'Quotation created',data:quoteWithItems(quoteId)});
  }catch(error){next(error)}
});
router.put('/:id',roleRequired('technician','manager'),(req,res,next)=>{
  try{const quote=db.prepare('SELECT * FROM quotes WHERE id=?').get(req.params.id);if(!quote)return res.status(404).json({success:false,message:'Quotation not found'});if(quote.status!=='Draft')return res.status(409).json({success:false,message:'Only draft quotations can be edited'});
    if(!Number.isInteger(Number(req.body.labourCost))||Number(req.body.labourCost)<0)return res.status(422).json({success:false,message:'Invalid labour cost'});
    const total=db.transaction(()=>{db.prepare('DELETE FROM quote_items WHERE quote_id=?').run(quote.id);let parts=0;for(const item of req.body.items||[]){if(!Number.isInteger(Number(item.quantity))||Number(item.quantity)<=0)throw Object.assign(new Error('Invalid quantity'),{status:422});const part=db.prepare('SELECT id,name,unit_price FROM parts WHERE id=?').get(item.partId);if(!part)throw Object.assign(new Error('Invalid spare part'),{status:422});parts+=Number(item.quantity)*part.unit_price;db.prepare('INSERT INTO quote_items(quote_id,part_id,description,quantity,unit_price) VALUES (?,?,?,?,?)').run(quote.id,part.id,part.name,Number(item.quantity),part.unit_price)}const total=parts+Number(req.body.labourCost);db.prepare('UPDATE quotes SET labour_cost=?,total_amount=?,diagnosis=? WHERE id=?').run(Number(req.body.labourCost),total,req.body.diagnosis||quote.diagnosis,quote.id);return total})();res.json({success:true,message:'Quotation updated',data:quoteWithItems(quote.id)});
  }catch(error){next(error)}
});
router.post('/:id/send',roleRequired('technician','manager'),(req,res)=>{const quote=db.prepare('SELECT * FROM quotes WHERE id=?').get(req.params.id);if(!quote)return res.status(404).json({success:false,message:'Quotation not found'});if(!['Draft','Sent'].includes(quote.status))return res.status(409).json({success:false,message:'Quotation cannot be sent'});db.prepare("UPDATE quotes SET status='Sent',issued_at=datetime('now') WHERE id=?").run(quote.id);const customer=db.prepare(`SELECT c.user_id FROM jobs j JOIN support_requests r ON r.id=j.request_id JOIN customers c ON c.id=r.customer_id WHERE j.id=?`).get(quote.job_id);if(customer)db.prepare('INSERT INTO notifications(user_id,title,message) VALUES (?,?,?)').run(customer.user_id,'Quotation Sent','A repair quotation is ready for your review.');res.json({success:true,message:'Quotation sent'})});
router.post('/:id/approve',(req,res,next)=>{
  try{const quote=db.prepare('SELECT * FROM quotes WHERE id=?').get(req.params.id);if(!quote)return res.status(404).json({success:false,message:'Quotation not found'});if(quote.status!=='Sent')return res.status(409).json({success:false,message:'Only sent quotations can be approved'});
    const owner=db.prepare(`SELECT r.customer_id,r.request_number,c.user_id FROM jobs j JOIN support_requests r ON r.id=j.request_id JOIN customers c ON c.id=r.customer_id WHERE j.id=?`).get(quote.job_id);
    if(!owner)return res.status(404).json({success:false,message:'Request owner not found'});
    if(['individual','business'].includes(req.user.role)){
      const customer=db.prepare('SELECT id FROM customers WHERE user_id=?').get(req.user.id);
      if(customer?.id!==owner.customer_id) return res.status(403).json({success:false,message:'Access denied'});
    }
    const latest=db.prepare('SELECT id FROM quotes WHERE job_id=? ORDER BY version_number DESC LIMIT 1').get(quote.job_id);if(latest.id!==quote.id)return res.status(409).json({success:false,message:'This quotation is outdated'});
    const approve=db.transaction(()=>{
      const items=db.prepare('SELECT * FROM quote_items WHERE quote_id=?').all(quote.id);
      for(const item of items){
        const alreadyReserved=db.prepare("SELECT id FROM job_parts WHERE quote_item_id=? AND status IN ('reserved','used')").get(item.id);
        if(alreadyReserved) throw Object.assign(new Error('This quotation has already reserved its spare parts'),{status:409});
      }
for(const item of items){const reserved=db.prepare("SELECT COALESCE(SUM(quantity),0) total FROM job_parts WHERE part_id=? AND status='reserved'").get(item.part_id).total;const part=db.prepare('SELECT physical_stock FROM parts WHERE id=?').get(item.part_id);if(reserved+item.quantity>part.physical_stock)throw Object.assign(new Error(`Not enough stock for ${item.description}`),{status:409});}
      db.prepare("UPDATE quotes SET status='Approved',decided_at=datetime('now') WHERE id=?").run(quote.id);
      for(const item of items){const qi=item.id;const jp=db.prepare(`INSERT INTO job_parts(job_id,part_id,quote_item_id,quantity,status,reserved_at) VALUES (?,?,?,?,?,datetime('now'))`).run(quote.job_id,item.part_id,qi,item.quantity,'reserved').lastInsertRowid;db.prepare(`INSERT INTO stock_movements(part_id,job_id,movement_type,quantity,reason,performed_by) VALUES (?,?,?,?,?,?)`).run(item.part_id,quote.job_id,'reserve',item.quantity,'Reserved after quotation approval',req.user.id)}
      db.prepare("UPDATE jobs SET status='Awaiting Approval',updated_at=datetime('now') WHERE id=?").run(quote.job_id);
      db.prepare("UPDATE support_requests SET status='Approved',updated_at=datetime('now') WHERE id=(SELECT request_id FROM jobs WHERE id=?)").run(quote.job_id);
      db.prepare('INSERT INTO notifications(user_id,title,message) VALUES (?,?,?)').run(owner.user_id,'Quotation Approved','You approved the repair quotation. No payment was taken.');
    });approve();res.json({success:true,message:'Quotation approved. No payment was taken.'});
  }catch(error){next(error)}
});
router.post('/:id/reject',(req,res,next)=>{
  try{const quote=db.prepare('SELECT * FROM quotes WHERE id=?').get(req.params.id);if(!quote)return res.status(404).json({success:false,message:'Quotation not found'});if(quote.status!=='Sent')return res.status(409).json({success:false,message:'Only sent quotations can be rejected'});
    const owner=db.prepare(`SELECT r.customer_id,c.user_id FROM jobs j JOIN support_requests r ON r.id=j.request_id JOIN customers c ON c.id=r.customer_id WHERE j.id=?`).get(quote.job_id);const customer=db.prepare('SELECT id FROM customers WHERE user_id=?').get(req.user.id);if(['individual','business'].includes(req.user.role)&&customer?.id!==owner?.customer_id)return res.status(403).json({success:false,message:'Access denied'});
    db.transaction(()=>{db.prepare("UPDATE quotes SET status='Rejected',decided_at=datetime('now') WHERE id=?").run(quote.id);db.prepare("UPDATE jobs SET status='Diagnosing',updated_at=datetime('now') WHERE id=?").run(quote.job_id);db.prepare('INSERT INTO notifications(user_id,title,message) VALUES (?,?,?)').run(owner.user_id,'Quotation Rejected','The repair quotation was rejected.')})();res.json({success:true,message:'Quotation rejected'});
  }catch(error){next(error)}
});
module.exports=router;

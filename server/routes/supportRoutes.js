const router = require('express').Router();
const crypto = require('crypto');
const { db } = require('../config/db');
const { authRequired, roleRequired } = require('../middleware/authMiddleware');

router.use(authRequired);

function customerForUser(userId) {
  return db.prepare('SELECT id,customer_type FROM customers WHERE user_id=?').get(userId);
}

function notifyCustomer(customerId,title,message) {
  const customer=db.prepare('SELECT user_id FROM customers WHERE id=?').get(customerId);
  if(customer) db.prepare('INSERT INTO notifications(user_id,title,message) VALUES (?,?,?)').run(customer.user_id,title,message);
}

router.get('/', (req,res) => {
  let rows;
  if(req.user.role==='individual'||req.user.role==='business') {
    const customer=customerForUser(req.user.id);
    rows=db.prepare('SELECT * FROM support_requests WHERE customer_id=? ORDER BY created_at DESC').all(customer?.id);
  } else {
    rows=db.prepare('SELECT r.*,u.full_name customer_name,c.customer_type FROM support_requests r JOIN customers c ON c.id=r.customer_id JOIN users u ON u.id=c.user_id ORDER BY r.created_at DESC').all();
  }
  res.json({success:true,data:rows});
});

router.get('/:id/history', (req,res) => {
  const request=db.prepare('SELECT * FROM support_requests WHERE id=?').get(req.params.id);
  if(!request)return res.status(404).json({success:false,message:'Support request not found'});
  if(['individual','business'].includes(req.user.role)) {
    const customer=customerForUser(req.user.id);
    if(!customer||customer.id!==request.customer_id)return res.status(403).json({success:false,message:'Access denied'});
  }
  res.json({success:true,data:db.prepare('SELECT * FROM request_history WHERE request_id=? ORDER BY created_at DESC').all(request.id)});
});

router.get('/:id', (req,res) => {
  const request=db.prepare(`SELECT r.*,c.customer_type,c.company_name,c.contact_person,u.full_name customer_name,u.email customer_email,u.phone customer_phone
    FROM support_requests r JOIN customers c ON c.id=r.customer_id JOIN users u ON u.id=c.user_id WHERE r.id=?`).get(req.params.id);
  if(!request)return res.status(404).json({success:false,message:'Support request not found'});
  if(['individual','business'].includes(req.user.role)) {
    const customer=customerForUser(req.user.id);
    if(!customer||customer.id!==request.customer_id)return res.status(403).json({success:false,message:'Access denied'});
  }
  const appointments=db.prepare('SELECT * FROM appointments WHERE request_id=? ORDER BY start_time').all(request.id);
  const job=db.prepare('SELECT * FROM jobs WHERE request_id=?').get(request.id);
  res.json({success:true,data:{...request,appointments,job}});
});

router.post('/', (req,res,next) => {
  try {
    const customer=customerForUser(req.user.id);
    if(!customer&&['individual','business'].includes(req.user.role))return res.status(403).json({success:false,message:'Customer profile not found'});
    const {deviceType,manufacturer,model,operatingSystem,problemCategory,problemDescription,troubleshootingSteps,serviceMethod,branch,deliveryAddress,businessAddress,district,priority='Medium',sourceArticleId}=req.body;
    if(!deviceType||!problemCategory||!problemDescription)return res.status(422).json({success:false,message:'Device type, problem category and description are required'});
    if(!['branch_dropoff','courier','onsite'].includes(serviceMethod))return res.status(422).json({success:false,message:'Invalid service method'});
    if(customer.customer_type==='individual'&&serviceMethod==='onsite')return res.status(422).json({success:false,message:'Individual customers cannot select on-site support'});
    if(customer.customer_type==='business'&&serviceMethod!=='onsite')return res.status(422).json({success:false,message:'Business customers must use on-site support'});
    const transaction=db.transaction(()=>{
      let requestNumber;
      do { requestNumber=`DS-${crypto.randomInt(1000,9999)}`; } while(db.prepare('SELECT id FROM support_requests WHERE request_number=?').get(requestNumber));
      const result=db.prepare(`INSERT INTO support_requests(request_number,customer_id,device_type,manufacturer,model,operating_system,problem_category,problem_description,troubleshooting_steps,service_method,branch,service_address,district,priority,source_article_id)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(requestNumber,customer.id,deviceType,manufacturer||null,model||null,operatingSystem||null,problemCategory,problemDescription,troubleshootingSteps||null,serviceMethod,branch||null,serviceMethod==='courier'?deliveryAddress:(serviceMethod==='onsite'?businessAddress:null),district||null,priority,sourceArticleId||null);
      const id=result.lastInsertRowid;
      db.prepare('INSERT INTO request_history(request_id,previous_status,new_status,changed_by,notes) VALUES (?,?,?,?,?)').run(id,null,'Submitted',req.user.id,'Support request submitted');
      notifyCustomer(customer.id,'Support Request Submitted',`Your support request ${requestNumber} was submitted successfully.`);
      return {id,requestNumber};
    });
    const created=transaction();
    res.status(201).json({success:true,message:'Support request created',data:created});
  } catch(error){next(error)}
});

router.put('/:id', (req,res,next) => {
  try {
    const request=db.prepare('SELECT * FROM support_requests WHERE id=?').get(req.params.id);
    if(!request)return res.status(404).json({success:false,message:'Support request not found'});
    const customer=customerForUser(req.user.id);
    if(['individual','business'].includes(req.user.role)&&(customer?.id!==request.customer_id))return res.status(403).json({success:false,message:'Access denied'});
    if(!['Submitted','Scheduled'].includes(request.status))return res.status(409).json({success:false,message:'This request is no longer eligible for editing'});
    const {deviceType,manufacturer,model,operatingSystem,problemCategory,problemDescription,troubleshootingSteps,serviceMethod,branch,deliveryAddress,businessAddress,district,priority}=req.body;
    db.prepare(`UPDATE support_requests SET device_type=COALESCE(?,device_type),manufacturer=COALESCE(?,manufacturer),model=COALESCE(?,model),operating_system=COALESCE(?,operating_system),problem_category=COALESCE(?,problem_category),problem_description=COALESCE(?,problem_description),troubleshooting_steps=COALESCE(?,troubleshooting_steps),service_method=COALESCE(?,service_method),branch=COALESCE(?,branch),service_address=COALESCE(?,service_address),district=COALESCE(?,district),priority=COALESCE(?,priority),updated_at=datetime('now') WHERE id=?`)
      .run(deviceType,manufacturer,model,operatingSystem,problemCategory,problemDescription,troubleshootingSteps,serviceMethod,branch,deliveryAddress||businessAddress,district,priority,request.id);
    res.json({success:true,message:'Support request updated'});
  } catch(error){next(error)}
});

router.patch('/:id/status', roleRequired('manager','technician'), (req,res,next) => {
  try {
    const request=db.prepare('SELECT * FROM support_requests WHERE id=?').get(req.params.id);
    if(!request)return res.status(404).json({success:false,message:'Support request not found'});
    const allowed=['Submitted','Scheduled','Diagnosing','Awaiting Quote Approval','Approved','In Repair','Waiting for Parts','Completed','Cancelled'];
    if(!allowed.includes(req.body.status))return res.status(422).json({success:false,message:'Invalid request status'});
    db.transaction(()=>{
      db.prepare("UPDATE support_requests SET status=?,updated_at=datetime('now') WHERE id=?").run(req.body.status,request.id);
      db.prepare('INSERT INTO request_history(request_id,previous_status,new_status,changed_by,notes) VALUES (?,?,?,?,?)').run(request.id,request.status,req.body.status,req.user.id,req.body.notes||null);
      notifyCustomer(request.customer_id,'Repair Status Updated',`Request ${request.request_number} is now ${req.body.status}.`);
    })();
    res.json({success:true,message:'Support request status updated'});
  }catch(error){next(error)}
});

router.patch('/:id/cancel', (req,res,next) => {
  try {
    const request=db.prepare('SELECT * FROM support_requests WHERE id=?').get(req.params.id);
    if(!request)return res.status(404).json({success:false,message:'Support request not found'});
    if(['individual','business'].includes(req.user.role)) {
      const customer=customerForUser(req.user.id);
      if(customer?.id!==request.customer_id)return res.status(403).json({success:false,message:'Access denied'});
    }
    if(!['Submitted','Scheduled','Diagnosing'].includes(request.status))return res.status(409).json({success:false,message:'Request can no longer be cancelled'});
    db.transaction(()=>{
      db.prepare("UPDATE support_requests SET status='Cancelled',updated_at=datetime('now') WHERE id=?").run(request.id);
      db.prepare('INSERT INTO request_history(request_id,previous_status,new_status,changed_by,notes) VALUES (?,?,?,?,?)').run(request.id,request.status,'Cancelled',req.user.id,'Request cancelled');
      db.prepare("UPDATE appointments SET status='Cancelled',updated_at=datetime('now') WHERE request_id=? AND status IN ('Pending','Confirmed')").run(request.id);
    })();
    res.json({success:true,message:'Support request cancelled'});
  }catch(error){next(error)}
});

module.exports=router;

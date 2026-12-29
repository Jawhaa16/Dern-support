const router=require('express').Router();
const {db}=require('../config/db');
const {authRequired,roleRequired}=require('../middleware/authMiddleware');
const {calculateJobPriority,sortJobsForTechnician}=require('../utils/priority');

router.use(authRequired);

function enrichJobs(rows) {
  const now = new Date();
  return rows.map((job) => {
    const created = new Date(job.created_at);
    const waitingDays = Number.isNaN(created.getTime()) ? 0 : Math.max(0, Math.floor((now.getTime() - created.getTime()) / 86400000));
    const priorityScore = calculateJobPriority(job, now);
    return {
      ...job,
      waiting_days: waitingDays,
      priority_score: priorityScore,
      appointment_time: job.appointment_time || null,
    };
  }).sort(sortJobsForTechnician);
}

router.get('/',(req,res)=>{
  let rows;
  if(req.user.role==='technician')rows=db.prepare(`SELECT j.*,r.request_number,r.device_type,r.problem_description,u.full_name customer_name,
      ap.start_time appointment_time
    FROM jobs j JOIN support_requests r ON r.id=j.request_id JOIN customers c ON c.id=r.customer_id JOIN users u ON u.id=c.user_id
    LEFT JOIN appointments ap ON ap.id=j.appointment_id
    WHERE j.technician_id=?`).all(req.user.id);
  else rows=db.prepare(`SELECT j.*,r.request_number,r.device_type,r.problem_description,u.full_name customer_name,t.full_name technician_name,
      ap.start_time appointment_time
    FROM jobs j JOIN support_requests r ON r.id=j.request_id JOIN customers c ON c.id=r.customer_id JOIN users u ON u.id=c.user_id
    LEFT JOIN users t ON t.id=j.technician_id
    LEFT JOIN appointments ap ON ap.id=j.appointment_id`).all();
  res.json({success:true,data:enrichJobs(rows)});
});
router.get('/my-jobs',(req,res)=>{
  if(req.user.role!=='technician')return res.status(403).json({success:false,message:'Technicians only'});
  const rows=db.prepare(`SELECT j.*,r.request_number,r.device_type,r.problem_description,u.full_name customer_name,u.phone customer_phone,
      ap.start_time appointment_time
    FROM jobs j JOIN support_requests r ON r.id=j.request_id JOIN customers c ON c.id=r.customer_id JOIN users u ON u.id=c.user_id
    LEFT JOIN appointments ap ON ap.id=j.appointment_id
    WHERE j.technician_id=?`).all(req.user.id);
  res.json({success:true,data:enrichJobs(rows)});
});
router.get('/:id',(req,res)=>{
  const job=db.prepare(`SELECT j.*,r.request_number,r.customer_id,r.device_type,r.manufacturer,r.model,r.operating_system,r.problem_description,c.customer_type,u.full_name customer_name,u.phone customer_phone,t.full_name technician_name
    FROM jobs j JOIN support_requests r ON r.id=j.request_id JOIN customers c ON c.id=r.customer_id JOIN users u ON u.id=c.user_id
    LEFT JOIN users t ON t.id=j.technician_id WHERE j.id=?`).get(req.params.id);
  if(!job)return res.status(404).json({success:false,message:'Job not found'});
  if(req.user.role==='technician'&&job.technician_id!==req.user.id)return res.status(403).json({success:false,message:'This job is assigned to another technician'});
  if(['individual','business'].includes(req.user.role)){
    const customer=db.prepare('SELECT id FROM customers WHERE user_id=?').get(req.user.id);
    if(customer?.id!==job.customer_id)return res.status(403).json({success:false,message:'Access denied'});
  }
  const parts=db.prepare(`SELECT jp.*,p.name,p.sku,p.physical_stock,p.unit_price FROM job_parts jp JOIN parts p ON p.id=jp.part_id WHERE jp.job_id=?`).all(job.id);
  const quotes=db.prepare('SELECT * FROM quotes WHERE job_id=? ORDER BY version_number DESC').all(job.id);
  res.json({success:true,data:{...job,parts,quotes}});
});
router.post('/',roleRequired('manager'),(req,res,next)=>{
  try{const {requestId,technicianId,appointmentId,priority='Medium'}=req.body;if(!requestId)return res.status(422).json({success:false,message:'Request ID is required'});
    const request=db.prepare('SELECT id,status FROM support_requests WHERE id=?').get(requestId);if(!request)return res.status(404).json({success:false,message:'Support request not found'});
    if(db.prepare('SELECT id FROM jobs WHERE request_id=?').get(requestId))return res.status(409).json({success:false,message:'A job already exists for this request'});
    const result=db.prepare(`INSERT INTO jobs(request_id,technician_id,appointment_id,priority,status) VALUES (?,?,?,?,?)`).run(requestId,technicianId||null,appointmentId||null,priority,technicianId?'Assigned':'New');
    if(technicianId)db.prepare('INSERT INTO notifications(user_id,title,message) VALUES (?,?,?)').run(technicianId,'Job Assigned','A new repair job has been assigned to you.');
    res.status(201).json({success:true,message:'Job created',data:{id:result.lastInsertRowid}});
  }catch(error){next(error)}
});
router.put('/:id',roleRequired('manager','technician'),(req,res,next)=>{
  try{const job=db.prepare('SELECT * FROM jobs WHERE id=?').get(req.params.id);if(!job)return res.status(404).json({success:false,message:'Job not found'});
    if(req.user.role==='technician'&&job.technician_id!==req.user.id)return res.status(403).json({success:false,message:'Access denied'});
    db.prepare("UPDATE jobs SET diagnosis=COALESCE(?,diagnosis),repair_notes=COALESCE(?,repair_notes),updated_at=datetime('now') WHERE id=?").run(req.body.diagnosis,req.body.repairNotes,job.id);
    res.json({success:true,message:'Job details updated'});
  }catch(error){next(error)}
});
router.patch('/:id/assign',roleRequired('manager'),(req,res,next)=>{
  try{const technician=db.prepare("SELECT id FROM users WHERE id=? AND role='technician' AND is_active=1").get(req.body.technicianId);if(!technician)return res.status(422).json({success:false,message:'Invalid technician'});
    const job=db.prepare('SELECT * FROM jobs WHERE id=?').get(req.params.id);if(!job)return res.status(404).json({success:false,message:'Job not found'});
    db.prepare("UPDATE jobs SET technician_id=?,status='Assigned',updated_at=datetime('now') WHERE id=?").run(technician.id,job.id);
    db.prepare('INSERT INTO notifications(user_id,title,message) VALUES (?,?,?)').run(technician.id,'Technician Assigned','You have been assigned to a repair job.');
    res.json({success:true,message:'Technician assigned'});
  }catch(error){next(error)}
});
router.patch('/:id/priority',roleRequired('manager'),(req,res)=>{
  if(!['Low','Medium','High','Urgent'].includes(req.body.priority))return res.status(422).json({success:false,message:'Invalid priority'});
  const urgency=Number(req.body.urgency || (req.body.priority==='Urgent'?3:req.body.priority==='High'?2:1));
  const impact=Number(req.body.impact || 1);
  if(urgency<1||urgency>3||impact<1||impact>2)return res.status(422).json({success:false,message:'Urgency or impact value is invalid'});
  const rank=req.body.manualPriorityRank===undefined||req.body.manualPriorityRank===null?null:Number(req.body.manualPriorityRank);
  if(rank!==null&&!Number.isInteger(rank))return res.status(422).json({success:false,message:'Manual priority rank must be an integer'});
  const result=db.prepare(`UPDATE jobs SET priority=?,urgency=?,impact=?,manual_priority_rank=?,priority_reason=?,priority_updated_by=?,priority_updated_at=datetime('now'),updated_at=datetime('now') WHERE id=?`)
    .run(req.body.priority,urgency,impact,rank,req.body.reason||null,req.user.id,req.params.id);
  if(!result.changes)return res.status(404).json({success:false,message:'Job not found'});
  res.json({success:true,message:'Priority updated and change recorded'});
});
router.patch('/:id/status',roleRequired('technician','manager'),(req,res,next)=>{
  try{const job=db.prepare('SELECT * FROM jobs WHERE id=?').get(req.params.id);if(!job)return res.status(404).json({success:false,message:'Job not found'});
    if(req.user.role==='technician'&&job.technician_id!==req.user.id)return res.status(403).json({success:false,message:'Access denied'});
    const allowed=['Diagnosing','Awaiting Parts','Awaiting Quote','Awaiting Approval','In Repair','Completed','Cancelled'];if(!allowed.includes(req.body.status))return res.status(422).json({success:false,message:'Invalid job status'});
    const validTransitions={
      'New':['Diagnosing','Awaiting Parts','Awaiting Quote','Cancelled'],
      'Assigned':['Diagnosing','Awaiting Parts','Awaiting Quote','Cancelled'],
      'Scheduled':['Diagnosing','Cancelled'],
      'Diagnosing':['Awaiting Parts','Awaiting Quote','Awaiting Approval','In Repair','Cancelled'],
      'Awaiting Parts':['Diagnosing','In Repair','Cancelled'],
      'Awaiting Quote':['Diagnosing','Awaiting Approval','Cancelled'],
      'Awaiting Approval':['Diagnosing','In Repair','Cancelled'],
      'In Repair':['Awaiting Parts','Completed','Cancelled'],
      'Completed':[],
      'Cancelled':[],
    };
    if(!validTransitions[job.status]?.includes(req.body.status))return res.status(409).json({success:false,message:`${job.status} төлөвөөс ${req.body.status} төлөв рүү шилжиж болохгүй`});
    if(req.body.status==='In Repair'&&!db.prepare("SELECT id FROM quotes WHERE job_id=? AND status='Approved'").get(job.id))return res.status(409).json({success:false,message:'Approved quotation is required before starting a chargeable repair'});
    db.transaction(()=>{
      db.prepare("UPDATE jobs SET status=?,started_at=COALESCE(started_at,datetime('now')),completed_at=CASE WHEN ?='Completed' THEN datetime('now') ELSE completed_at END,updated_at=datetime('now') WHERE id=?").run(req.body.status,req.body.status,job.id);
      const requestStatus=req.body.status==='Completed'?'Completed':(req.body.status==='In Repair'?'In Repair':'Diagnosing');
      db.prepare("UPDATE support_requests SET status=?,updated_at=datetime('now') WHERE id=?").run(requestStatus,job.request_id);
      db.prepare('INSERT INTO request_history(request_id,previous_status,new_status,changed_by,notes) VALUES (?,?,?,?,?)').run(job.request_id,null,requestStatus,req.user.id,'Job status updated');
    })();res.json({success:true,message:'Job status updated'});
  }catch(error){next(error)}
});
router.post('/:id/diagnosis',roleRequired('technician'),(req,res,next)=>{
  try{const job=db.prepare('SELECT * FROM jobs WHERE id=?').get(req.params.id);if(!job)return res.status(404).json({success:false,message:'Job not found'});if(job.technician_id!==req.user.id)return res.status(403).json({success:false,message:'Access denied'});
    if(!req.body.diagnosis)return res.status(422).json({success:false,message:'Diagnosis is required'});
    db.transaction(()=>{db.prepare("UPDATE jobs SET diagnosis=?,repair_notes=?,status='Diagnosing',updated_at=datetime('now') WHERE id=?").run(req.body.diagnosis,req.body.repairNotes||null,job.id);db.prepare("UPDATE support_requests SET status='Diagnosing',updated_at=datetime('now') WHERE id=?").run(job.request_id)})();res.json({success:true,message:'Diagnosis recorded'});
  }catch(error){next(error)}
});
router.patch('/:id/complete',roleRequired('technician','manager'),(req,res,next)=>{
  try{const job=db.prepare('SELECT * FROM jobs WHERE id=?').get(req.params.id);if(!job)return res.status(404).json({success:false,message:'Job not found'});if(req.user.role==='technician'&&job.technician_id!==req.user.id)return res.status(403).json({success:false,message:'Access denied'});
    if(job.status==='Completed')return res.status(409).json({success:false,message:'Job is already completed'});
    const complete=db.transaction(()=>{
      const reservations=db.prepare("SELECT jp.id,jp.part_id,jp.quantity,jp.quote_item_id FROM job_parts jp WHERE jp.job_id=? AND jp.status='reserved'").all(job.id);
      for(const item of reservations){
        db.prepare("UPDATE job_parts SET status='used',used_at=datetime('now') WHERE id=? AND status='reserved'").run(item.id);
        db.prepare("UPDATE parts SET physical_stock=physical_stock-?,updated_at=datetime('now') WHERE id=? AND physical_stock>=?").run(item.quantity,item.part_id,item.quantity);
        db.prepare(`INSERT INTO stock_movements(part_id,job_id,movement_type,quantity,reason,performed_by) VALUES (?,?,?,?,?,?)`).run(item.part_id,job.id,'consume',item.quantity,'Used for completed repair',req.user.id);
      }
      db.prepare("UPDATE jobs SET status='Completed',completed_at=datetime('now'),updated_at=datetime('now') WHERE id=?").run(job.id);
      db.prepare("UPDATE support_requests SET status='Completed',updated_at=datetime('now') WHERE id=?").run(job.request_id);
      db.prepare('INSERT INTO request_history(request_id,previous_status,new_status,changed_by,notes) VALUES (?,?,?,?,?)').run(job.request_id,null,'Completed',req.user.id,'Repair job completed');
      const customer=db.prepare('SELECT c.user_id FROM support_requests r JOIN customers c ON c.id=r.customer_id WHERE r.id=?').get(job.request_id);if(customer)db.prepare('INSERT INTO notifications(user_id,title,message) VALUES (?,?,?)').run(customer.user_id,'Repair Completed','Your repair job has been completed. Feedback is now available.');
    });complete();res.json({success:true,message:'Repair completed and reserved stock consumed'});
  }catch(error){next(error)}
});
module.exports=router;

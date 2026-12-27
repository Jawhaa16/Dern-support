const router=require('express').Router();
const {db}=require('../config/db');
const {authRequired,roleRequired}=require('../middleware/authMiddleware');

router.use(authRequired);

router.get('/available',(req,res)=>{
  const date=req.query.date;
  if(!date)return res.status(400).json({success:false,message:'Date is required'});
  const startDate=new Date(`${date}T00:00:00.000Z`);
  const now=new Date();
  if(Number.isNaN(startDate.getTime())||startDate<now)return res.status(422).json({success:false,message:'Past dates cannot be selected'});
  const technicians=db.prepare("SELECT id,full_name FROM users WHERE role='technician' AND is_active=1").all();
  const slots=['09:00','10:30','12:00','14:30','16:00'];
  const data=[];
  slots.forEach(time=>{
    technicians.forEach(t=>{
      const start=new Date(`${date}T${time}:00.000Z`).toISOString();
      const end=new Date(new Date(start).getTime()+90*60000).toISOString();
      const conflict=db.prepare(`SELECT id FROM appointments WHERE technician_id=? AND status='Confirmed' AND start_time < ? AND end_time > ?`).get(t.id,end,start);
      if(!conflict)data.push({date,time,start,end,technicianId:t.id,technicianName:t.full_name});
    });
  });
  res.json({success:true,data});
});

router.get('/schedule',(req,res)=>{
  const date=req.query.date;
  let where='a.status IN (\'Pending\',\'Confirmed\')';const params=[];
  if(date){where+=' AND date(a.start_time)=date(?)';params.push(date)}
  if(req.user.role==='technician'){
    where+=' AND a.technician_id=?';params.push(req.user.id);
  }
  const rows=db.prepare(`SELECT a.*,r.request_number,r.device_type,r.problem_description,u.full_name technician_name
    FROM appointments a JOIN support_requests r ON r.id=a.request_id LEFT JOIN users u ON u.id=a.technician_id
    WHERE ${where} ORDER BY a.start_time`).all(...params);
  res.json({success:true,data:rows});
});

router.get('/',(req,res)=>{
  let rows;
  if(['individual','business'].includes(req.user.role)){
    const customer=db.prepare('SELECT id FROM customers WHERE user_id=?').get(req.user.id);
    rows=db.prepare(`SELECT a.*,r.request_number FROM appointments a JOIN support_requests r ON r.id=a.request_id
      WHERE r.customer_id=? ORDER BY a.start_time DESC`).all(customer?.id);
  }else if(req.user.role==='technician'){
    rows=db.prepare(`SELECT a.*,r.request_number,r.device_type FROM appointments a JOIN support_requests r ON r.id=a.request_id
      WHERE a.technician_id=? ORDER BY a.start_time DESC`).all(req.user.id);
  }else{
    rows=db.prepare(`SELECT a.*,r.request_number,r.device_type,u.full_name technician_name FROM appointments a JOIN support_requests r ON r.id=a.request_id
      LEFT JOIN users u ON u.id=a.technician_id ORDER BY a.start_time DESC`).all();
  }
  res.json({success:true,data:rows});
});

router.post('/',(req,res,next)=>{
  try{
    const {requestId,technicianId,startTime,endTime,location}=req.body;
    if(!requestId||!startTime||!endTime)return res.status(422).json({success:false,message:'Request, start time and end time are required'});
    const start=new Date(startTime),end=new Date(endTime);
    if(Number.isNaN(start.getTime())||Number.isNaN(end.getTime())||end<=start)return res.status(422).json({success:false,message:'Invalid appointment start or end time'});
    if(start<=new Date())return res.status(422).json({success:false,message:'Past appointment dates cannot be selected'});
    if(['individual','business'].includes(req.user.role)){
      const owns=db.prepare(`SELECT r.id FROM support_requests r JOIN customers c ON c.id=r.customer_id WHERE r.id=? AND c.user_id=?`).get(requestId,req.user.id);
      if(!owns)return res.status(403).json({success:false,message:'You cannot schedule another customer request'});
    }
    const transaction=db.transaction(()=>{
      if(technicianId){
        const overlap=db.prepare(`SELECT id FROM appointments WHERE technician_id=? AND status IN ('Pending','Confirmed') AND start_time < ? AND end_time > ?`).get(technicianId,end.toISOString(),start.toISOString());
        if(overlap)throw Object.assign(new Error('The technician is already booked during this time'),{status:409});
      }
      const result=db.prepare(`INSERT INTO appointments(request_id,technician_id,start_time,end_time,location,status) VALUES (?,?,?,?,?,'Pending')`).run(requestId,technicianId||null,location||null?start.toISOString():start.toISOString(),end.toISOString(),location||null);
      return result.lastInsertRowid;
    });
    res.status(201).json({success:true,message:'Appointment requested',data:{id:transaction()}});
  }catch(error){next(error)}
});

router.get('/:id',(req,res)=>{
  const row=db.prepare(`SELECT a.*,r.request_number,r.customer_id,r.device_type FROM appointments a JOIN support_requests r ON r.id=a.request_id WHERE a.id=?`).get(req.params.id);
  if(!row)return res.status(404).json({success:false,message:'Appointment not found'});
  if(['individual','business'].includes(req.user.role)){
    const customer=db.prepare('SELECT id FROM customers WHERE user_id=?').get(req.user.id);
    if(row.customer_id!==customer?.id)return res.status(403).json({success:false,message:'Access denied'});
  }
  res.json({success:true,data:row});
});

router.put('/:id',roleRequired('manager'),(req,res,next)=>{
  try{
    const row=db.prepare('SELECT * FROM appointments WHERE id=?').get(req.params.id);if(!row)return res.status(404).json({success:false,message:'Appointment not found'});
    const start=new Date(req.body.startTime||row.start_time),end=new Date(req.body.endTime||row.end_time),technicianId=req.body.technicianId||row.technician_id;
    if(end<=start)return res.status(422).json({success:false,message:'Invalid appointment time'});
    const transaction=db.transaction(()=>{
      if(technicianId){const overlap=db.prepare(`SELECT id FROM appointments WHERE id<>? AND technician_id=? AND status IN ('Pending','Confirmed') AND start_time < ? AND end_time > ?`).get(row.id,technicianId,end.toISOString(),start.toISOString());if(overlap)throw Object.assign(new Error('Appointment conflicts with another booking'),{status:409})}
      db.prepare("UPDATE appointments SET technician_id=?,start_time=?,end_time=?,location=?,status='Rescheduled',updated_at=datetime('now') WHERE id=?").run(technicianId,start.toISOString(),end.toISOString(),req.body.location||row.location,row.id);
    });transaction();res.json({success:true,message:'Appointment rescheduled'});
  }catch(error){next(error)}
});

router.patch('/:id/confirm',roleRequired('manager'),(req,res,next)=>{
  try{const row=db.prepare('SELECT * FROM appointments WHERE id=?').get(req.params.id);if(!row)return res.status(404).json({success:false,message:'Appointment not found'});
    db.prepare("UPDATE appointments SET status='Confirmed',updated_at=datetime('now') WHERE id=?").run(row.id);
    db.prepare("UPDATE support_requests SET status='Scheduled',updated_at=datetime('now') WHERE id=?").run(row.request_id);
    const customer=db.prepare('SELECT c.user_id FROM support_requests r JOIN customers c ON c.id=r.customer_id WHERE r.id=?').get(row.request_id);
    if(customer)db.prepare('INSERT INTO notifications(user_id,title,message) VALUES (?,?,?)').run(customer.user_id,'Appointment Confirmed','Your support appointment has been confirmed.');
    res.json({success:true,message:'Appointment confirmed'});
  }catch(error){next(error)}
});

router.patch('/:id/cancel',(req,res,next)=>{
  try{const row=db.prepare('SELECT * FROM appointments WHERE id=?').get(req.params.id);if(!row)return res.status(404).json({success:false,message:'Appointment not found'});
    db.prepare("UPDATE appointments SET status='Cancelled',updated_at=datetime('now') WHERE id=?").run(row.id);res.json({success:true,message:'Appointment cancelled'});
  }catch(error){next(error)}
});

module.exports=router;

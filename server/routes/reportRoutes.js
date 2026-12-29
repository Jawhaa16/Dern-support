const router=require('express').Router();
const {db}=require('../config/db');
const {authRequired,roleRequired}=require('../middleware/authMiddleware');
router.use(authRequired,roleRequired('manager'));

function dateFilter(query, column='created_at'){
  let where='1=1',params=[];
  if(query.startDate&&query.endDate){where=`date(${column}) BETWEEN date(?) AND date(?)`;params=[query.startDate,query.endDate]}
  else if(query.period==='today')where=`date(${column})=date('now')`;
  else if(query.period==='7d')where=`date(${column})>=date('now','-7 days')`;
  else if(query.period==='30d')where=`date(${column})>=date('now','-30 days')`;
  else if(query.period==='month')where=`strftime('%Y-%m',${column})=strftime('%Y-%m','now')`;
  return {where,params};
}
function median(values){if(!values.length)return 0;const sorted=[...values].sort((a,b)=>a-b);const mid=Math.floor(sorted.length/2);return sorted.length%2?sorted[mid]:Math.round((sorted[mid-1]+sorted[mid])/2)}

router.get('/dashboard',(req,res)=>{const d=dateFilter(req.query,'created_at');const count=(sql,params=[])=>db.prepare(sql).get(...params)?.total||0;
  const totalRequests=count(`SELECT COUNT(*) total FROM support_requests WHERE ${d.where}`,d.params);
  const active=count(`SELECT COUNT(*) total FROM support_requests WHERE ${d.where} AND status IN ('Submitted','Scheduled','Diagnosing','Awaiting Quote Approval','Approved','In Repair','Waiting for Parts')`,d.params);
  const completed=count(`SELECT COUNT(*) total FROM support_requests WHERE ${d.where} AND status='Completed'`,d.params);
  const pending=count(`SELECT COUNT(*) total FROM support_requests WHERE ${d.where} AND status='Awaiting Quote Approval'`,d.params);
  const cancelled=count(`SELECT COUNT(*) total FROM support_requests WHERE ${d.where} AND status='Cancelled'`,d.params);
  const jobsCount=count(`SELECT COUNT(*) total FROM jobs WHERE ${d.where.replaceAll('created_at','jobs.created_at')}`,d.params);
  const completedJobs=count(`SELECT COUNT(*) total FROM jobs WHERE ${d.where.replaceAll('created_at','jobs.created_at')} AND status='Completed'`,d.params);
  const satisfactionD=dateFilter(req.query,'created_at');
  const satisfaction=db.prepare(`SELECT COUNT(*) total FROM feedback WHERE ${satisfactionD.where}`).get(...satisfactionD.params).total;
  const satisfied=db.prepare(`SELECT COUNT(*) total FROM feedback WHERE ${satisfactionD.where} AND rating>=4`).get(...satisfactionD.params).total;
  const lowStock=db.prepare('SELECT COUNT(*) total FROM parts p WHERE p.is_active=1 AND (p.physical_stock-(SELECT COALESCE(SUM(quantity),0) FROM job_parts jp WHERE jp.part_id=p.id AND jp.status=\'reserved\'))>0 AND (p.physical_stock-(SELECT COALESCE(SUM(quantity),0) FROM job_parts jp WHERE jp.part_id=p.id AND jp.status=\'reserved\'))<p.minimum_stock').get().total;
  const statusData=db.prepare(`SELECT status name,COUNT(*) value FROM support_requests WHERE ${d.where} GROUP BY status ORDER BY value DESC`).all(...d.params);
  const approvedValue=db.prepare(`SELECT COALESCE(SUM(total_amount),0) total FROM quotes WHERE status='Approved' AND ${d.where.replaceAll('created_at','quotes.created_at')}`).get(...d.params).total;
  const completedJobsWithTime=db.prepare("SELECT started_at,completed_at FROM jobs WHERE status='Completed' AND started_at IS NOT NULL AND completed_at IS NOT NULL").all();
  const repairDurations=completedJobsWithTime.map(row=>Math.max(0,(new Date(row.completed_at)-new Date(row.started_at))/86400000));
  const averageRepairTime=repairDurations.length?repairDurations.reduce((sum,value)=>sum+value,0)/repairDurations.length:0;
  const satisfactionDistribution=db.prepare('SELECT rating,COUNT(*) value FROM feedback GROUP BY rating ORDER BY rating').all();
  res.json({success:true,data:{totalSupportRequests:totalRequests,activeRepairs:active,completedRepairs:completed,pendingRepairs:pending,cancelledRepairs:cancelled,totalJobs:jobsCount,completedJobs,customerSatisfaction:satisfaction?satisfied/satisfaction*100:0,lowStockItems:lowStock,totalApprovedQuotationValue:approvedValue,statusDistribution:statusData,averageRepairTime,customerSatisfactionDistribution:satisfactionDistribution}})
});
router.get('/requests',(req,res)=>{const d=dateFilter(req.query);const rows=db.prepare(`SELECT strftime('%Y-%m-%d',created_at) date,COUNT(*) count FROM support_requests WHERE ${d.where} GROUP BY date ORDER BY date`).all(...d.params);res.json({success:true,data:rows})});
router.get('/common-issues',(req,res)=>{const d=dateFilter(req.query);const rows=db.prepare(`SELECT problem_category name,COUNT(*) value FROM support_requests WHERE ${d.where} GROUP BY problem_category ORDER BY value DESC`).all(...d.params);res.json({success:true,data:rows})});
router.get('/repair-time',(req,res)=>{const d=dateFilter(req.query,'j.created_at');const rows=db.prepare(`SELECT r.request_number,j.started_at,j.completed_at FROM jobs j JOIN support_requests r ON r.id=j.request_id WHERE j.started_at IS NOT NULL AND j.completed_at IS NOT NULL AND ${d.where}`).all(...d.params);const durations=rows.map(r=>Math.round((new Date(r.completed_at)-new Date(r.started_at))/86400000*10)/10).filter(n=>Number.isFinite(n)&&n>=0);res.json({success:true,data:{average:durations.length?durations.reduce((a,b)=>a+b,0)/durations.length:0,median:median(durations),durations}})});
router.get('/satisfaction',(req,res)=>{const d=dateFilter(req.query,'f.created_at');const rows=db.prepare(`SELECT rating,COUNT(*) value FROM feedback f WHERE ${d.where} GROUP BY rating ORDER BY rating`).all(...d.params);const total=rows.reduce((a,b)=>a+b.value,0);const satisfied=rows.filter(r=>r.rating>=4).reduce((a,b)=>a+b.value,0);res.json({success:true,data:{distribution:rows,percentage:total?satisfied/total*100:0,average:total?db.prepare(`SELECT ROUND(AVG(rating),2) average FROM feedback f WHERE ${d.where}`).get(...d.params).average:0}})});
router.get('/locations',(req,res)=>{const d=dateFilter(req.query,'a.created_at');const rows=db.prepare(`SELECT COALESCE(a.location,'Unspecified') name,COUNT(*) value FROM appointments a JOIN support_requests r ON r.id=a.request_id WHERE r.service_method='onsite' AND ${d.where} GROUP BY a.location ORDER BY value DESC`).all(...d.params);res.json({success:true,data:rows})});
router.get('/technicians',(req,res)=>{const d=dateFilter(req.query,'j.created_at');const rows=db.prepare(`SELECT u.full_name name,COUNT(j.id) jobs,SUM(CASE WHEN j.status='Completed' THEN 1 ELSE 0 END) completed FROM users u LEFT JOIN jobs j ON j.technician_id=u.id AND ${d.where} WHERE u.role='technician' GROUP BY u.id,u.full_name ORDER BY completed DESC`).all(...d.params);res.json({success:true,data:rows})});
router.get('/inventory',(req,res)=>{const rows=db.prepare(`SELECT p.id,p.sku,p.name,p.physical_stock,p.minimum_stock,
 (SELECT COALESCE(SUM(quantity),0) FROM job_parts jp WHERE jp.part_id=p.id AND jp.status='reserved') reserved,
 (p.physical_stock-(SELECT COALESCE(SUM(quantity),0) FROM job_parts jp WHERE jp.part_id=p.id AND jp.status='reserved')) available
 FROM parts p WHERE p.is_active=1 ORDER BY available`).all();res.json({success:true,data:rows})});
router.get('/knowledge-base',(req,res)=>{const helpful=db.prepare('SELECT COUNT(*) total FROM article_feedback WHERE is_helpful=1').get().total;const total=db.prepare('SELECT COUNT(*) total FROM article_feedback').get().total;res.json({success:true,data:{totalResponses:total,helpfulResponses:helpful,resolutionRate:total?helpful/total*100:0}})});
module.exports=router;

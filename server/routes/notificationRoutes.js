const router=require('express').Router();
const {db}=require('../config/db');
const {authRequired}=require('../middleware/authMiddleware');
router.use(authRequired);
router.get('/',(req,res)=>{const notifications=db.prepare('SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC').all(req.user.id);const unread=db.prepare('SELECT COUNT(*) count FROM notifications WHERE user_id=? AND is_read=0').get(req.user.id).count;res.json({success:true,data:{notifications,unread}})});
router.patch('/:id/read',(req,res)=>{const result=db.prepare('UPDATE notifications SET is_read=1 WHERE id=? AND user_id=?').run(req.params.id,req.user.id);if(!result.changes)return res.status(404).json({success:false,message:'Notification not found'});res.json({success:true,message:'Notification marked as read'})});
router.patch('/read-all',(req,res)=>{db.prepare('UPDATE notifications SET is_read=1 WHERE user_id=?').run(req.user.id);res.json({success:true,message:'All notifications marked as read'})});
module.exports=router;

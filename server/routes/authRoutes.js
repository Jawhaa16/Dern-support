const router = require('express').Router();
const auth = require('../controllers/authController');
const { authRequired } = require('../middleware/authMiddleware');

router.post('/register', auth.register);
router.post('/login', auth.login);
router.post('/logout', authRequired, auth.logout);
router.get('/me', authRequired, auth.me);
router.put('/profile', authRequired, auth.updateProfile);
router.put('/password', authRequired, auth.updatePassword);

module.exports = router;

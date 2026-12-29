require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const { db, databasePath } = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: [clientUrl], credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.use('/api/auth', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: !process.env.NODE_ENV || process.env.NODE_ENV === 'development' ? 300 : 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false
}));
app.use((req, res, next) => {
  const unsafe = ['POST','PUT','PATCH','DELETE'].includes(req.method);
  if (!unsafe) return next();
  if (req.originalUrl === '/api/auth/login' || req.originalUrl === '/api/auth/register') return next();
  const origin = req.get('origin');
  if (origin && origin !== clientUrl) return res.status(403).json({ success:false, message:'Cross-origin request rejected' });
  const csrfCookie = req.cookies?.csrfToken;
  if (csrfCookie) {
    const csrfHeader = req.get('x-csrf-token');
    if (!csrfHeader || csrfHeader !== csrfCookie) return res.status(403).json({ success:false, message:'CSRF validation failed' });
  }
  next();
});

app.get('/api/health', (req, res) => {
  let databaseConnected = false;
  try { databaseConnected = db.prepare('SELECT 1').get()['1'] === 1; } catch (error) { databaseConnected = false; }
  res.json({ success:true, message:'Dern-Support API is running', database:'SQLite', databaseConnected, databasePath:undefined });
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/requests', require('./routes/supportRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/jobs', require('./routes/jobRoutes'));
app.use('/api/quotes', require('./routes/quoteRoutes'));
app.use('/api/parts', require('./routes/inventoryRoutes'));
app.use('/api/articles', require('./routes/articleRoutes'));
app.use('/api/feedback', require('./routes/feedbackRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));

app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Dern-Support server running on http://localhost:${PORT}`);
  });
}

module.exports = app;

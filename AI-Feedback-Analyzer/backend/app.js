const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const authController = require('./controllers/auth');
const feedbackController = require('./controllers/feedback');
const authRoutes = require('./routes/auth');
const feedbackRoutes = require('./routes/feedback');
const authenticate = require('./middleware/auth');
const { HttpError } = require('./services/validation');
function createApp({store=require('./services/store'),ai=require('./services/ai'),cache=require('./services/cache'),secret=process.env.JWT_SECRET,frontendUrl=process.env.FRONTEND_URL || 'http://localhost:5173'}={}) {
  if (!secret || secret.length < 32 || secret.startsWith('replace_with')) throw new Error('Set JWT_SECRET to a random string of at least 32 characters');
  const app=express();
  if (process.env.RENDER === 'true') app.set('trust proxy',1);
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({origin:(origin,cb)=> !origin || frontendUrl.split(',').map(s=>s.trim()).includes(origin) ? cb(null,true) : cb(new HttpError(403,'Origin not allowed'))}));
  app.use(express.json({limit:'32kb'}));
  app.get('/',(req,res)=>res.json({message:'AI Feedback Analyzer Backend Running'}));
  app.get('/health',(req,res)=>res.json({status:'ok'}));
  app.use('/api/auth',authRoutes(authController(store,secret)));
  app.use('/api/feedback',feedbackRoutes(feedbackController(store,ai,cache),authenticate(secret)));
  app.use((req,res)=>res.status(404).json({message:'Route not found'}));
  app.use((err,req,res,next)=>{
    if (res.headersSent) return next(err);
    if (err.code===11000) return res.status(409).json({message:'Email already registered'});
    if (err.name==='ValidationError') return res.status(400).json({message:'Invalid data'});
    const status = Number.isInteger(err.status) && err.status>=400 && err.status<600 ? err.status : 500;
    res.status(status).json({message:status===500?'Internal server error':err.type==='entity.parse.failed'?'Invalid JSON':err.message});
  });
  return app;
}
module.exports = createApp;

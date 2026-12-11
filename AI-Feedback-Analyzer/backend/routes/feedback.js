const express = require('express');
const { rateLimit } = require('express-rate-limit');
module.exports = (controller, auth) => {
  const router = express.Router();
  router.use(auth);
  const aiLimit = rateLimit({ windowMs:60*1000,limit:10,keyGenerator:req=>req.userId,standardHeaders:'draft-7',legacyHeaders:false,message:{message:'Too many AI requests. Try again in a minute.'} });
  router.get('/',controller.list);
  router.post('/',controller.create);
  router.get('/summary',aiLimit,controller.summarize);
  router.put('/:id',controller.update);
  router.delete('/:id',controller.remove);
  router.post('/:id/analyze',aiLimit,controller.classify);
  return router;
};

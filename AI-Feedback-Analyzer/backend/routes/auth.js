const express = require('express');
const { rateLimit } = require('express-rate-limit');
module.exports = (controller) => {
  const router = express.Router();
  const limit = rateLimit({ windowMs:15*60*1000, limit:30, standardHeaders:'draft-7', legacyHeaders:false, message:{message:'Too many login attempts. Try again later.'} });
  router.post('/register',limit,controller.register);
  router.post('/login',limit,controller.login);
  return router;
};

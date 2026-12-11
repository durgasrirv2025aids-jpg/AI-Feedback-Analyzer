const jwt = require('jsonwebtoken');
const { HttpError } = require('../services/validation');
module.exports = secret => (req,res,next) => {
  const match = /^Bearer (\S+)$/.exec(req.get('Authorization') || '');
  if (!match) return next(new HttpError(401,'Login required'));
  try {
    const payload = jwt.verify(match[1], secret, { algorithms:['HS256'], issuer:'feedback-analyzer' });
    if (typeof payload.sub !== 'string' || !/^[a-f\d]{24}$/i.test(payload.sub)) throw new Error('Invalid subject');
    req.userId = payload.sub; next();
  } catch { next(new HttpError(401,'Invalid or expired login. Please sign in again.')); }
};

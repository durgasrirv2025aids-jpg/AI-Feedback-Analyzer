const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { credentials, HttpError } = require('../services/validation');
module.exports = (store, secret) => {
  const session = user => ({ token: jwt.sign({},secret,{subject:String(user._id),expiresIn:'2h',issuer:'feedback-analyzer',algorithm:'HS256'}), user:{ id:String(user._id), name:user.name, email:user.email } });
  return {
    register: async (req,res) => {
      const data = credentials(req.body,true);
      if (await store.findUser(data.email)) throw new HttpError(409,'Email already registered');
      const user = await store.createUser({...data,password:await bcrypt.hash(data.password,12)});
      res.status(201).json(session(user));
    },
    login: async (req,res) => {
      const data = credentials(req.body);
      const user = await store.findUser(data.email);
      if (!user || !(await bcrypt.compare(data.password,user.password))) throw new HttpError(401,'Invalid email or password');
      res.json(session(user));
    }
  };
};

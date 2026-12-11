const User = require('../models/User');
const Feedback = require('../models/Feedback');
module.exports = {
  findUser: email => User.findOne({ email }).select('+password'),
  createUser: data => User.create(data),
  createFeedback: (owner, data) => Feedback.create({ ...data, owner }),
  listFeedback: (owner, filters) => Feedback.find({ owner, ...filters }).sort({ createdAt: -1, _id: -1 }).limit(500).lean(),
  getFeedback: (owner, id) => Feedback.findOne({ owner, _id: id }).lean(),
  updateFeedback: (owner, id, data) => Feedback.findOneAndUpdate({ owner, _id: id }, { $set: data }, { new: true, runValidators: true }).lean(),
  deleteFeedback: (owner, id) => Feedback.findOneAndDelete({ owner, _id: id }).lean(),
  setSentiment: (owner, id, comment, rating, sentiment) => Feedback.findOneAndUpdate({ owner, _id: id, comment, rating }, { $set: { sentiment } }, { new: true, runValidators: true }).lean()
};

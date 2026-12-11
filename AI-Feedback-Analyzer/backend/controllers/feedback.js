const v = require('../services/validation');
const { summaryKey } = require('../services/cache');
module.exports = (store, ai, cache) => {
  const found = row => { if (!row) throw new v.HttpError(404,'Feedback not found'); return row; };
  return {
    list: async (req,res) => { const rows = await store.listFeedback(req.userId,v.filters(req.query)); res.json({ rows, stats:v.stats(rows), limit:500 }); },
    create: async (req,res) => res.status(201).json(await store.createFeedback(req.userId,{...v.feedback(req.body),sentiment:'Pending'})),
    update: async (req,res) => res.json(found(await store.updateFeedback(req.userId,v.objectId(req.params.id),{...v.feedback(req.body),sentiment:'Pending'}))),
    remove: async (req,res) => { found(await store.deleteFeedback(req.userId,v.objectId(req.params.id))); res.status(204).end(); },
    classify: async (req,res) => {
      const id = v.objectId(req.params.id);
      const row = found(await store.getFeedback(req.userId,id));
      const sentiment = await ai.classify(row);
      const updated = await store.setSentiment(req.userId,id,row.comment,row.rating,sentiment);
      if (!updated) throw new v.HttpError(409,'Feedback changed during analysis. Please retry.');
      res.json(updated);
    },
    summarize: async (req,res) => {
      const all = await store.listFeedback(req.userId,v.filters(req.query));
      const rows = all.slice(0,50);
      if (!rows.length) throw new v.HttpError(400,'Add feedback before generating a summary');
      const key = summaryKey(req.userId,rows);
      const cached = await cache.get(key);
      if (cached) return res.json({...cached,cached:true,analyzedCount:rows.length});
      const result = await ai.summarize(rows);
      await cache.set(key,result);
      res.json({...result,cached:false,analyzedCount:rows.length});
    }
  };
};

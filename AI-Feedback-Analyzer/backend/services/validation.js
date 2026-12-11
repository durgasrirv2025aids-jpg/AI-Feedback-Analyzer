class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
function str(value, name, max, min = 1) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) throw new HttpError(400, `${name} must be ${min}-${max} characters`);
  return value.trim();
}
function credentials(body = {}, register = false) {
  const email = str(body.email, 'Email', 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Invalid email');
  const password = body.password;
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) throw new HttpError(400, 'Password must be at least 8 characters and at most 72 bytes');
  return { email, password, ...(register ? { name: str(body.name, 'Name', 80) } : {}) };
}
function feedback(body = {}) {
  const { rating } = body;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new HttpError(400, 'Rating must be an integer from 1 to 5');
  return { customer: str(body.customer, 'Customer', 80), product: str(body.product, 'Product', 80), category: str(body.category, 'Category', 80), comment: str(body.comment, 'Feedback', 1000), rating };
}
function filters(query = {}) {
  const result = {};
  for (const field of ['product','category']) if (query[field] !== undefined && query[field] !== '') result[field] = str(query[field], field, 80);
  if (query.sentiment !== undefined && query.sentiment !== '') {
    if (!['Pending','Positive','Negative','Neutral'].includes(query.sentiment)) throw new HttpError(400, 'Invalid sentiment');
    result.sentiment = query.sentiment;
  }
  return result;
}
function objectId(id) { if (!/^[a-f\d]{24}$/i.test(id)) throw new HttpError(400, 'Invalid feedback ID'); return id; }
function stats(rows) { const result = { total: rows.length, Positive: 0, Negative: 0, Neutral: 0, Pending: 0 }; for (const row of rows) if (Object.hasOwn(result, row.sentiment) && row.sentiment !== 'total') result[row.sentiment]++; return result; }
module.exports = { HttpError, credentials, feedback, filters, objectId, stats };

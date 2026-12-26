// The previous lead-collection endpoint is intentionally retired.
// No request data is read or persisted. Existing database records are untouched.
module.exports = function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(410).json({ready: false, error: 'Lead registration is no longer available.'});
};

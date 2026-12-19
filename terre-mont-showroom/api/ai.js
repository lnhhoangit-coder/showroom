// Disabled for this release, including calls from cached clients.
module.exports = function disabled(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(404).json({ error: 'Vui lòng liên hệ trực tiếp với TERRE MONT.' });
};

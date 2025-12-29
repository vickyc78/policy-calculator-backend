const jwt = require('jsonwebtoken');

function verifyToken(req, res, next) {
  const hdr = req.headers['authorization'];
  if (!hdr) return res.status(403).json({ error: 'Token required' });
  const [, token] = hdr.split(' ');
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
}

module.exports = { verifyToken };

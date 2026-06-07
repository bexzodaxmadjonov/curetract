const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'caretrack-mrms-secret-2024';

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }
  const token = authHeader.split(' ')[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// Admin only
function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Administrator access required' });
  }
  next();
}

// Admin or Clinician — not Receptionist
function clinicalOnly(req, res, next) {
  if (!['admin', 'clinician'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Clinical staff access required' });
  }
  next();
}

module.exports = { authenticate, adminOnly, clinicalOnly, JWT_SECRET };

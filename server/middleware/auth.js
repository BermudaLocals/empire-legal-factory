const jwt = require('jsonwebtoken');
const { query } = require('../db');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const result = await query('SELECT id, email, company, plan, documents_used FROM users WHERE id = $1', [decoded.userId]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'User not found.' });
    }

    req.user = result.rows[0];
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired.' });
    }
    return res.status(401).json({ error: 'Invalid token.' });
  }
};

const requirePlan = (...plans) => {
  return (req, res, next) => {
    if (!plans.includes(req.user.plan)) {
      return res.status(403).json({ 
        error: 'Upgrade required', 
        currentPlan: req.user.plan,
        requiredPlans: plans 
      });
    }
    next();
  };
};

const checkDocumentLimit = async (req, res, next) => {
  const limits = {
    free: 3,
    starter: 5,
    pro: 25,
    business: Infinity
  };
  
  const limit = limits[req.user.plan] || 3;
  if (req.user.documents_used >= limit) {
    return res.status(403).json({
      error: 'Document limit reached',
      plan: req.user.plan,
      used: req.user.documents_used,
      limit
    });
  }
  next();
};

module.exports = { authenticate, requirePlan, checkDocumentLimit };

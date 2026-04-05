const express = require('express');
const { query } = require('../db');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

router.get('/dashboard', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    const user = req.user;

    const limits = { free: 3, starter: 5, pro: 25, business: 999999 };
    const limit = limits[user.plan] || 3;

    const docStats = await query(
      `SELECT COUNT(*) as total_docs, COALESCE(SUM(word_count),0) as total_words, 
       COALESCE(AVG(compliance_score),0) as avg_compliance
       FROM documents WHERE user_id = $1`, [userId]
    );

    const recentDocs = await query(
      `SELECT id, type, title, status, word_count, compliance_score, created_at 
       FROM documents WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10`, [userId]
    );

    const docsByType = await query(
      `SELECT type, COUNT(*) as count FROM documents WHERE user_id = $1 GROUP BY type`, [userId]
    );

    const auditsCount = await query(
      `SELECT COUNT(*) as total_audits, COALESCE(AVG(compliance_score),0) as avg_score 
       FROM audits a JOIN documents d ON a.document_id = d.id WHERE d.user_id = $1`, [userId]
    );

    res.json({
      plan: user.plan,
      documents_used: user.documents_used,
      documents_limit: limit,
      total_documents: parseInt(docStats.rows[0].total_docs),
      total_words: parseInt(docStats.rows[0].total_words),
      average_compliance: parseFloat(docStats.rows[0].avg_compliance).toFixed(1),
      recent_documents: recentDocs.rows,
      documents_by_type: docsByType.rows,
      total_audits: parseInt(auditsCount.rows[0].total_audits),
      audit_avg_score: parseFloat(auditsCount.rows[0].avg_score).toFixed(1)
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;

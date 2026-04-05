const express = require('express');
const { query } = require('../db');
const router = express.Router();

// GET /api/templates - list all templates with filters
router.get('/', async (req, res) => {
  try {
    const { category, jurisdiction, search } = req.query;
    
    let sql = 'SELECT * FROM templates WHERE 1=1';
    const params = [];
    let paramCount = 1;

    if (category) {
      sql += ` AND category = $${paramCount++}`;
      params.push(category);
    }
    
    if (jurisdiction) {
      sql += ` AND jurisdiction = $${paramCount++}`;
      params.push(jurisdiction);
    }
    
    if (search) {
      sql += ` AND (name ILIKE $${paramCount} OR description ILIKE $${paramCount})`;
      params.push(`%${search}%`);
      paramCount++;
    }

    sql += ' ORDER BY category, name';
    
    const result = await query(sql, params);
    
    // Parse variables from JSON string to array
    const templates = result.rows.map(row => ({
      ...row,
      variables: JSON.parse(row.variables)
    }));

    res.json({
      templates,
      total: templates.length
    });
  } catch (err) {
    console.error('Templates error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/templates/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await query('SELECT * FROM templates WHERE id = $1', [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Template not found' });
    }

    const template = result.rows[0];
    template.variables = JSON.parse(template.variables);

    res.json({ template });
  } catch (err) {
    console.error('Template detail error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;

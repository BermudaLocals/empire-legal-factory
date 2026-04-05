const express = require('express');
const { query } = require('../db');
const { authenticate, checkDocumentLimit } = require('../middleware/auth');
const aiService = require('../services/aiService');
const router = express.Router();

// POST /api/documents/generate - Generate from template
router.post('/generate', authenticate, checkDocumentLimit, async (req, res) => {
  try {
    const { template_id, title, variables, jurisdiction } = req.body;
    const userId = req.user.id;

    if (!template_id || !title || !variables) {
      return res.status(400).json({ error: 'Missing required fields: template_id, title, variables' });
    }

    // Get template
    const templateResult = await query('SELECT * FROM templates WHERE id = $1', [template_id]);
    if (templateResult.rows.length === 0) {
      return res.status(404).json({ error: 'Template not found' });
    }

    const template = templateResult.rows[0];
    template.variables = JSON.parse(template.variables);

    // Generate document using AI
    const generatedContent = await aiService.generateFromTemplate(template, variables, jurisdiction);
    
    // Calculate word count
    const wordCount = generatedContent.split(/\s+/).length;

    // Save document
    const docResult = await query(
      `INSERT INTO documents (user_id, type, title, content, jurisdiction, status, word_count) 
       VALUES ($1, $2, $3, $4, $5, 'generated', $6) RETURNING *`,
      [userId, template.category, title, generatedContent, jurisdiction || template.jurisdiction, wordCount]
    );

    // Update user's document count
    await query('UPDATE users SET documents_used = documents_used + 1 WHERE id = $1', [userId]);

    res.status(201).json({
      message: 'Document generated successfully',
      document: docResult.rows[0]
    });
  } catch (err) {
    console.error('Document generation error:', err);
    res.status(500).json({ error: 'Failed to generate document' });
  }
});

// POST /api/documents/custom - Generate custom document
router.post('/custom', authenticate, checkDocumentLimit, async (req, res) => {
  try {
    const { description, title, jurisdiction } = req.body;
    const userId = req.user.id;

    if (!description || !title) {
      return res.status(400).json({ error: 'Missing required fields: description, title' });
    }

    // Generate custom document using AI
    const generatedContent = await aiService.generateCustomDocument(description, jurisdiction);
    
    // Calculate word count
    const wordCount = generatedContent.split(/\s+/).length;

    // Save document
    const docResult = await query(
      `INSERT INTO documents (user_id, type, title, content, jurisdiction, status, word_count) 
       VALUES ($1, 'custom', $2, $3, $4, 'generated', $5) RETURNING *`,
      [userId, title, generatedContent, jurisdiction || 'US', wordCount]
    );

    // Update user's document count
    await query('UPDATE users SET documents_used = documents_used + 1 WHERE id = $1', [userId]);

    res.status(201).json({
      message: 'Custom document generated successfully',
      document: docResult.rows[0]
    });
  } catch (err) {
    console.error('Custom document generation error:', err);
    res.status(500).json({ error: 'Failed to generate custom document' });
  }
});

// GET /api/documents/:id - Get document with formatting
router.get('/:id', authenticate, async (req, res) => {
  try {
    const result = await query(
      `SELECT d.*, a.compliance_score, a.issues_found, a.suggestions 
       FROM documents d 
       LEFT JOIN audits a ON d.id = a.document_id 
       WHERE d.id = $1 AND d.user_id = $2`,
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const doc = result.rows[0];
    if (doc.issues_found) doc.issues_found = JSON.parse(doc.issues_found);
    if (doc.suggestions) doc.suggestions = JSON.parse(doc.suggestions);

    res.json({ document: doc });
  } catch (err) {
    console.error('Document fetch error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/documents/:id/audit - AI compliance audit
router.post('/:id/audit', authenticate, async (req, res) => {
  try {
    const docResult = await query('SELECT * FROM documents WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    
    if (docResult.rows.length === 0) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const document = docResult.rows[0];
    
    // Run AI audit
    const auditResult = await aiService.auditDocument(document.content, document.jurisdiction, document.type);
    
    // Save audit
    const auditSave = await query(
      `INSERT INTO audits (document_id, compliance_score, issues_found, suggestions) 
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [document.id, auditResult.compliance_score, JSON.stringify(auditResult.issues), JSON.stringify(auditResult.suggestions)]
    );

    // Update document status
    await query('UPDATE documents SET status = $1, compliance_score = $2 WHERE id = $3', 
      ['audited', auditResult.compliance_score, document.id]);

    res.json({
      message: 'Document audited successfully',
      audit: auditSave.rows[0]
    });
  } catch (err) {
    console.error('Document audit error:', err);
    res.status(500).json({ error: 'Failed to audit document' });
  }
});

// POST /api/documents/:id/download - Export as PDF/DOCX
router.post('/:id/download', authenticate, async (req, res) => {
  try {
    const { format } = req.body; // 'pdf' or 'docx'
    const docResult = await query('SELECT * FROM documents WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    
    if (docResult.rows.length === 0) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const document = docResult.rows[0];
    
    if (format === 'pdf') {
      const pdfBuffer = await aiService.generatePDF(document.content);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${document.title.replace(/[^a-z0-9]/gi, '_')}.pdf"`);
      return res.send(pdfBuffer);
    } else if (format === 'docx') {
      const docxBuffer = await aiService.generateDOCX(document.content);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      res.setHeader('Content-Disposition', `attachment; filename="${document.title.replace(/[^a-z0-9]/gi, '_')}.docx"`);
      return res.send(docxBuffer);
    } else {
      return res.status(400).json({ error: 'Invalid format. Use "pdf" or "docx"' });
    }
  } catch (err) {
    console.error('Document download error:', err);
    res.status(500).json({ error: 'Failed to generate document download' });
  }
});

// GET /api/documents - List user's documents
router.get('/', authenticate, async (req, res) => {
  try {
    const { status, search, limit = 50, offset = 0 } = req.query;
    
    let sql = 'SELECT * FROM documents WHERE user_id = $1';
    const params = [req.user.id];
    let paramCount = 2;

    if (status) {
      sql += ` AND status = $${paramCount++}`;
      params.push(status);
    }
    
    if (search) {
      sql += ` AND (title ILIKE $${paramCount} OR content ILIKE $${paramCount})`;
      params.push(`%${search}%`);
      paramCount++;
    }

    sql += ` ORDER BY created_at DESC LIMIT $${paramCount++} OFFSET $${paramCount++}`;
    params.push(parseInt(limit), parseInt(offset));
    
    const result = await query(sql, params);
    const countResult = await query('SELECT COUNT(*) FROM documents WHERE user_id = $1', [req.user.id]);

    res.json({
      documents: result.rows,
      total: parseInt(countResult.rows[0].count),
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (err) {
    console.error('Documents list error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;

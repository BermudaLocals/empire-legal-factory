const express = require('express');
const { query } = require('../db');
const { authenticate } = require('../middleware/auth');
const aiService = require('../services/aiService');
const router = express.Router();

// KC-Level Legal Research Automation
router.post('/research', authenticate, async (req, res) => {
  try {
    const { question, jurisdiction, case_type, date_range } = req.body;
    if (!question) return res.status(400).json({ error: 'Legal question required' });

    const result = await aiService.legalResearch({ question, jurisdiction, case_type, date_range });
    res.json({ research: result });
  } catch (err) {
    console.error('Research error:', err);
    res.status(500).json({ error: 'Legal research failed' });
  }
});

// Intelligent Document Drafting with argument generation
router.post('/draft-argument', authenticate, async (req, res) => {
  try {
    const { case_facts, legal_issue, precedent_cases, jurisdiction } = req.body;
    if (!case_facts || !legal_issue) return res.status(400).json({ error: 'Case facts and legal issue required' });

    const result = await aiService.generateLegalArgument({ case_facts, legal_issue, precedent_cases, jurisdiction });
    res.json({ argument: result });
  } catch (err) {
    console.error('Draft error:', err);
    res.status(500).json({ error: 'Argument generation failed' });
  }
});

// Predictive Case Outcome Analysis
router.post('/predict-outcome', authenticate, async (req, res) => {
  try {
    const { case_details, judge_panel, legal_grounds, precedent_similarity } = req.body;
    if (!case_details) return res.status(400).json({ error: 'Case details required' });

    const result = await aiService.predictCaseOutcome({ case_details, judge_panel, legal_grounds, precedent_similarity });
    res.json({ prediction: result });
  } catch (err) {
    console.error('Prediction error:', err);
    res.status(500).json({ error: 'Outcome prediction failed' });
  }
});

// Citation Network Analysis
router.post('/citation-analysis', authenticate, async (req, res) => {
  try {
    const { case_citation, jurisdiction } = req.body;
    if (!case_citation) return res.status(400).json({ error: 'Case citation required' });

    const result = await aiService.analyzeCitations({ case_citation, jurisdiction });
    res.json({ analysis: result });
  } catch (err) {
    console.error('Citation error:', err);
    res.status(500).json({ error: 'Citation analysis failed' });
  }
});

module.exports = router;

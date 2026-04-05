const axios = require('axios');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = require('docx');
const fs = require('fs').promises;
const path = require('path');
const { marked } = require('marked');

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || 'anthropic/claude-3.5-sonnet';

async function callOpenRouter(systemPrompt, userPrompt, temperature = 0.7, maxTokens = 4000) {
  try {
    const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: OPENROUTER_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature,
      max_tokens: maxTokens
    }, {
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': process.env.BASE_URL || 'http://localhost:3000',
        'Content-Type': 'application/json'
      }
    });
    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('OpenRouter API error:', error.response?.data || error.message);
    throw new Error('AI generation failed');
  }
}

const aiService = {
  // Generate document from template with variable substitution and AI expansion
  async generateFromTemplate(template, variables, jurisdiction) {
    const systemPrompt = `You are a senior legal document drafting AI with KC-level expertise. 
    Generate a complete, legally compliant document based on the template and variables provided.
    Expand clauses as needed to ensure comprehensive coverage.
    Format the document professionally with clear sections and legal language.
    Ensure all placeholders are filled with the provided variables.
    For missing information, create reasonable defaults based on standard legal practices.
    The jurisdiction is ${jurisdiction || 'US'}.`;

    const userPrompt = `Template: ${template.name}
    Base Content:
    ${template.base_content}
    
    Variables to fill:
    ${JSON.stringify(variables, null, 2)}
    
    Please generate the complete document with all variables filled and appropriate expansions.`;

    return await callOpenRouter(systemPrompt, userPrompt, 0.4);
  },

  // Generate fully custom document from description
  async generateCustomDocument(description, jurisdiction = 'US') {
    const systemPrompt = `You are a KC-level legal document drafting AI.
    Generate a complete, legally compliant document from the user's description.
    Include all necessary clauses, definitions, and legal provisions.
    Ensure the document is professional, comprehensive, and jurisdiction-appropriate.
    Format with clear sections and legal numbering.`;

    const userPrompt = `Generate a legal document with the following description:
    ${description}
    
    Jurisdiction: ${jurisdiction}
    
    Please create a complete, production-ready legal document.`;

    return await callOpenRouter(systemPrompt, userPrompt, 0.3);
  },

  // KC-Level Legal Research Automation
  async legalResearch({ question, jurisdiction = 'US', case_type, date_range }) {
    const systemPrompt = `You are a KC-level legal research AI with expertise in analyzing case law, statutes, and legal precedents.
    Provide comprehensive legal research with:
    1. Relevant case law citations with analysis
    2. Applicable statutes and regulations
    3. Key legal principles and ratios
    4. Jurisdictional considerations
    5. Practical implications
    
    Format with clear headings and proper legal citation format.`;

    const userPrompt = `Research Question: ${question}
    Jurisdiction: ${jurisdiction}
    ${case_type ? `Case Type: ${case_type}` : ''}
    ${date_range ? `Date Range: ${date_range}` : ''}
    
    Provide detailed legal research with citations and analysis.`;

    return await callOpenRouter(systemPrompt, userPrompt, 0.3, 5000);
  },

  // Intelligent Document Drafting with argument generation
  async generateLegalArgument({ case_facts, legal_issue, precedent_cases, jurisdiction = 'US' }) {
    const systemPrompt = `You are a KC-level legal argument drafting AI.
    Generate persuasive legal arguments based on:
    - Case facts
    - Legal issues
    - Precedent cases
    - Jurisdictional requirements
    
    Structure arguments with:
    1. Statement of Facts
    2. Legal Issues
    3. Applicable Law
    4. Argument Development
    5. Conclusion
    
    Use formal legal language and proper citation format.`;

    const userPrompt = `Case Facts: ${case_facts}
    Legal Issue: ${legal_issue}
    ${precedent_cases ? `Precedent Cases: ${precedent_cases}` : ''}
    Jurisdiction: ${jurisdiction}
    
    Generate comprehensive legal arguments.`;

    return await callOpenRouter(systemPrompt, userPrompt, 0.4, 6000);
  },

  // Predictive Case Outcome Analysis
  async predictCaseOutcome({ case_details, judge_panel, legal_grounds, precedent_similarity }) {
    const systemPrompt = `You are a legal predictive analytics AI with KC-level expertise.
    Analyze case details and predict likely outcomes based on:
    - Legal grounds strength
    - Judge panel tendencies
    - Precedent similarity
    - Historical case patterns
    
    Provide:
    1. Probability assessment for each ground
    2. Key risk factors
    3. Recommended strategies
    4. Timeline and cost estimates
    5. Settlement prospects
    
    Use data-driven reasoning with legal expertise.`;

    const userPrompt = `Case Details: ${case_details}
    ${judge_panel ? `Judge Panel: ${judge_panel}` : ''}
    ${legal_grounds ? `Legal Grounds: ${legal_grounds}` : ''}
    ${precedent_similarity ? `Precedent Similarity: ${precedent_similarity}` : ''}
    
    Provide detailed predictive analysis.`;

    return await callOpenRouter(systemPrompt, userPrompt, 0.3, 4000);
  },

  // Citation Network Analysis
  async analyzeCitations({ case_citation, jurisdiction = 'US' }) {
    const systemPrompt = `You are a legal citation analysis AI with KC-level expertise.
    Analyze the citation network for a given case to determine:
    1. How the case has been cited by subsequent courts
    2. Whether it remains good law
    3. Key principles established
    4. Jurisdictional impact
    5. Relationship to other landmark cases
    
    Format with clear sections and proper legal citations.`;

    const userPrompt = `Case Citation: ${case_citation}
    Jurisdiction: ${jurisdiction}
    
    Provide comprehensive citation analysis.`;

    return await callOpenRouter(systemPrompt, userPrompt, 0.3, 3000);
  },

  // Document Compliance Audit
  async auditDocument(content, jurisdiction = 'US', documentType = 'legal') {
    const systemPrompt = `You are a KC-level legal compliance auditing AI.
    Analyze this document for compliance issues, missing clauses, and improvement opportunities.
    
    Provide:
    1. Compliance Score (0-100%)
    2. Issues Found (list each issue with explanation)
    3. Suggested Improvements (specific, actionable recommendations)
    4. Missing Standard Clauses
    5. Jurisdiction-Specific Requirements
    
    Be thorough and specific in your analysis.`;

    const userPrompt = `Document Type: ${documentType}
    Jurisdiction: ${jurisdiction}
    
    Document Content:
    ${content}
    
    Perform comprehensive compliance audit.`;

    const auditResult = await callOpenRouter(systemPrompt, userPrompt, 0.2);
    
    // Parse the AI response to extract structured data
    // This is a simplified parser - in production, use more robust parsing
    const scoreMatch = auditResult.match(/compliance\s*score[:\s]*(\d+)/i) || 
                      auditResult.match(/(\d+)\s*%/);
    const complianceScore = scoreMatch ? parseInt(scoreMatch[1]) : 75;
    
    return {
      compliance_score: Math.min(100, Math.max(0, complianceScore)),
      issues: [], // Would be parsed from AI response in production
      suggestions: [], // Would be parsed from AI response in production
      full_analysis: auditResult
    };
  },

  // Generate PDF from document content
  async generatePDF(content) {
    try {
      const htmlContent = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body {
            font-family: 'Times New Roman', serif;
            line-height: 1.6;
            margin: 2.54cm;
            font-size: 12pt;
        }
        h1, h2, h3 {
            font-family: 'Arial', sans-serif;
            margin-top: 1.5em;
            margin-bottom: 0.5em;
        }
        h1 { font-size: 16pt; }
        h2 { font-size: 14pt; }
        h3 { font-size: 12pt; }
        p { margin-bottom: 1em; }
        .signature-block {
            margin-top: 3em;
            display: flex;
            justify-content: space-between;
        }
        .signature-line {
            width: 45%;
            border-top: 1px solid black;
            margin-top: 2em;
        }
    </style>
</head>
<body>
${marked(content)}
</body>
</html>`;

      const htmlPdf = require('html-pdf-node');
      const options = { 
        format: 'A4',
        margin: { top: '20mm', right: '20mm', bottom: '20mm', left: '20mm' }
      };
      const file = { content: htmlContent };
      const pdfBuffer = await htmlPdf.generatePdf(file, options);
      return pdfBuffer;
    } catch (error) {
      console.error('PDF generation error:', error);
      throw new Error('Failed to generate PDF');
    }
  },

  // Generate DOCX from document content
  async generateDOCX(content) {
    try {
      // Convert markdown-like content to DOCX paragraphs
      const lines = content.split('\n');
      const paragraphs = [];
      
      for (const line of lines) {
        if (line.startsWith('# ')) {
          paragraphs.push(new Paragraph({
            text: line.replace('# ', ''),
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 400, after: 200 }
          }));
        } else if (line.startsWith('## ')) {
          paragraphs.push(new Paragraph({
            text: line.replace('## ', ''),
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 150 }
          }));
        } else if (line.startsWith('### ')) {
          paragraphs.push(new Paragraph({
            text: line.replace('### ', ''),
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 200, after: 100 }
          }));
        } else if (line.trim() === '') {
          // Empty line
          paragraphs.push(new Paragraph({ text: '' }));
        } else {
          // Regular paragraph
          paragraphs.push(new Paragraph({
            children: [new TextRun({ text: line, font: 'Times New Roman', size: 24 })],
            spacing: { after: 120 }
          }));
        }
      }

      const doc = new Document({
        sections: [{
          properties: {
            page: {
              margin: {
                top: 1440, // 1 inch in twips
                right: 1440,
                bottom: 1440,
                left: 1440,
              },
            },
          },
          children: paragraphs
        }]
      });

      const buffer = await Packer.toBuffer(doc);
      return buffer;
    } catch (error) {
      console.error('DOCX generation error:', error);
      throw new Error('Failed to generate DOCX');
    }
  }
};

module.exports = aiService;

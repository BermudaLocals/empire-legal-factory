const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const templates = [
  {
    name: 'Non-Disclosure Agreement (NDA)',
    category: 'confidentiality',
    description: 'Mutual or one-way NDA to protect confidential information shared between parties.',
    variables: ['party_a_name', 'party_b_name', 'effective_date', 'term_years', 'jurisdiction', 'governing_law', 'confidential_info_description', 'permitted_use', 'return_obligation'],
    base_content: `NON-DISCLOSURE AGREEMENT\n\nThis Non-Disclosure Agreement ("Agreement") is entered into as of {{effective_date}} by and between:\n\n{{party_a_name}} ("Disclosing Party")\nand\n{{party_b_name}} ("Receiving Party")\n\nCollectively referred to as the "Parties."\n\n1. DEFINITION OF CONFIDENTIAL INFORMATION\nConfidential Information means all non-public information disclosed by the Disclosing Party to the Receiving Party, including but not limited to: {{confidential_info_description}}\n\n2. OBLIGATIONS OF RECEIVING PARTY\nThe Receiving Party agrees to:\na) Hold all Confidential Information in strict confidence\nb) Not disclose Confidential Information to any third party without prior written consent\nc) Use Confidential Information only for {{permitted_use}}\nd) Limit access to personnel with a need to know\n\n3. TERM\nThis Agreement shall remain in effect for {{term_years}} years from the Effective Date.\n\n4. RETURN OF MATERIALS\nUpon termination or request, {{return_obligation}}\n\n5. REMEDIES\nBreach of this Agreement may cause irreparable harm. The Disclosing Party shall be entitled to seek injunctive relief in addition to any other remedies available at law or equity.\n\n6. GOVERNING LAW\nThis Agreement shall be governed by the laws of {{governing_law}}, {{jurisdiction}}.\n\n7. ENTIRE AGREEMENT\nThis Agreement constitutes the entire understanding between the Parties regarding confidentiality.\n\nIN WITNESS WHEREOF, the Parties have executed this Agreement as of the date first written above.\n\n\n_________________________                    _________________________\n{{party_a_name}}                                     {{party_b_name}}\nDate: _________________                        Date: _________________` ,
    jurisdiction: 'US',
    price: 0
  },
  {
    name: 'Employment Contract',
    category: 'employment',
    description: 'Standard employment agreement covering compensation, duties, benefits, and termination provisions.',
    variables: ['employer_name', 'employee_name', 'position_title', 'start_date', 'salary_amount', 'pay_frequency', 'work_location', 'probation_period', 'notice_period', 'benefits', 'jurisdiction', 'governing_law'],
    base_content: `EMPLOYMENT CONTRACT\n\nThis Employment Contract ("Contract") is entered into as of {{start_date}} between:\n\n{{employer_name}} ("Employer")\nand\n{{employee_name}} ("Employee")\n\n1. POSITION AND DUTIES\nThe Employer employs the Employee as {{position_title}}. The Employee shall perform duties as reasonably assigned and shall devote full business time and effort to the Employer.\n\n2. COMPENSATION\nThe Employee shall receive: {{salary_amount}} payable {{pay_frequency}}.\n\n3. WORK LOCATION\nPrimary work location: {{work_location}}\n\n4. PROBATIONARY PERIOD\nThe first {{probation_period}} shall be a probationary period during which either party may terminate with {{notice_period}} notice.\n\n5. BENEFITS\nThe Employee shall be entitled to: {{benefits}}\n\n6. CONFIDENTIALITY\nEmployee agrees to maintain confidentiality of all proprietary information during and after employment.\n\n7. TERMINATION\nAfter the probationary period, either party may terminate with {{notice_period}} written notice.\n\n8. GOVERNING LAW\nThis Contract is governed by the laws of {{governing_law}}, {{jurisdiction}}.\n\n_________________________                    _________________________\n{{employer_name}}                              {{employee_name}}\nDate: _________________                        Date: _________________`,
    jurisdiction: 'US',
    price: 0
  },
  {
    name: 'Terms of Service',
    category: 'corporate',
    description: 'Website/application terms of service covering user obligations, liability limitations, and dispute resolution.',
    variables: ['company_name', 'website_url', 'effective_date', 'service_description', 'payment_terms', 'cancellation_policy', 'liability_cap', 'dispute_resolution', 'jurisdiction'],
    base_content: `TERMS OF SERVICE\n\nLast Updated: {{effective_date}}\n\nThese Terms of Service ("Terms") govern your use of {{website_url}} operated by {{company_name}}.\n\n1. ACCEPTANCE OF TERMS\nBy accessing or using our Service, you agree to be bound by these Terms.\n\n2. DESCRIPTION OF SERVICE\n{{service_description}}\n\n3. USER OBLIGATIONS\nYou agree to:\na) Provide accurate registration information\nb) Maintain the security of your account\nc) Comply with all applicable laws\nd) Not misuse or abuse the Service\n\n4. PAYMENT TERMS\n{{payment_terms}}\n\n5. CANCELLATION POLICY\n{{cancellation_policy}}\n\n6. LIMITATION OF LIABILITY\nTo the maximum extent permitted by law, {{company_name}} shall not be liable for any indirect, incidental, or consequential damages. Total liability shall not exceed {{liability_cap}}.\n\n7. INTELLECTUAL PROPERTY\nAll content, features, and functionality are owned by {{company_name}} and protected by intellectual property laws.\n\n8. DISPUTE RESOLUTION\n{{dispute_resolution}}\n\n9. GOVERNING LAW\nThese Terms are governed by the laws of {{jurisdiction}}.\n\n10. CONTACT\nFor questions regarding these Terms, contact us at legal@{{company_name}}.com.`,
    jurisdiction: 'US',
    price: 0
  },
  {
    name: 'Privacy Policy (GDPR/CCPA Compliant)',
    category: 'compliance',
    description: 'Comprehensive privacy policy compliant with GDPR, CCPA, and other major privacy regulations.',
    variables: ['company_name', 'website_url', 'effective_date', 'data_collected', 'data_purpose', 'third_parties', 'retention_period', 'dpo_contact', 'jurisdiction'],
    base_content: `PRIVACY POLICY\n\nEffective Date: {{effective_date}}\n\n{{company_name}} ("we", "us", "our") operates {{website_url}}. This Privacy Policy explains how we collect, use, disclose, and safeguard your information.\n\n1. INFORMATION WE COLLECT\nWe collect the following personal data: {{data_collected}}\n\n2. PURPOSE OF DATA COLLECTION\nWe use your data for: {{data_purpose}}\n\n3. LEGAL BASIS (GDPR)\nWe process your data based on: consent, contract performance, legal obligations, or legitimate interests.\n\n4. DATA SHARING\nWe may share your data with: {{third_parties}}\n\n5. DATA RETENTION\nWe retain your data for: {{retention_period}}\n\n6. YOUR RIGHTS (GDPR/CCPA)\nYou have the right to:\n- Access your personal data\n- Rectify inaccurate data\n- Request deletion ("Right to be Forgotten")\n- Data portability\n- Object to processing\n- Withdraw consent\n- Non-discrimination for exercising rights\n\n7. COOKIES\nWe use cookies for functionality, analytics, and marketing. You can manage preferences through your browser settings.\n\n8. DATA SECURITY\nWe implement industry-standard security measures including encryption (AES-256), access controls, and regular security audits.\n\n9. INTERNATIONAL TRANSFERS\nData may be transferred to jurisdictions with adequate protection or under Standard Contractual Clauses.\n\n10. DATA PROTECTION OFFICER\nContact our DPO at: {{dpo_contact}}\n\n11. CHANGES TO POLICY\nWe will notify you of material changes via email or website notice.\n\n12. CONTACT US\nFor privacy inquiries: privacy@{{company_name}}.com\nRegulatory Authority: {{jurisdiction}} Data Protection Authority`,
    jurisdiction: 'EU',
    price: 0
  },
  {
    name: 'Freelance/Consulting Agreement',
    category: 'employment',
    description: 'Independent contractor agreement covering scope, deliverables, IP ownership, and payment terms.',
    variables: ['client_name', 'contractor_name', 'services_description', 'deliverables', 'start_date', 'end_date', 'payment_amount', 'payment_schedule', 'ip_ownership', 'jurisdiction'],
    base_content: `FREELANCE/CONSULTING AGREEMENT\n\nThis Consulting Agreement ("Agreement") is entered into as of {{start_date}} between:\n\n{{client_name}} ("Client")\nand\n{{contractor_name}} ("Contractor")\n\n1. SERVICES\nThe Contractor shall provide: {{services_description}}\n\n2. DELIVERABLES\nThe Contractor shall deliver: {{deliverables}}\n\n3. TERM\nThis Agreement shall commence on {{start_date}} and continue until {{end_date}}, unless terminated earlier.\n\n4. COMPENSATION\nThe Client shall pay the Contractor: {{payment_amount}} according to {{payment_schedule}}.\n\n5. INDEPENDENT CONTRACTOR STATUS\nThe Contractor is an independent contractor, not an employee. The Contractor is responsible for taxes, insurance, and benefits.\n\n6. INTELLECTUAL PROPERTY\n{{ip_ownership}}\n\n7. CONFIDENTIALITY\nBoth parties agree to maintain confidentiality of proprietary information.\n\n8. TERMINATION\nEither party may terminate with 14 days written notice. Contractor shall be paid for work completed.\n\n9. LIMITATION OF LIABILITY\nContractor's total liability shall not exceed the total fees paid under this Agreement.\n\n10. GOVERNING LAW\nThis Agreement is governed by the laws of {{jurisdiction}}.\n\n_________________________                    _________________________\n{{client_name}}                                 {{contractor_name}}\nDate: _________________                        Date: _________________`,
    jurisdiction: 'US',
    price: 0
  },
  {
    name: 'Partnership Agreement',
    category: 'corporate',
    description: 'General partnership agreement covering contributions, profit sharing, management, and dissolution.',
    variables: ['partner_a_name', 'partner_b_name', 'business_name', 'business_purpose', 'initial_contribution_a', 'initial_contribution_b', 'profit_share_a', 'profit_share_b', 'management_roles', 'dissolution_terms', 'jurisdiction'],
    base_content: `PARTNERSHIP AGREEMENT\n\nThis Partnership Agreement ("Agreement") is entered into on [DATE] between:\n\n{{partner_a_name}}\nand\n{{partner_b_name}}\n\n1. FORMATION\nThe Partners hereby form a general partnership under the name {{business_name}}.\n\n2. PURPOSE\n{{business_purpose}}\n\n3. CAPITAL CONTRIBUTIONS\n{{partner_a_name}}: {{initial_contribution_a}}\n{{partner_b_name}}: {{initial_contribution_b}}\n\n4. PROFIT AND LOSS DISTRIBUTION\nProfits and losses shall be distributed:\n{{partner_a_name}}: {{profit_share_a}}\n{{partner_b_name}}: {{profit_share_b}}\n\n5. MANAGEMENT AND AUTHORITY\n{{management_roles}}\n\n6. DECISIONS\nMajor decisions require unanimous consent. Day-to-day decisions may be made individually within scope of authority.\n\n7. ACCOUNTING\nThe Partnership shall maintain accurate books and records. Each Partner shall have access to financial information.\n\n8. DISSOLUTION\n{{dissolution_terms}}\n\n9. DISPUTE RESOLUTION\nDisputes shall first be attempted through mediation before litigation.\n\n10. GOVERNING LAW\nThis Agreement is governed by the laws of {{jurisdiction}}.\n\n_________________________                    _________________________\n{{partner_a_name}}                              {{partner_b_name}}\nDate: _________________                        Date: _________________`,
    jurisdiction: 'US',
    price: 0
  },
  {
    name: 'LLC Operating Agreement',
    category: 'corporate',
    description: 'Limited Liability Company operating agreement covering membership, management, distributions, and transfers.',
    variables: ['llc_name', 'member_names', 'registered_agent', 'business_purpose', 'initial_contribution', 'membership_interests', 'manager_name', 'distribution_policy', 'transfer_restrictions', 'jurisdiction'],
    base_content: `OPERATING AGREEMENT\nOF\n{{llc_name}}\nA Limited Liability Company\n\nThis Operating Agreement ("Agreement") is entered into as of [DATE].\n\n1. FORMATION\n{{llc_name}} ("Company") was formed under the laws of {{jurisdiction}}.\n\n2. REGISTERED AGENT\n{{registered_agent}}\n\n3. PURPOSE\n{{business_purpose}}\n\n4. MEMBERS\n{{member_names}}\n\n5. CAPITAL CONTRIBUTIONS\nInitial contribution: {{initial_contribution}}\n\n6. MEMBERSHIP INTERESTS\n{{membership_interests}}\n\n7. MANAGEMENT\nThe Company shall be managed by: {{manager_name}}\n\n8. DISTRIBUTIONS\n{{distribution_policy}}\n\n9. TRANSFER OF INTERESTS\n{{transfer_restrictions}}\n\n10. BOOKS AND RECORDS\nThe Company shall maintain complete books and records at the principal place of business.\n\n11. DISSOLUTION\nThe Company may be dissolved upon unanimous vote of Members or as otherwise required by law.\n\n12. INDEMNIFICATION\nThe Company shall indemnify Members and Managers acting in good faith.\n\n13. GOVERNING LAW\nThis Agreement is governed by the laws of {{jurisdiction}}.\n\n_________________________\nAll Members\nDate: _________________`,
    jurisdiction: 'US',
    price: 0
  },
  {
    name: 'Invoice Template with Payment Terms',
    category: 'financial',
    description: 'Professional invoice template with payment terms, late fees, and collection provisions.',
    variables: ['company_name', 'company_address', 'client_name', 'client_address', 'invoice_number', 'invoice_date', 'due_date', 'line_items', 'subtotal', 'tax_rate', 'total_amount', 'payment_methods', 'late_fee_rate'],
    base_content: `INVOICE\n\n{{company_name}}\n{{company_address}}\n\nBILL TO:\n{{client_name}}\n{{client_address}}\n\nInvoice Number: {{invoice_number}}\nInvoice Date: {{invoice_date}}\nDue Date: {{due_date}}\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\nDESCRIPTION                                          AMOUNT\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n{{line_items}}\n\n                              Subtotal: ${{subtotal}}\n                              Tax ({{tax_rate}}%): $[TAX_AMOUNT]\n                              ═══════════════════════════════\n                              TOTAL DUE: ${{total_amount}}\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\nPAYMENT TERMS:\nPayment is due within 30 days of invoice date.\nAccepted payment methods: {{payment_methods}}\n\nLATE PAYMENT:\nLate payments will incur a fee of {{late_fee_rate}}% per month.\nAccounts over 60 days past due may be referred to collections.\n\nThank you for your business!\n\nQuestions? Contact: billing@{{company_name}}.com`,
    jurisdiction: 'US',
    price: 0
  },
  {
    name: 'Cease and Desist Letter',
    category: 'litigation',
    description: 'Formal demand to stop infringing, harassing, or unlawful activity with legal consequences outlined.',
    variables: ['sender_name', 'sender_address', 'recipient_name', 'recipient_address', 'violation_description', 'specific_actions', 'deadline_days', 'legal_consequences', 'jurisdiction'],
    base_content: `CEASE AND DESIST LETTER\n\n[SENT VIA CERTIFIED MAIL - RETURN RECEIPT REQUESTED]\n\nDate: [DATE]\n\nTo:\n{{recipient_name}}\n{{recipient_address}}\n\nFrom:\n{{sender_name}}\n{{sender_address}}\n\nRe: Demand to Cease and Desist\n\nDear {{recipient_name}},\n\nThis letter serves as formal notice that your actions constitute {{violation_description}}.\n\nSPECIFIC VIOLATIONS:\n{{specific_actions}}\n\nDEMAND:\nWe hereby demand that you immediately:\n1. CEASE all infringing/unlawful activities described above\n2. DESIST from any future similar conduct\n3. Provide written confirmation of compliance within {{deadline_days}} days of receipt\n\nLEGAL CONSEQUENCES:\nFailure to comply may result in {{legal_consequences}}. We reserve all rights and remedies available under {{jurisdiction}} law, including but not limited to:\n- Injunctive relief\n- Monetary damages\n- Attorney's fees and costs\n- Criminal prosecution where applicable\n\nThis letter is written without prejudice to any rights or remedies, all of which are expressly reserved.\n\nGOVERNING LAW:\nThis matter shall be governed by the laws of {{jurisdiction}}.\n\nYou have {{deadline_days}} calendar days from receipt of this letter to comply.\n\nSincerely,\n\n\n_________________________\n{{sender_name}}\nDate: _________________`,
    jurisdiction: 'US',
    price: 0
  },
  {
    name: 'Demand Letter',
    category: 'litigation',
    description: 'Formal demand for payment or performance before initiating legal action.',
    variables: ['sender_name', 'sender_address', 'recipient_name', 'recipient_address', 'debt_amount', 'debt_description', 'original_date', 'payment_deadline', 'interest_rate', 'jurisdiction'],
    base_content: `DEMAND LETTER\n\n[SENT VIA CERTIFIED MAIL - RETURN RECEIPT REQUESTED]\n\nDate: [DATE]\n\nTo:\n{{recipient_name}}\n{{recipient_address}}\n\nFrom:\n{{sender_name}}\n{{sender_address}}\n\nRe: Demand for Payment\n\nDear {{recipient_name}},\n\nThis letter constitutes a formal demand for payment of the outstanding debt owed to {{sender_name}}.\n\nDEBT DETAILS:\nOriginal Amount: ${{debt_amount}}\nDescription: {{debt_description}}\nDate Incurred: {{original_date}}\nAccrued Interest: $[INTEREST_CALCULATED]\nTotal Due: $[TOTAL]\n\nDEMAND:\nYou are hereby demanded to pay the total amount of $[TOTAL] within {{payment_deadline}} days of receipt of this letter.\n\nPAYMENT TERMS:\n- Payment must be made in full by the deadline above\n- Interest accrues at {{interest_rate}}% per annum until paid\n- Accepted payment: [CHECK/MONEY ORDER/WIRE TRANSFER]\n\nCONSEQUENCES OF NON-PAYMENT:\nIf payment is not received by the deadline, I reserve the right to:\n1. File a civil lawsuit to recover the debt, interest, and court costs\n2. Report the delinquency to credit bureaus\n3. Seek recovery of attorney's fees as permitted by law\n4. Pursue all available legal remedies\n\nThis is a final demand before legal action.\n\nGOVERNING LAW:\nThis matter is governed by the laws of {{jurisdiction}}.\n\nSincerely,\n\n\n_________________________\n{{sender_name}}\nDate: _________________`,
    jurisdiction: 'US',
    price: 0
  },
  {
    name: 'Power of Attorney',
    category: 'personal',
    description: 'Legal document granting authority to act on behalf of another person for specified matters.',
    variables: ['principal_name', 'principal_address', 'agent_name', 'agent_address', 'powers_granted', 'effective_date', 'expiration_date', 'compensation', 'jurisdiction'],
    base_content: `POWER OF ATTORNEY\n\nKNOW ALL PERSONS BY THESE PRESENTS:\n\nI, {{principal_name}}, residing at {{principal_address}} ("Principal"), hereby appoint {{agent_name}}, residing at {{agent_address}} ("Agent"), as my attorney-in-fact to act in my name, place, and stead.\n\nEFFECTIVE DATE: {{effective_date}}\nEXPIRATION DATE: {{expiration_date}}\n\nPOWERS GRANTED:\nThe Agent is authorized to: {{powers_granted}}\n\nCOMPENSATION:\n{{compensation}}\n\nDUTIES OF AGENT:\nThe Agent shall:\n1. Act in the best interests of the Principal\n2. Keep accurate records of all transactions\n3. Avoid conflicts of interest\n4. Not commingle funds\n\nLIABILITY:\nThe Agent shall not be liable for losses except in cases of willful misconduct or gross negligence.\n\nREVOCATION:\nThis Power of Attorney may be revoked by the Principal at any time by written notice to the Agent.\n\nTHIRD PARTY RELIANCE:\nThird parties may rely upon this Power of Attorney without investigation into its validity.\n\nGOVERNING LAW:\nThis Power of Attorney is governed by the laws of {{jurisdiction}}.\n\nPRINCIPAL:\n\n_________________________\n{{principal_name}}\nDate: _________________\n\nWITNESS:\n\n_________________________\nWitness Name: _________________\nDate: _________________`,
    jurisdiction: 'US',
    price: 0
  },
  {
    name: 'Last Will and Testament (Basic)',
    category: 'personal',
    description: 'Basic will template for distribution of assets, appointment of executor, and guardianship provisions.',
    variables: ['testator_name', 'testator_address', 'executor_name', 'executor_address', 'beneficiaries', 'specific_bequests', 'residuary_distribution', 'guardian_name', 'guardian_address', 'jurisdiction'],
    base_content: `LAST WILL AND TESTAMENT\nOF\n{{testator_name}}\n\nI, {{testator_name}}, residing at {{testator_address}}, being of sound mind and legal age, do hereby declare this to be my Last Will and Testament.\n\nARTICLE I - REVOCATION\nI hereby revoke all prior wills and codicils.\n\nARTICLE II - EXECUTOR\nI appoint {{executor_name}}, residing at {{executor_address}}, as Executor of this Will. If unable to serve, I appoint [ALTERNATE EXECUTOR].\n\nARTICLE III - PAYMENT OF DEBTS\nI direct my Executor to pay all legally enforceable debts, funeral expenses, and costs of administration.\n\nARTICLE IV - SPECIFIC BEQUESTS\n{{specific_bequests}}\n\nARTICLE V - RESIDUARY ESTATE\nI give all remaining property (residuary estate) as follows: {{residuary_distribution}}\n\nARTICLE VI - GUARDIAN\nIf I have minor children at my death, I appoint {{guardian_name}}, residing at {{guardian_address}}, as guardian.\n\nARTICLE VII - BENEFICIARIES\n{{beneficiaries}}\n\nARTICLE VIII - NO CONTEST CLAUSE\nAny beneficiary who contests this Will shall forfeit their share.\n\nARTICLE IX - GOVERNING LAW\nThis Will is governed by the laws of {{jurisdiction}}.\n\nIN WITNESS WHEREOF, I have signed this Will on _________________ [DATE].\n\n\n_________________________\n{{testator_name}} (Testator)\n\nSIGNED, PUBLISHED, AND DECLARED by {{testator_name}} as their Last Will, in our presence, who at their request and in their presence, and in the presence of each other, have subscribed our names as witnesses.\n\nWitness 1: _________________________\nAddress: _________________\n\nWitness 2: _________________________\nAddress: _________________`,
    jurisdiction: 'US',
    price: 0
  }
];

async function seedTemplates() {
  const client = await pool.connect();
  try {
    console.log('🌱 Seeding legal document templates...');
    
    // Clear existing templates
    await client.query('DELETE FROM templates');
    
    for (const tmpl of templates) {
      await client.query(
        `INSERT INTO templates (name, category, description, base_content, variables, jurisdiction, price)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [tmpl.name, tmpl.category, tmpl.description, tmpl.base_content, JSON.stringify(tmpl.variables), tmpl.jurisdiction, tmpl.price]
      );
      console.log(`  ✅ ${tmpl.name}`);
    }
    
    console.log(`\n✅ Seeded ${templates.length} templates successfully!`);
  } catch (err) {
    console.error('❌ Template seeding failed:', err.message);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seedTemplates().catch(console.error);

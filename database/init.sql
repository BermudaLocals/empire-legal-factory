-- AGI Legal Factory Database Initialization
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  company VARCHAR(255),
  stripe_customer_id VARCHAR(255),
  plan VARCHAR(50) DEFAULT 'free' CHECK (plan IN ('free', 'starter', 'pro', 'business')),
  documents_used INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Templates table
CREATE TABLE IF NOT EXISTS templates (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  description TEXT,
  base_content TEXT NOT NULL,
  variables JSONB DEFAULT '[]',
  jurisdiction VARCHAR(100) DEFAULT 'US',
  price DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Documents table
CREATE TABLE IF NOT EXISTS documents (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(100) NOT NULL,
  title VARCHAR(500) NOT NULL,
  content TEXT NOT NULL,
  jurisdiction VARCHAR(100) DEFAULT 'US',
  status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'generated', 'audited', 'finalized', 'downloaded')),
  word_count INTEGER DEFAULT 0,
  compliance_score INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  plan VARCHAR(50) NOT NULL CHECK (plan IN ('free', 'starter', 'pro', 'business')),
  stripe_subscription_id VARCHAR(255),
  status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'past_due', 'trialing')),
  current_period_end TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Audits table
CREATE TABLE IF NOT EXISTS audits (
  id SERIAL PRIMARY KEY,
  document_id INTEGER REFERENCES documents(id) ON DELETE CASCADE,
  compliance_score INTEGER NOT NULL,
  issues_found JSONB DEFAULT '[]',
  suggestions JSONB DEFAULT '[]',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_type ON documents(type);
CREATE INDEX IF NOT EXISTS idx_documents_status ON documents(status);
CREATE INDEX IF NOT EXISTS idx_templates_category ON templates(category);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_audits_document_id ON audits(document_id);

-- Seed default templates
INSERT INTO templates (name, category, description, base_content, variables, jurisdiction, price) VALUES
('Non-Disclosure Agreement (Mutual)', 'confidentiality', 'Standard mutual NDA for two parties exchanging confidential information', '## MUTUAL NON-DISCLOSURE AGREEMENT

This Mutual Non-Disclosure Agreement ("Agreement") is entered into as of {effective_date} by and between {party_a_name}, a {party_a_entity} organized under the laws of {party_a_jurisdiction} ("{party_a_short}"), and {party_b_name}, a {party_b_entity} organized under the laws of {party_b_jurisdiction} ("{party_b_short}").

### RECITALS

WHEREAS, the parties wish to explore a potential business relationship (the "Purpose") and may disclose to each other certain confidential and proprietary information; and

WHEREAS, the parties desire to establish terms and conditions governing the use and disclosure of such Confidential Information.

NOW, THEREFORE, in consideration of the mutual covenants and agreements herein contained, the parties agree as follows:

### 1. DEFINITION OF CONFIDENTIAL INFORMATION

"Confidential Information" means any information, whether written, oral, electronic, or visual, disclosed by one party (the "Disclosing Party") to the other party (the "Receiving Party") that relates to:
(a) trade secrets, inventions, ideas, processes, formulas, data, computer programs;
(b) customer lists, vendor information, pricing strategies;
(c) financial information, business plans, marketing strategies;
(d) any other information designated as confidential or that reasonably should be understood to be confidential.

### 2. OBLIGATIONS OF RECEIVING PARTY

The Receiving Party agrees to:
(a) Hold all Confidential Information in strict confidence;
(b) Not disclose Confidential Information to any third party without prior written consent;
(c) Use Confidential Information solely for the Purpose;
(d) Limit access to employees and agents with a need to know who are bound by similar obligations.

### 3. EXCLUSIONS

Confidential Information does not include information that:
(a) Is or becomes publicly available through no fault of the Receiving Party;
(b) Was known to the Receiving Party prior to disclosure;
(c) Is independently developed by the Receiving Party;
(d) Is required to be disclosed by law or court order.

### 4. TERM AND TERMINATION

This Agreement shall remain in effect for a period of {term_years} years from the Effective Date, unless terminated earlier by either party upon {termination_days} days written notice.

### 5. RETURN OF MATERIALS

Upon termination, the Receiving Party shall promptly return or destroy all Confidential Information and certify such destruction in writing.

### 6. REMEDIES

The parties acknowledge that any breach may cause irreparable harm, entitling the non-breaching party to seek injunctive relief in addition to any other remedies available at law or equity.

### 7. GOVERNING LAW

This Agreement shall be governed by the laws of {governing_law}, without regard to conflict of laws principles.

### 8. ENTIRE AGREEMENT

This Agreement constitutes the entire agreement between the parties with respect to the subject matter hereof and supersedes all prior negotiations, representations, or agreements relating thereto.

**IN WITNESS WHEREOF**, the parties have executed this Agreement as of the date first written above.


{party_a_name}
By: _________________________
Name: {party_a_signatory}
Title: {party_a_title}


{party_b_name}
By: _________________________
Name: {party_b_signatory}
Title: {party_b_title}', '["effective_date","party_a_name","party_a_entity","party_a_jurisdiction","party_a_short","party_b_name","party_b_entity","party_b_jurisdiction","party_b_short","term_years","termination_days","governing_law","party_a_signatory","party_a_title","party_b_signatory","party_b_title"]', 'US', 0);

INSERT INTO templates (name, category, description, base_content, variables, jurisdiction, price) VALUES
('Employment Agreement', 'employment', 'Comprehensive employment contract for full-time employees', '## EMPLOYMENT AGREEMENT

This Employment Agreement ("Agreement") is made and entered into as of {effective_date} by and between {employer_name}, a {employer_entity} with its principal place of business at {employer_address} ("Employer"), and {employee_name}, an individual residing at {employee_address} ("Employee").

### 1. EMPLOYMENT

Employer hereby employs Employee, and Employee hereby accepts employment with Employer, upon the terms and conditions set forth herein.

### 2. POSITION AND DUTIES

Employee shall serve as {position_title} and shall perform such duties as are customary for such position and as may be assigned by Employer from time to time. Employee shall report to {reporting_to}.

### 3. COMPENSATION

(a) **Base Salary**: Employee shall receive an annual base salary of {salary_amount}, payable in accordance with Employer''s standard payroll practices.
(b) **Bonus**: Employee shall be eligible for an annual bonus of up to {bonus_percentage}% of Base Salary, based on individual and company performance.
(c) **Benefits**: Employee shall be eligible for health insurance, dental insurance, {additional_benefits}.

### 4. EMPLOYMENT TERM

Employment shall commence on {start_date} and shall continue until terminated by either party in accordance with Section 8 of this Agreement.

### 5. CONFIDENTIALITY

Employee agrees to maintain the confidentiality of all proprietary information in accordance with the Confidentiality and Invention Assignment Agreement attached as Exhibit A.

### 6. NON-COMPETITION

During employment and for a period of {noncompete_months} months following termination, Employee shall not engage in any business that competes with Employer within {noncompete_radius} of Employer''s principal place of business.

### 7. WORK LOCATION

Employee shall work at {work_location}. {remote_policy}

### 8. TERMINATION

Either party may terminate this Agreement at any time with {notice_period_days} days written notice. Employer may terminate immediately for Cause, defined as: (a) material breach, (b) conviction of a felony, (c) willful misconduct.

### 9. GOVERNING LAW

This Agreement shall be governed by the laws of {governing_law}.


{employer_name}
By: _________________________
Name: {employer_signatory}
Title: {employer_title}


Employee
By: _________________________
Name: {employee_name}', '["effective_date","employer_name","employer_entity","employer_address","employee_name","employee_address","position_title","reporting_to","salary_amount","bonus_percentage","additional_benefits","start_date","noncompete_months","noncompete_radius","work_location","remote_policy","notice_period_days","governing_law","employer_signatory","employer_title"]', 'US', 0);

INSERT INTO templates (name, category, description, base_content, variables, jurisdiction, price) VALUES
('Terms of Service', 'compliance', 'Standard Terms of Service for SaaS/Web Applications', '## TERMS OF SERVICE

Last Updated: {effective_date}

Welcome to {company_name} ("we," "our," or "us"). These Terms of Service ("Terms") govern your access to and use of {company_name} website located at {website_url} and any related services (collectively, the "Service").

### 1. ACCEPTANCE OF TERMS

By accessing or using the Service, you agree to be bound by these Terms. If you do not agree to these Terms, you may not access or use the Service.

### 2. DESCRIPTION OF SERVICE

{service_description}

### 3. USER ACCOUNTS

(a) You must create an account to access certain features of the Service.
(b) You are responsible for maintaining the confidentiality of your account credentials.
(c) You agree to provide accurate and complete information during registration.
(d) You must notify us immediately of any unauthorized use of your account.

### 4. SUBSCRIPTION AND PAYMENT

(a) **Plans**: We offer the following subscription plans:
    - Starter: {starter_price}/month - {starter_features}
    - Pro: {pro_price}/month - {pro_features}
    - Business: {business_price}/month - {business_features}

(b) **Billing**: Subscriptions are billed {billing_cycle} in advance.
(c) **Refunds**: {refund_policy}

### 5. ACCEPTABLE USE

You agree not to:
(a) Use the Service for any illegal purpose;
(b) Attempt to gain unauthorized access to any part of the Service;
(c) Interfere with or disrupt the Service or servers;
(d) Transmit any malicious code or harmful content;
(e) Resell or redistribute the Service without authorization.

### 6. INTELLECTUAL PROPERTY

The Service and its original content, features, and functionality are owned by {company_name} and are protected by international copyright, trademark, patent, trade secret, and other intellectual property laws.

### 7. PRIVACY

Your privacy is important to us. Please review our Privacy Policy, which also governs your use of the Service.

### 8. DISCLAIMERS

THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED.

### 9. LIMITATION OF LIABILITY

TO THE MAXIMUM EXTENT PERMITTED BY LAW, {company_name} SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES.

### 10. INDEMNIFICATION

You agree to indemnify and hold {company_name} harmless from any claims arising from your use of the Service.

### 11. MODIFICATIONS

We reserve the right to modify these Terms at any time. Continued use of the Service after changes constitutes acceptance.

### 12. GOVERNING LAW

These Terms shall be governed by the laws of {governing_law}.

### 13. CONTACT

For questions about these Terms, contact us at {contact_email}.', '["effective_date","company_name","website_url","service_description","starter_price","starter_features","pro_price","pro_features","business_price","business_features","billing_cycle","refund_policy","governing_law","contact_email"]', 'US', 0);

INSERT INTO templates (name, category, description, base_content, variables, jurisdiction, price) VALUES
('Privacy Policy (GDPR Compliant)', 'compliance', 'Comprehensive privacy policy compliant with GDPR and CCPA', '## PRIVACY POLICY

Last Updated: {effective_date}

{company_name} ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our website at {website_url} and related services.

### 1. INFORMATION WE COLLECT

**Personal Information**:
- Name and contact information ({collect_contact})
- Account credentials ({collect_credentials})
- Payment information ({collect_payment})
- Communication preferences ({collect_preferences})

**Automatically Collected Information**:
- Device information and identifiers
- Usage data and analytics
- Cookies and similar technologies
- IP address and location data

### 2. HOW WE USE YOUR INFORMATION

We use your information to:
(a) Provide and maintain our services
(b) Process transactions and send related communications
(c) Send marketing communications (with your consent)
(d) Improve our services and develop new features
(e) Detect and prevent fraud
(f) Comply with legal obligations

### 3. LEGAL BASIS FOR PROCESSING (GDPR)

We process your data based on:
- **Consent**: Where you have given clear consent
- **Contract**: Where processing is necessary for a contract with you
- **Legitimate Interests**: Where necessary for our legitimate interests
- **Legal Obligation**: Where we need to comply with the law

### 4. DATA SHARING

We may share your information with:
- Service providers and business partners
- Legal and regulatory authorities
- Business transferees in mergers or acquisitions
- With your consent or at your direction

### 5. DATA RETENTION

We retain your personal data for as long as necessary to fulfill the purposes outlined in this policy, typically {retention_period}. We may retain certain data longer to comply with legal obligations.

### 6. YOUR RIGHTS

**Under GDPR (EU/EEA residents)**:
- Right to access your personal data
- Right to rectification of inaccurate data
- Right to erasure ("right to be forgotten")
- Right to restrict processing
- Right to data portability
- Right to object to processing
- Right to withdraw consent

**Under CCPA (California residents)**:
- Right to know what data we collect
- Right to delete personal information
- Right to opt-out of the sale of personal information
- Right to non-discrimination for exercising your rights

### 7. COOKIES

We use cookies and similar tracking technologies. For more information, please see our Cookie Policy.

### 8. DATA SECURITY

We implement appropriate technical and organizational measures to protect your personal data, including:
- Encryption of data in transit and at rest
- Regular security assessments
- Access controls and authentication
- {security_measures}

### 9. INTERNATIONAL TRANSFERS

Your information may be transferred to and processed in countries outside the EEA. We ensure appropriate safeguards through:
- Standard Contractual Clauses
- Adequacy decisions
- {transfer_safeguards}

### 10. DATA PROTECTION OFFICER

{dpo_info}

### 11. CHANGES TO THIS POLICY

We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new policy on this page and updating the "Last Updated" date.

### 12. CONTACT US

For privacy-related inquiries:
{company_name}
Email: {privacy_email}
Address: {company_address}

Supervisory Authority: {supervisory_authority}', '["effective_date","company_name","website_url","collect_contact","collect_credentials","collect_payment","collect_preferences","retention_period","security_measures","transfer_safeguards","dpo_info","privacy_email","company_address","supervisory_authority"]', 'EU', 0);

INSERT INTO templates (name, category, description, base_content, variables, jurisdiction, price) VALUES
('Freelance/Consulting Agreement', 'employment', 'Independent contractor agreement for freelance services', '## FREELANCE/CONSULTING AGREEMENT

This Freelance/Consulting Agreement ("Agreement") is entered into as of {effective_date} by and between {client_name}, a {client_entity} ("Client"), and {contractor_name}, {contractor_type} ("Contractor").

### 1. SERVICES

Contractor shall provide the following services to Client (the "Services"):
{service_description}

### 2. COMPENSATION

(a) **Fee Structure**: {fee_structure}
(b) **Payment Terms**: {payment_terms}
(c) **Invoicing**: Contractor shall submit invoices {invoicing_schedule}

### 3. TERM

This Agreement shall commence on {start_date} and continue until {end_date} or until terminated per Section 8.

### 4. INDEPENDENT CONTRACTOR STATUS

Contractor is an independent contractor and not an employee of Client. Contractor shall be responsible for all taxes, insurance, and benefits. This Agreement does not create a partnership, joint venture, or agency relationship.

### 5. INTELLECTUAL PROPERTY

(a) **Work Product**: All work product created under this Agreement shall be {ip_ownership}.
(b) **Pre-Existing IP**: Each party retains ownership of pre-existing intellectual property.
(c) **License**: {license_terms}

### 6. CONFIDENTIALITY

Contractor agrees to maintain confidentiality of all Client proprietary information during and after the term of this Agreement for a period of {confidentiality_years} years.

### 7. WARRANTIES AND REPRESENTATIONS

Contractor represents and warrants that:
(a) Contractor has the right to enter into this Agreement;
(b) Services will be performed in a professional and workmanlike manner;
(c) Services will not infringe any third-party rights.

### 8. TERMINATION

Either party may terminate this Agreement with {termination_days} days written notice. Upon termination, Client shall pay Contractor for all Services performed through the termination date.

### 9. LIABILITY

Contractor''s total liability under this Agreement shall not exceed {liability_cap}. Neither party shall be liable for indirect or consequential damages.

### 10. GOVERNING LAW

This Agreement shall be governed by the laws of {governing_law}.


Client
{client_name}
By: _________________________
Name: {client_signatory}
Title: {client_title}


Contractor
{contractor_name}
By: _________________________', '["effective_date","client_name","client_entity","contractor_name","contractor_type","service_description","fee_structure","payment_terms","invoicing_schedule","start_date","end_date","ip_ownership","license_terms","confidentiality_years","termination_days","liability_cap","governing_law","client_signatory","client_title"]', 'US', 0);

INSERT INTO templates (name, category, description, base_content, variables, jurisdiction, price) VALUES
('Partnership Agreement', 'corporate', 'General partnership agreement between two or more partners', '## PARTNERSHIP AGREEMENT

This Partnership Agreement ("Agreement") is entered into as of {effective_date} by and between the following partners:

1. {partner_a_name}, residing at {partner_a_address} ("Partner A")
2. {partner_b_name}, residing at {partner_b_address} ("Partner B")

(Together, the "Partners")

### 1. FORMATION

The Partners hereby form a general partnership ("Partnership") under the name {partnership_name}.

### 2. PURPOSE

The purpose of the Partnership is to {partnership_purpose}.

### 3. CAPITAL CONTRIBUTIONS

(a) Partner A shall contribute: {partner_a_contribution}
(b) Partner B shall contribute: {partner_b_contribution}

Additional capital contributions may be required by unanimous agreement.

### 4. PROFIT AND LOSS DISTRIBUTION

Profits and losses shall be distributed as follows:
- Partner A: {partner_a_percentage}%
- Partner B: {partner_b_percentage}%

### 5. MANAGEMENT

(a) All Partners shall participate in the management of the Partnership.
(b) Decisions requiring majority vote: {majority_decisions}
(c) Decisions requiring unanimous vote: {unanimous_decisions}

### 6. BANKING AND ACCOUNTS

The Partnership shall maintain a separate bank account at {bank_name}. All transactions above ${major_transaction_threshold} require {signatories_required} signatures.

### 7. PARTNER DUTIES

Each Partner shall:
(a) Devote {time_commitment} to Partnership business
(b) Act in good faith and in the best interests of the Partnership
(c) Not engage in competing business activities

### 8. DISSOLUTION

The Partnership may be dissolved by:
(a) Written agreement of all Partners
(b) Death, incapacity, or bankruptcy of a Partner
(c) Entry of a court order

Upon dissolution, assets shall be distributed in order: (1) creditors, (2) capital returns, (3) profit distributions.

### 9. DISPUTE RESOLUTION

Any disputes shall be resolved by {dispute_resolution}.

### 10. GOVERNING LAW

This Agreement shall be governed by the laws of {governing_law}.


Partner A
By: _________________________
Name: {partner_a_name}


Partner B
By: _________________________
Name: {partner_b_name}', '["effective_date","partner_a_name","partner_a_address","partner_b_name","partner_b_address","partnership_name","partnership_purpose","partner_a_contribution","partner_b_contribution","partner_a_percentage","partner_b_percentage","majority_decisions","unanimous_decisions","bank_name","major_transaction_threshold","signatories_required","time_commitment","dispute_resolution","governing_law"]', 'US', 0);

INSERT INTO templates (name, category, description, base_content, variables, jurisdiction, price) VALUES
('LLC Operating Agreement', 'corporate', 'Operating agreement for a Limited Liability Company', '## LLC OPERATING AGREEMENT

This Operating Agreement ("Agreement") of {llc_name} ("Company") is entered into as of {effective_date} by the undersigned Member(s).

### 1. FORMATION

The Company was formed as a Limited Liability Company under the laws of the State of {formation_state} by filing Articles of Organization with the Secretary of State on {filing_date}.

### 2. PURPOSE

The purpose of the Company is to engage in {business_purpose} and any other lawful business activity.

### 3. MEMBERS

The Member(s) of the Company are:
{member_list}

### 4. CAPITAL CONTRIBUTIONS

Initial capital contributions:
{capital_contributions}

### 5. MEMBERSHIP INTERESTS

{membership_interests}

### 6. DISTRIBUTIONS

(a) Distributions shall be made at the discretion of the Managing Member(s).
(b) Distributions shall be made in proportion to membership interests.
(c) Tax distributions shall be made quarterly to cover estimated tax obligations.

### 7. MANAGEMENT

{management_structure}

### 8. MEMBER MEETINGS

Meetings shall be held {meeting_frequency}. Notice of at least {notice_days} days shall be provided. A quorum shall consist of {quorum_percentage}% of membership interests.

### 9. TRANSFER OF INTERESTS

(a) Members may transfer their interests with the consent of {transfer_consent_requirement}.
(b) Right of first refusal applies to all transfers.
(c) Valuation shall be determined by {valuation_method}.

### 10. DISSOLUTION

The Company may be dissolved by {dissolution_trigger}. Upon dissolution, assets shall be distributed according to membership interests after payment of all debts.

### 11. RECORDS AND ACCOUNTING

The Company shall maintain proper books and records at {records_location}. Financial statements shall be prepared {financial_statement_frequency}.

### 12. INDEMNIFICATION

The Company shall indemnify Members and Managers for actions taken in good faith within their authority.

### 13. GOVERNING LAW

This Agreement shall be governed by the laws of {governing_law}.


Member(s):
{member_signatures}', '["effective_date","llc_name","formation_state","filing_date","business_purpose","member_list","capital_contributions","membership_interests","management_structure","meeting_frequency","notice_days","quorum_percentage","transfer_consent_requirement","valuation_method","dissolution_trigger","records_location","financial_statement_frequency","governing_law","member_signatures"]', 'US', 0);

INSERT INTO templates (name, category, description, base_content, variables, jurisdiction, price) VALUES
('Invoice with Payment Terms', 'financial', 'Professional invoice template with detailed payment terms', '## INVOICE

**Invoice Number**: {invoice_number}
**Date**: {invoice_date}
**Due Date**: {due_date}

---

### FROM:
{sender_name}
{sender_address}
{sender_email}
{sender_phone}
{sender_tax_id}

### BILL TO:
{client_name}
{client_address}
{client_email}
{client_contact}

---

### SERVICES/PRODUCTS

| Description | Quantity | Unit Price | Total |
|-------------|----------|------------|-------|
{line_items}

---

| | |
|-------------|----------|
| Subtotal | {subtotal} |
| Tax ({tax_rate}%) | {tax_amount} |
| **Total Due** | **{total_amount}** |

---

### PAYMENT TERMS

{payment_terms}

### PAYMENT METHODS

- **Bank Transfer**: {bank_details}
- **Credit Card**: Payment link will be sent upon request
- **PayPal**: {paypal_email}

### LATE PAYMENT

{late_payment_policy}

---

{additional_notes}

Thank you for your business!', '["invoice_number","invoice_date","due_date","sender_name","sender_address","sender_email","sender_phone","sender_tax_id","client_name","client_address","client_email","client_contact","line_items","subtotal","tax_rate","tax_amount","total_amount","payment_terms","bank_details","paypal_email","late_payment_policy","additional_notes"]', 'US', 0);

INSERT INTO templates (name, category, description, base_content, variables, jurisdiction, price) VALUES
('Cease and Desist Letter', 'litigation', 'Formal demand to stop infringing activity', '## CEASE AND DESIST LETTER

**SENT VIA**: {delivery_method}

{date}

{recipient_name}
{recipient_address}

**RE: Demand to Cease and Desist {violation_type}**

Dear {recipient_name},

This letter serves as formal notice that you are engaging in activities that violate our client''s {rights_type}.

### FACTUAL BACKGROUND

{factual_background}

### LEGAL BASIS

Your actions constitute {legal_basis}. Under {applicable_law}, {legal_explanation}.

The following specific violations have been identified:
{violations_list}

### DEMANDS

We hereby demand that you immediately:

1. **CEASE** all {cease_actions} immediately upon receipt of this letter.

2. **DESIST** from any future {desist_actions}.

3. **PROVIDE WRITTEN CONFIRMATION** within {response_deadline} days of receipt of this letter confirming that you have complied with these demands.

4. **{additional_demand_1}**

5. **{additional_demand_2}**

### RESERVATION OF RIGHTS

Failure to comply with these demands will force our client to consider all available legal remedies, including but not limited to:
- Filing a lawsuit seeking injunctive relief
- Recovery of actual damages and profits
- Recovery of statutory damages of {statutory_damages}
- Recovery of attorney''s fees and costs

This letter is written without prejudice to our client''s rights and remedies, all of which are expressly reserved.

### DEADLINE

Please respond by {response_date}. If we do not receive your written confirmation of compliance by this date, our client will take whatever legal action it deems necessary to protect its rights.

We trust this matter can be resolved without resorting to litigation.

Sincerely,

{attorney_name}
{attorney_firm}
{attorney_bar_number}
{attorney_contact}', '["date","recipient_name","recipient_address","violation_type","rights_type","factual_background","legal_basis","applicable_law","legal_explanation","violations_list","cease_actions","desist_actions","response_deadline","additional_demand_1","additional_demand_2","statutory_damages","response_date","attorney_name","attorney_firm","attorney_bar_number","attorney_contact","delivery_method"]', 'US', 0);

INSERT INTO templates (name, category, description, base_content, variables, jurisdiction, price) VALUES
('Demand Letter', 'litigation', 'Formal demand for payment or performance', '## DEMAND LETTER

{date}

{recipient_name}
{recipient_address}

**RE: Demand for Payment - Account #{account_number}**

Dear {recipient_name},

This letter constitutes a formal demand for payment of the outstanding amount described below.

### OUTSTANDING DEBT

You currently owe {sender_name} the following:

| Description | Amount |
|-------------|--------|
{debt_breakdown}

**Total Amount Due**: {total_amount}

### BACKGROUND

{debt_background}

### PAYMENT HISTORY

{payment_history}

### DEMAND FOR PAYMENT

Pursuant to {applicable_law}, we demand payment of {total_amount} within {payment_deadline} days of receipt of this letter.

**Payment Methods**:
- Check payable to: {payee_name}
- Wire transfer: {wire_details}
- Online payment: {payment_url}

### CONSEQUENCES OF NON-PAYMENT

If payment is not received by {payment_date}, we may:

1. Report this debt to credit bureaus
2. Initiate legal proceedings to recover the debt
3. Seek recovery of interest at {interest_rate}% per annum
4. Seek recovery of attorney''s fees and collection costs
5. {additional_consequences}

### DISPUTE RESOLUTION

If you dispute this debt or any portion thereof, you must notify us in writing within {dispute_deadline} days of receipt of this letter.

### CONTACT INFORMATION

Please direct all communications regarding this matter to:

{sender_name}
{sender_address}
{sender_phone}
{sender_email}

We hope to resolve this matter amicably and without the need for legal action.

Sincerely,

{sender_signatory}
{sender_title}', '["date","recipient_name","recipient_address","account_number","sender_name","total_amount","debt_breakdown","debt_background","payment_history","applicable_law","payment_deadline","payee_name","wire_details","payment_url","payment_date","interest_rate","additional_consequences","dispute_deadline","sender_address","sender_phone","sender_email","sender_signatory","sender_title"]', 'US', 0);

INSERT INTO templates (name, category, description, base_content, variables, jurisdiction, price) VALUES
('Power of Attorney', 'personal', 'General power of attorney granting authority to act on behalf of principal', '## GENERAL POWER OF ATTORNEY

I, {principal_name}, residing at {principal_address}, hereby appoint {attorney_in_fact_name}, residing at {attorney_in_fact_address}, as my Attorney-in-Fact ("Agent") to act on my behalf with respect to the following matters:

### GRANT OF AUTHORITY

I grant my Agent the following powers:

{powers_granted}

### EFFECTIVE DATE

This Power of Attorney shall become effective {effective_date_description}.

### DURATION

{duration}

### COMPENSATION

{compensation_terms}

### THIRD PARTY RELIANCE

Any third party who receives a copy of this Power of Attorney may rely upon it as if it were an original. Any third party may rely upon the representations of my Agent regarding matters relating to this Power of Attorney.

### REVOCATION

This Power of Attorney may be revoked by me at any time by providing written notice to my Agent. This Power of Attorney shall be automatically revoked upon {automatic_revocation_trigger}.

### AGENT ACCEPTANCE

I, {attorney_in_fact_name}, hereby accept the appointment as Attorney-in-Fact and agree to act in the best interests of {principal_name}.

### GOVERNING LAW

This Power of Attorney shall be governed by the laws of {governing_law}.


PRINCIPAL:

Signature: _________________________
Name: {principal_name}
Date: {execution_date}


AGENT:

Signature: _________________________
Name: {attorney_in_fact_name}
Date: {execution_date}


WITNESS(ES):

1. Signature: _________________________
   Name: {witness_1_name}
   Address: {witness_1_address}

2. Signature: _________________________
   Name: {witness_2_name}
   Address: {witness_2_address}


NOTARY ACKNOWLEDGMENT:

State of {notary_state}
County of {notary_county}

On {notary_date} before me, {notary_name}, a Notary Public, personally appeared {principal_name}, proved to me on the basis of satisfactory evidence to be the person whose name is signed above, and acknowledged to me that {he_she} signed the instrument voluntarily.

Signature: _________________________
Notary Public
My Commission Expires: {commission_expiration}', '["principal_name","principal_address","attorney_in_fact_name","attorney_in_fact_address","powers_granted","effective_date_description","duration","compensation_terms","automatic_revocation_trigger","governing_law","execution_date","witness_1_name","witness_1_address","witness_2_name","witness_2_address","notary_state","notary_county","notary_date","notary_name","he_she","commission_expiration"]', 'US', 0);

INSERT INTO templates (name, category, description, base_content, variables, jurisdiction, price) VALUES
('Last Will and Testament (Basic)', 'personal', 'Basic last will and testament for simple estate planning', '## LAST WILL AND TESTAMENT

**OF {testator_name}**

I, {testator_name}, a resident of {testator_address}, being of sound mind and disposing memory, do hereby make, publish, and declare this instrument to be my Last Will and Testament, hereby revoking all wills and codicils previously made by me.

### ARTICLE I: DECLARATION

I declare that I am {marital_status}. {spouse_declaration}

I have {number_of_children} children: {children_names}.

### ARTICLE II: PAYMENT OF DEBTS

I direct that all my legally enforceable debts, funeral expenses, and costs of administration of my estate be paid as soon as practicable after my death.

### ARTICLE III: BEQUESTS

{specific_bequests}

### ARTICLE IV: RESIDUARY ESTATE

I give, devise, and bequeath all the rest, residue, and remainder of my estate ("Residuary Estate") to {residuary_beneficiaries}.

### ARTICLE V: GUARDIAN FOR MINOR CHILDREN

If my children are minors at the time of my death, I appoint {guardian_name} as guardian of their persons and estates. If {guardian_name} is unable or unwilling to serve, I appoint {alternate_guardian_name}.

### ARTICLE VI: EXECUTOR

I appoint {executor_name} as Personal Representative (Executor) of my estate. If {executor_name} is unable or unwilling to serve, I appoint {alternate_executor_name}.

### ARTICLE VII: POWERS OF EXECUTOR

My Personal Representative shall have the following powers, in addition to those granted by law:
(a) To sell, lease, or mortgage any property of my estate;
(b) To invest and reinvest estate funds;
(c) To settle claims against my estate;
(d) To continue any business in which I have an interest.

### ARTICLE VIII: NO CONTEST CLAUSE

If any beneficiary under this Will shall contest or attack this Will or any of its provisions, any share or interest given to that beneficiary shall be revoked and shall be disposed of as if that beneficiary had predeceased me.

### ARTICLE IX: GOVERNING LAW

This Will shall be construed and regulated by the laws of {governing_law}.


**IN WITNESS WHEREOF**, I have signed this instrument on {execution_date}.


Testator:

Signature: _________________________
Name: {testator_name}


WITNESSES:

The foregoing instrument was signed by {testator_name} in our presence, and we, at {his_her} request and in {his_her} presence, and in the presence of each other, have signed as witnesses.

1. Signature: _________________________
   Printed Name: {witness_1_name}
   Address: {witness_1_address}

2. Signature: _________________________
   Printed Name: {witness_2_name}
   Address: {witness_2_address}', '["testator_name","testator_address","marital_status","spouse_declaration","number_of_children","children_names","specific_bequests","residuary_beneficiaries","guardian_name","alternate_guardian_name","executor_name","alternate_executor_name","governing_law","execution_date","his_her","witness_1_name","witness_1_address","witness_2_name","witness_2_address"]', 'US', 0);

-- Create index on templates for faster lookups
CREATE INDEX IF NOT EXISTS idx_templates_jurisdiction ON templates(jurisdiction);

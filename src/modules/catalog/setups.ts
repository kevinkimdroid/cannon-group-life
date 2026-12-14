// Setups menu: reference tables. Rate, tax and commission tables need a second person's approval
// before they take effect; the rest take effect when saved. Keys match the menu slugs.
import type { GlField, Option } from '@/services/grouplife/forms';
import type { Col, ModuleSpec } from '../types';
import { date, from, many, money, need, note, num, pct, pick, ref, rows, text, yes, CURRENCIES, FREQ } from '../fields';
import { reactive } from 'vue';
import { builtIn } from '@/services/grouplife/local';

// Choices that come from other set-ups (a treaty set-up picks a treaty...), filled when a page opens.
const choices = reactive<Record<string, Option[]>>({});
async function fill(key: string, label: string) {
    const r: any[] = ((await builtIn.get(`/modules/${key}`)) as any[]) || [];
    choices[key] = r.filter((x) => x.status === 'ACTIVE').map((x) => ({ title: String(x[label] ?? x.reference ?? x.id), value: x.id }));
}
const choice = (key: string) => () => choices[key] || [];

const code = (o: Partial<GlField> = {}) => need('code', 'Code', { cols: 4, maxLength: 20, ...o });
const name = (o: Partial<GlField> = {}) => need('name', 'Name', { cols: 8, ...o });
const desc = () => note('description', 'Description');
const effective = () => [date('effectiveFrom', 'Effective from', { required: true, cols: 6 }), date('effectiveTo', 'Effective to (optional)', { cols: 6 })];
const ageBand = () => [num('ageFrom', 'Age from', { required: true, cols: 3 }), num('ageTo', 'Age to', { required: true, cols: 3 })];
const BENEFITS = ['GLA', 'LAST_EXPENSE', 'CRITICAL_ILLNESS', 'PERMANENT_DISABILITY', 'TEMPORARY_DISABILITY', 'ACCIDENTAL_DEATH', 'FUNERAL', 'CREDIT_LIFE'];
const PRODUCT_CLASSES = ['GROUP_LIFE', 'CREDIT_LIFE', 'GROUP_PENSIONS', 'INDIVIDUAL_LIFE', 'ANNUITIES'];

type Opts = Partial<ModuleSpec>;
function setup(group: string, title: string, slug: string, summary: string, fields: GlField[], o: Opts = {}): ModuleSpec {
    // The key is the slug; a slug another menu also uses (Profit Share) gets a "setup-" key of its own.
    const key = SHARED.includes(slug) ? `setup-${slug}` : slug;
    return { key, title, area: 'Setups', group, to: `/configurations/setups/${slug}`, summary, kind: 'register', fields, ...o };
}
const rated = { approveNew: true };
const SHARED = ['profit-share'];

const G1 = 'Company Parameters';
const G2 = 'Medical Tests Definition';
const G3 = "Agents, Brokers & Reins Co's";
const G4 = 'Proposers, Clients & Insureds';
const G5 = 'U/W & Quotations Rates';
const G6 = 'U/W & Quotations Setups';
const G7 = 'Reinsurance Definition';
const G8 = 'Taxes Definition';

export const setupsCatalog: ModuleSpec[] = [
    // ---------- Company Parameters ----------
    setup(G1, 'Number Formats', 'number-formats', 'How references are numbered: prefix, length and the next number for each document type.', [
        pick('documentType', 'Document', ['SCHEME', 'MEMBER', 'ENDORSEMENT', 'BILL', 'RECEIPT', 'CLAIM', 'MEDICAL_CASE', 'QUOTATION'], { required: true, cols: 6 }),
        need('prefix', 'Prefix', { cols: 3 }),
        num('digits', 'Digits', { required: true, default: 6, min: 3, max: 12, cols: 3 }),
        num('nextNumber', 'Next number', { required: true, default: 1, min: 1, cols: 6 }),
        yes('resetYearly', 'Restart each year', { cols: 6 })
    ], { columns: [{ title: 'Document', key: 'documentType', format: 'title' }, { title: 'Prefix', key: 'prefix' }, { title: 'Digits', key: 'digits' }, { title: 'Next', key: 'nextNumber' }, { title: 'Example', key: 'example' }, { title: 'Status', key: 'status', format: 'status' }], compute: (v) => ({ example: `${v.prefix || ''}${String(v.nextNumber || 1).padStart(Number(v.digits || 6), '0')}` }) }),
    setup(G1, 'System Parameters', 'system-parameters', 'Named settings the system reads, such as grace days or the base currency.', [
        need('parameter', 'Parameter', { cols: 6, hint: 'e.g. GRACE_DAYS' }),
        need('value', 'Value', { cols: 6 }),
        pick('valueType', 'Type', ['TEXT', 'NUMBER', 'DATE', 'YES_NO'], { required: true, default: 'TEXT', cols: 6 }),
        desc()
    ]),
    setup(G1, 'Transaction Codes', 'transaction-codes', 'Codes for every kind of financial transaction and the ledger side they post to.', [
        code(), name(),
        pick('category', 'Category', ['PREMIUM', 'RECEIPT', 'CLAIM', 'COMMISSION', 'REINSURANCE', 'TAX', 'ADJUSTMENT'], { required: true, cols: 6 }),
        pick('side', 'Posts as', ['DEBIT', 'CREDIT'], { required: true, cols: 6 }),
        need('glAccount', 'GL account', { cols: 6 })
    ]),
    setup(G1, 'Narratives', 'narratives', 'Standard wording used on documents and transactions.', [code(), name({ label: 'Title' }), note('text', 'Narrative text', { required: true }), pick('usedOn', 'Used on', ['BILL', 'RECEIPT', 'CLAIM_LETTER', 'POLICY_DOCUMENT', 'STATEMENT'], { cols: 6 })]),
    setup(G1, 'Valuation Periods', 'valuation-periods', 'Accounting and valuation periods, and whether each is open for posting.', [
        need('name', 'Period', { cols: 6, hint: 'e.g. 2026-12' }),
        date('from', 'From', { required: true, cols: 3 }),
        date('to', 'To', { required: true, cols: 3 }),
        pick('state', 'State', ['OPEN', 'CLOSED'], { required: true, default: 'OPEN', cols: 6 })
    ]),
    setup(G1, 'Product Import Templates', 'product-import-templates', 'File layouts for bulk member or policy loads: which column holds which field.', [
        need('name', 'Template name'),
        pick('loads', 'Loads', ['MEMBERS', 'POLICIES', 'CLIENTS', 'RECEIPTS'], { required: true, cols: 6 }),
        pick('format', 'File format', ['CSV', 'XLSX'], { required: true, default: 'CSV', cols: 6 }),
        rows('columns', 'Columns', [need('column', 'File column'), need('field', 'System field'), yes('required', 'Required')], { minRows: 1 })
    ], { columns: [{ title: 'Template', key: 'name' }, { title: 'Loads', key: 'loads', format: 'title' }, { title: 'Format', key: 'format' }, { title: 'Columns', key: 'columnCount' }, { title: 'Status', key: 'status', format: 'status' }], compute: (v) => ({ columnCount: (v.columns || []).length }) }),
    setup(G1, 'Report Emailing', 'report-emailing', 'Reports sent by email on a schedule.', [
        pick('report', 'Report', ['SCHEME_REGISTER', 'CLAIMS_REGISTER', 'ARREARS', 'RECEIPTS', 'CESSIONS', 'LOSS_RATIO'], { required: true, cols: 6 }),
        pick('frequency', 'Frequency', ['DAILY', 'WEEKLY', 'MONTHLY'], { required: true, cols: 6 }),
        need('recipients', 'Recipients', { hint: 'Email addresses, comma separated' }),
        pick('format', 'Format', ['CSV', 'PDF'], { default: 'CSV', cols: 6 })
    ]),
    setup(G1, 'Alert Schedule', 'alert-schedule', 'Reminders the system raises, how long after the event and to whom.', [
        pick('event', 'Alert on', ['BILL_OVERDUE', 'MEDICAL_EVIDENCE_OVERDUE', 'SCHEME_RENEWAL_DUE', 'CLAIM_DOCUMENTS_OUTSTANDING', 'APPROVAL_WAITING'], { required: true, cols: 6 }),
        num('daysAfter', 'Days after (negative = before)', { min: -365, required: true, cols: 6 }),
        many('channels', 'Send by', ['EMAIL', 'SMS', 'IN_APP'], { required: true, cols: 6 }),
        pick('to', 'Send to', ['UNDERWRITER', 'CLAIMS_OFFICER', 'FINANCE', 'POLICYHOLDER', 'INTERMEDIARY'], { required: true, cols: 6 })
    ]),

    // ---------- Medical Tests Definition ----------
    setup(G2, 'Medical Tests', 'medical-tests', 'Each medical test that can be ordered, its cost and how long results stay valid.', [
        code(), name(),
        money('cost', 'Cost', { cols: 4 }),
        num('validDays', 'Results valid (days)', { default: 180, cols: 4 }),
        yes('fasting', 'Fasting needed', { cols: 4 })
    ]),
    setup(G2, 'Medical Tests Groups', 'medical-tests-groups', 'Bundles of tests ordered together (for example a full medical).', [
        code(), name(),
        { ...ref('testIds', 'Tests in the group', choice('medical-tests'), { required: true }), type: 'multiselect' }
    ], { prepare: () => fill('medical-tests', 'name') }),
    setup(G2, 'Medical Requirements', 'medical-requirements', 'Which tests are needed by age and sum assured.', [
        ...ageBand(),
        money('saFrom', 'Sum assured from', { required: true, cols: 3 }),
        money('saTo', 'Sum assured to', { required: true, cols: 3 }),
        { ...ref('testIds', 'Tests needed', choice('medical-tests'), { required: true }), type: 'multiselect' }
    ], { ...rated, prepare: () => fill('medical-tests', 'name'), columns: [{ title: 'Age from', key: 'ageFrom' }, { title: 'Age to', key: 'ageTo' }, { title: 'SA from', key: 'saFrom', format: 'money' }, { title: 'SA to', key: 'saTo', format: 'money' }, { title: 'Tests', key: 'testIds' }, { title: 'Status', key: 'status', format: 'status' }] }),
    setup(G2, 'Renewal Medical Rating', 'renewal-medical-rating', 'Loadings applied at renewal for medical conditions found.', [
        need('condition', 'Condition', { cols: 6 }),
        pick('severity', 'Severity', ['MILD', 'MODERATE', 'SEVERE'], { required: true, cols: 6 }),
        pct('loading', 'Loading %', { max: 500, required: true, cols: 6 }),
        yes('exclusion', 'Exclude the condition', { cols: 6 })
    ], rated),
    setup(G2, 'Product Provisions', 'product-provisions', 'Clauses and provisions that apply to a product.', [
        from('productId', 'Product', 'products', { required: true, cols: 6 }),
        need('title', 'Provision', { cols: 6 }),
        note('wording', 'Wording', { required: true })
    ], { lookups: ['products'] }),
    setup(G2, 'Medical UW Process Decisions', 'medical-uw-process-decisions', 'The decisions an underwriter can reach on a medical case.', [
        code(), name(),
        pick('effect', 'Effect on cover', ['STANDARD', 'LOADED', 'EXCLUSION', 'POSTPONED', 'DECLINED'], { required: true, cols: 6 }),
        yes('needsApproval', 'Needs a second approval', { cols: 6 })
    ]),

    // ---------- Agents, Brokers & Reins Co's ----------
    setup(G3, 'Agencies Definition', 'agencies-definition', 'Agents, brokers and reinsurers the company deals with.', [
        need('name', 'Name', { cols: 8 }),
        pick('type', 'Type', ['AGENT', 'BROKER', 'BANCASSURANCE', 'REINSURER'], { required: true, cols: 4 }),
        need('licenceNumber', 'Licence / IRA number', { cols: 6 }),
        text('taxPin', 'Tax PIN', { cols: 6 }),
        text('email', 'Email', { cols: 6 }),
        text('phone', 'Phone', { cols: 6 })
    ]),
    setup(G3, 'Commission Rates Definition', 'commission-rates-definition', 'Commission paid on premium, by product class and intermediary type.', [
        pick('productClass', 'Product class', PRODUCT_CLASSES, { required: true, cols: 6 }),
        pick('intermediaryType', 'Intermediary', ['AGENT', 'BROKER', 'BANCASSURANCE'], { required: true, cols: 6 }),
        pct('rate', 'Commission %', { required: true, cols: 6 }),
        ...effective()
    ], rated),
    setup(G3, 'Override Commission Rate', 'override-commission-rate', 'A different commission rate agreed for one scheme.', [
        from('schemeId', 'Scheme', 'schemes', { required: true }),
        need('intermediary', 'Intermediary', { cols: 6 }),
        pct('rate', 'Commission %', { required: true, cols: 6 }),
        ...effective(),
        note('reason', 'Reason', { required: true })
    ], { ...rated, lookups: ['schemes'] }),
    setup(G3, 'Budgets', 'budgets', 'Production budgets for each intermediary and period.', [
        need('intermediary', 'Intermediary', { cols: 6 }),
        need('period', 'Period', { cols: 6, hint: 'e.g. 2027' }),
        money('premiumTarget', 'Premium target', { required: true, cols: 6 }),
        num('livesTarget', 'Lives target', { cols: 6 })
    ]),
    setup(G3, 'Bonus/Incentive Rates', 'bonus-incentive-rates', 'Extra commission paid when a budget is beaten.', [
        pct('achievementFrom', 'Achievement from %', { max: 1000, required: true, cols: 4 }),
        pct('achievementTo', 'Achievement to %', { max: 1000, required: true, cols: 4 }),
        pct('bonusRate', 'Bonus % of premium', { required: true, cols: 4 }),
        ...effective()
    ], rated),

    // ---------- Proposers, Clients & Insureds ----------
    setup(G4, 'Clients Definition', 'clients-definition', 'Client types and the details each must provide.', [
        code(), name(),
        pick('clientKind', 'Kind', ['INDIVIDUAL', 'CORPORATE', 'SACCO', 'GOVERNMENT', 'NGO'], { required: true, cols: 6 }),
        many('documents', 'Documents needed', ['NATIONAL_ID', 'PASSPORT', 'KRA_PIN', 'CERTIFICATE_OF_INCORPORATION', 'CR12', 'BOARD_RESOLUTION'], { cols: 6 })
    ]),
    setup(G4, 'Emails Setup', 'emails-setup', 'Email templates sent to clients, with the event that sends them.', [
        pick('event', 'Sent when', ['SCHEME_ACTIVATED', 'BILL_ISSUED', 'RECEIPT_RECORDED', 'CLAIM_REGISTERED', 'CLAIM_APPROVED', 'RENEWAL_DUE', 'ARREARS'], { required: true, cols: 6 }),
        need('subject', 'Subject', { cols: 6 }),
        note('body', 'Body', { required: true, hint: 'Use {scheme}, {member}, {amount}, {date} for details' }),
        yes('enabled', 'Send', { default: true })
    ]),

    // ---------- U/W & Quotations Rates ----------
    setup(G5, 'Premium Masks', 'premium-masks', 'How a premium is built: base rate unit, rounding and minimum premium.', [
        code(), name(),
        pick('unit', 'Rate unit', ['PER_MILLE', 'PERCENT', 'FIXED_AMOUNT'], { required: true, cols: 4 }),
        pick('rounding', 'Rounding', ['NONE', 'NEAREST_1', 'NEAREST_10', 'UP_1', 'UP_10'], { default: 'NONE', cols: 4 }),
        money('minimumPremium', 'Minimum premium', { cols: 4 })
    ]),
    setup(G5, 'Premium Rates', 'premium-rates', 'Rates by benefit and age band (Group Life products also keep their own rate tables).', [
        pick('benefit', 'Benefit', BENEFITS, { required: true, cols: 6 }),
        pick('gender', 'Gender', ['ANY', 'MALE', 'FEMALE'], { default: 'ANY', cols: 6 }),
        ...ageBand(),
        num('rate', 'Rate', { required: true, cols: 3 }),
        pick('unit', 'Unit', ['PER_MILLE', 'PERCENT'], { required: true, default: 'PER_MILLE', cols: 3 }),
        ...effective()
    ], { ...rated, related: [{ title: 'Group Life product rate tables', to: '/grouplife/products' }] }),
    setup(G5, 'Free Cover Limit Factors', 'free-cover-limit-factors', 'Free cover limit by scheme size: cover above it needs medical evidence.', [
        num('livesFrom', 'Lives from', { required: true, cols: 4 }),
        num('livesTo', 'Lives to', { required: true, cols: 4 }),
        money('freeCoverLimit', 'Free cover limit', { required: true, cols: 4 }),
        ...effective()
    ], rated),
    setup(G5, 'Annuity Factors', 'annuity-factors', 'Annuity factors by age and gender, per 1 of annual income.', [
        num('age', 'Age', { required: true, cols: 3 }),
        pick('gender', 'Gender', ['MALE', 'FEMALE'], { required: true, cols: 3 }),
        num('guaranteeYears', 'Guarantee (years)', { default: 5, cols: 3 }),
        num('factor', 'Factor', { required: true, cols: 3 })
    ], rated),
    setup(G5, 'Annuity Rate By Types', 'annuity-rate-by-types', 'Annuity rates by annuity type.', [
        pick('annuityType', 'Type', ['LIFE', 'JOINT_LIFE', 'TERM_CERTAIN', 'ESCALATING'], { required: true, cols: 6 }),
        pct('rate', 'Rate %', { required: true, cols: 6 }),
        ...effective()
    ], rated),
    setup(G5, 'Interest Rates', 'interest-rates', 'Interest rates used for loans, late payment and valuations.', [
        pick('usedFor', 'Used for', ['POLICY_LOANS', 'LATE_PAYMENT', 'VALUATION', 'PENSION_CREDITING'], { required: true, cols: 6 }),
        pct('rate', 'Rate % a year', { required: true, cols: 6 }),
        ...effective()
    ], rated),
    setup(G5, 'Pension Costing Factors', 'pension-costing-factors', 'Factors used to cost pension benefits.', [
        need('factorName', 'Factor', { cols: 6 }),
        num('age', 'Age', { cols: 3 }),
        num('value', 'Value', { required: true, cols: 3 }),
        ...effective()
    ], rated),
    setup(G5, 'Premium Loadings', 'premium-loadings', 'Standard loadings added to premium (occupation, hazardous pursuits...).', [
        code(), name(),
        pick('basis', 'Basis', ['PERCENT_OF_PREMIUM', 'PER_MILLE_OF_SA'], { required: true, cols: 6 }),
        num('value', 'Value', { required: true, cols: 6 })
    ], rated),
    setup(G5, 'Discount Types', 'discount-types', 'Discounts that can be given on premium.', [
        code(), name(),
        pct('defaultRate', 'Default discount %', { cols: 6 }),
        pct('maximumRate', 'Most allowed %', { cols: 6 })
    ]),
    setup(G5, 'Loading Types', 'loading-types', 'Kinds of loading an underwriter can apply.', [code(), name(), pick('appliesTo', 'Applies to', ['MEDICAL', 'OCCUPATION', 'RESIDENCE', 'PURSUIT', 'EXPERIENCE'], { required: true, cols: 6 }), pct('maximumRate', 'Most allowed %', { max: 500, cols: 6 })]),
    setup(G5, 'Loan Types', 'loan-types', 'Kinds of policy loan and their limits.', [
        code(), name(),
        pct('maxPercentOfValue', 'Most % of surrender value', { required: true, cols: 4 }),
        pct('interestRate', 'Interest % a year', { required: true, cols: 4 }),
        num('maxTermMonths', 'Longest term (months)', { cols: 4 })
    ]),
    setup(G5, 'Claim Experience', 'claim-experience', 'Experience adjustments at renewal by loss ratio.', [
        pct('lossRatioFrom', 'Loss ratio from %', { max: 1000, required: true, cols: 4 }),
        pct('lossRatioTo', 'Loss ratio to %', { max: 1000, required: true, cols: 4 }),
        num('rateAdjustment', 'Rate change %', { min: -100, required: true, cols: 4 })
    ], rated),
    setup(G5, 'Short Term Rates', 'short-term-rates', 'Share of annual premium charged for cover shorter than a year.', [
        num('monthsFrom', 'Months from', { required: true, min: 0, max: 12, cols: 4 }),
        num('monthsTo', 'Months to', { required: true, min: 0, max: 12, cols: 4 }),
        pct('percentOfAnnual', '% of annual premium', { required: true, cols: 4 })
    ], rated),
    setup(G5, 'Profit Share', 'profit-share', 'Standard profit share terms offered to schemes.', [
        code(), name(),
        pct('expenseRate', 'Expense allowance %', { required: true, cols: 4 }),
        pct('sharePercent', 'Share of profit %', { required: true, cols: 4 }),
        num('minimumLives', 'Smallest scheme (lives)', { cols: 4 })
    ], { ...rated, related: [{ title: 'Accounts → Profit Share', to: '/accounts/profit-share' }] }),
    setup(G5, 'Investment Administration Charge', 'investment-administration-charge', 'Charges deducted from investment funds.', [
        pick('fundType', 'Fund', ['PENSION', 'DEPOSIT_ADMINISTRATION', 'UNIT_LINKED'], { required: true, cols: 6 }),
        pct('rate', 'Charge % a year', { required: true, cols: 6 }),
        money('fixedFee', 'Fixed fee a year', { cols: 6 }),
        ...effective()
    ], rated),
    setup(G5, 'Surrender Value Rate', 'surrender-value-rate', 'Share of premiums paid returned on surrender, by years in force.', [
        num('yearsFrom', 'Years in force from', { required: true, cols: 4 }),
        num('yearsTo', 'Years in force to', { required: true, cols: 4 }),
        pct('rate', 'Surrender value %', { required: true, cols: 4 })
    ], { ...rated, related: [{ title: 'Claims → Policy Surrender', to: '/claims/policy-surrender' }] }),
    setup(G5, 'Fixed Sum Assured Rates', 'fixed-sum-assured-rates', 'Flat premiums for fixed covers (for example a set funeral benefit).', [
        pick('benefit', 'Benefit', BENEFITS, { required: true, cols: 6 }),
        money('sumAssured', 'Sum assured', { required: true, cols: 6 }),
        money('annualPremium', 'Annual premium', { required: true, cols: 6 }),
        pick('covers', 'Covers', ['MEMBER', 'SPOUSE', 'CHILD', 'PARENT'], { default: 'MEMBER', cols: 6 })
    ], rated),

    // ---------- U/W & Quotations Setups ----------
    setup(G6, 'Group Life Occupations', 'group-life-occupations', 'Occupations and their risk class.', [code(), name({ label: 'Occupation' }), pick('riskClass', 'Risk class', ['CLASS_1', 'CLASS_2', 'CLASS_3', 'CLASS_4', 'DECLINE'], { required: true, cols: 6 }), pct('loading', 'Loading %', { max: 500, cols: 6 })]),
    setup(G6, 'Cover Types', 'cover-types', 'The covers that can be sold (Group Life products pick from these benefits).', [code(), name(), pick('benefitType', 'Benefit', BENEFITS, { required: true, cols: 6 }), yes('rider', 'Rider (not a main benefit)', { cols: 6 })], { related: [{ title: 'Group Life products', to: '/grouplife/products' }] }),
    setup(G6, 'Product Cover Types Definition', 'product-cover-types-definition', 'Which covers each product offers.', [
        from('productId', 'Product', 'products', { required: true, cols: 6 }),
        pick('benefitType', 'Cover', BENEFITS, { required: true, cols: 6 }),
        yes('mandatory', 'Must be taken', { cols: 6 }),
        money('maximumSumAssured', 'Largest sum assured', { cols: 6 })
    ], { lookups: ['products'] }),
    setup(G6, 'Cover Types Dependants', 'cover-types-dependants', 'Which dependants a cover can include, and their limits.', [
        pick('benefitType', 'Cover', BENEFITS, { required: true, cols: 6 }),
        from('dependantTypeId', 'Dependant', 'dependantTypes', { required: true, cols: 6 }),
        num('maximumNumber', 'Most allowed', { cols: 4 }),
        num('maximumAge', 'Oldest age', { cols: 4 }),
        pct('percentOfMember', '% of member’s cover', { cols: 4 })
    ], { lookups: ['dependantTypes'] }),
    setup(G6, 'Product & Classes Definition', 'product-classes-definition', 'Product classes and the products in each.', [code(), name(), pick('productClass', 'Class', PRODUCT_CLASSES, { required: true, cols: 6 }), pick('lineOfBusiness', 'Line of business', ['GROUP', 'INDIVIDUAL'], { required: true, cols: 6 })]),
    setup(G6, 'Relation Types', 'relation-types', 'Relationships a dependant or beneficiary can have to the member.', [code(), name({ label: 'Relationship' }), yes('canBeDependant', 'Can be covered as a dependant', { cols: 6 }), yes('canBeBeneficiary', 'Can be a beneficiary', { cols: 6, default: true })]),
    setup(G6, 'Required Policy Documents', 'required-policy-documents', 'Documents needed before a scheme or policy is issued.', [
        need('document', 'Document', { cols: 6 }),
        pick('stage', 'Needed at', ['QUOTATION', 'PROPOSAL', 'ACTIVATION', 'RENEWAL'], { required: true, cols: 6 }),
        pick('productClass', 'Product class', PRODUCT_CLASSES, { cols: 6 }),
        yes('mandatory', 'Mandatory', { cols: 6, default: true })
    ]),
    setup(G6, 'Education Classes', 'education-classes', 'Education levels used in underwriting and pricing.', [code(), name({ label: 'Level' }), num('order', 'Order', { cols: 6 })]),
    setup(G6, 'Group Subdivisions', 'group-subdivisions', 'Branches, departments or regions a scheme’s members are grouped by.', [from('schemeId', 'Scheme', 'schemes', { required: true }), code(), name({ label: 'Subdivision' })], { lookups: ['schemes'] }),
    setup(G6, 'Business Lines', 'business-lines', 'Lines of business for reporting.', [code(), name(), pick('reportingClass', 'Regulatory class', ['GROUP_LIFE', 'CREDIT_LIFE', 'PENSIONS', 'ORDINARY_LIFE', 'ANNUITIES'], { required: true, cols: 6 })]),
    setup(G6, 'Scheme Facilitators', 'scheme-facilitators', 'People at the employer who manage the scheme day to day.', [
        from('schemeId', 'Scheme', 'schemes', { required: true }),
        need('name', 'Name', { cols: 6 }),
        text('role', 'Role', { cols: 6 }),
        text('email', 'Email', { cols: 6 }),
        text('phone', 'Phone', { cols: 6 })
    ], { lookups: ['schemes'] }),
    setup(G6, 'Pension Category Levels', 'pension-category-levels', 'Member categories in pension schemes and their contribution rates.', [code(), name({ label: 'Category' }), pct('employerRate', 'Employer %', { cols: 6 }), pct('employeeRate', 'Employee %', { cols: 6 })]),
    setup(G6, 'Surrender Reasons', 'surrender-reasons', 'Reasons a policy may be surrendered.', [code(), name({ label: 'Reason' }), yes('chargeApplies', 'Surrender charge applies', { cols: 6, default: true })]),

    // ---------- Reinsurance Definition ----------
    setup(G7, 'Treaties', 'treaties', 'Reinsurance treaties in place.', [
        need('name', 'Treaty', { cols: 8 }),
        pick('treatyType', 'Type', ['SURPLUS', 'QUOTA_SHARE', 'EXCESS_OF_LOSS', 'CATASTROPHE'], { required: true, cols: 4 }),
        need('reinsurer', 'Lead reinsurer', { cols: 6 }),
        pick('currency', 'Currency', CURRENCIES, { default: 'KES', cols: 6 }),
        date('startDate', 'From', { required: true, cols: 6 }),
        date('endDate', 'To', { required: true, cols: 6 })
    ], { ...rated, columns: [{ title: 'Treaty', key: 'name' }, { title: 'Type', key: 'treatyType', format: 'title' }, { title: 'Reinsurer', key: 'reinsurer' }, { title: 'From', key: 'startDate', format: 'date' }, { title: 'To', key: 'endDate', format: 'date' }, { title: 'Status', key: 'status', format: 'status' }] }),
    setup(G7, 'Treaty Setups', 'treaty-setups', 'Retention and rates for a treaty. The reinsurance portfolio and reports use the active set-up.', [
        { ...ref('treatyId', 'Treaty', choice('treaties'), { required: true }) },
        money('retentionLimit', 'Retention per life', { required: true, cols: 6 }),
        money('treatyLimit', 'Treaty capacity per life', { cols: 6 }),
        num('riRatePerMille', 'RI rate per mille (empty = original rates)', { cols: 6 }),
        pct('commission', 'Reinsurance commission %', { cols: 6 })
    ], {
        ...rated,
        prepare: () => fill('treaties', 'name'),
        compute: async (v) => {
            const t: any[] = ((await builtIn.get('/modules/treaties')) as any[]) || [];
            const x = t.find((r) => r.id === v.treatyId);
            return { treatyName: x?.name, reinsurer: x?.reinsurer };
        },
        columns: [{ title: 'Treaty', key: 'treatyName' }, { title: 'Reinsurer', key: 'reinsurer' }, { title: 'Retention', key: 'retentionLimit', format: 'money' }, { title: 'Capacity', key: 'treatyLimit', format: 'money' }, { title: 'RI rate ‰', key: 'riRatePerMille' }, { title: 'Status', key: 'status', format: 'status' }],
        related: [{ title: 'Accounts → Reinsurance Portfolio', to: '/accounts/reinsurance-portfolio' }]
    }),
    setup(G7, 'RI Rates Table', 'ri-rates-table', 'Reinsurance rates by age for the main benefit.', [
        ...ageBand(),
        pick('gender', 'Gender', ['ANY', 'MALE', 'FEMALE'], { default: 'ANY', cols: 3 }),
        num('ratePerMille', 'Rate per mille', { required: true, cols: 3 }),
        ...effective()
    ], rated),
    setup(G7, 'RI Rider Rates Table', 'ri-rider-rates-table', 'Reinsurance rates for riders.', [pick('benefit', 'Rider', BENEFITS, { required: true, cols: 6 }), num('ratePerMille', 'Rate per mille', { required: true, cols: 6 }), ...effective()], rated),
    setup(G7, 'RI OS Balance Table', 'ri-os-balance-table', 'Outstanding balances with each reinsurer.', [
        need('reinsurer', 'Reinsurer', { cols: 6 }),
        date('asAt', 'As at', { required: true, cols: 6 }),
        money('premiumDue', 'Premium due to them', { cols: 6 }),
        money('claimsRecoverable', 'Claims recoverable', { cols: 6 })
    ], { columns: [{ title: 'Reinsurer', key: 'reinsurer' }, { title: 'As at', key: 'asAt', format: 'date' }, { title: 'Premium due', key: 'premiumDue', format: 'money' }, { title: 'Recoverable', key: 'claimsRecoverable', format: 'money' }, { title: 'Net', key: 'net', format: 'money' }, { title: 'Status', key: 'status', format: 'status' }], compute: (v) => ({ net: Math.round((Number(v.premiumDue || 0) - Number(v.claimsRecoverable || 0)) * 100) / 100 }) }),
    setup(G7, 'RI Portfolio Transaction Periods', 'ri-portfolio-transaction-periods', 'Periods over which reinsurance accounts are rendered.', [
        need('name', 'Period', { cols: 6 }),
        pick('frequency', 'Frequency', FREQ, { required: true, default: 'QUARTERLY', cols: 6 }),
        date('from', 'From', { required: true, cols: 6 }),
        date('to', 'To', { required: true, cols: 6 })
    ]),

    // ---------- Taxes Definition ----------
    setup(G8, 'Tax Types', 'tax-types', 'Taxes and levies the company collects or pays.', [code(), name(), pick('appliesTo', 'Charged on', ['PREMIUM', 'COMMISSION', 'CLAIM_PAYMENT', 'INVESTMENT_INCOME'], { required: true, cols: 6 }), need('glAccount', 'GL account', { cols: 6 })]),
    setup(G8, 'Tax Rate By Product Tax Type', 'tax-rate-by-product-tax-type', 'The rate of each tax for each product class. Policy Taxes uses the active rates.', [
        { ...ref('taxTypeId', 'Tax', choice('tax-types'), { required: true, cols: 6 }) },
        pick('productClass', 'Product class', PRODUCT_CLASSES, { required: true, cols: 6 }),
        pct('rate', 'Rate %', { required: true, cols: 6 }),
        ...effective().slice(0, 1)
    ], {
        ...rated,
        prepare: () => fill('tax-types', 'name'),
        compute: async (v) => {
            const t: any[] = ((await builtIn.get('/modules/tax-types')) as any[]) || [];
            return { taxType: t.find((r) => r.id === v.taxTypeId)?.name };
        },
        columns: [{ title: 'Tax', key: 'taxType' }, { title: 'Product class', key: 'productClass', format: 'title' }, { title: 'Rate %', key: 'rate' }, { title: 'From', key: 'effectiveFrom', format: 'date' }, { title: 'Status', key: 'status', format: 'status' }],
        related: [{ title: 'Accounts → Policy Taxes', to: '/accounts/policy-taxes' }]
    })
];

// Tables with no columns of their own show the code, name and status first.
for (const s of setupsCatalog) {
    if (s.columns || !s.fields?.some((f) => f.key === 'code')) continue;
    const rest = s.fields.filter((f) => !['code', 'name', 'description'].includes(f.key) && !['rows', 'textarea', 'multiselect'].includes(f.type || 'text')).slice(0, 3);
    s.columns = [
        { title: 'Code', key: 'code' },
        { title: s.fields.find((f) => f.key === 'name')?.label || 'Name', key: 'name' },
        ...rest.map((f): Col => ({ title: f.label, key: f.key, format: f.type === 'checkbox' ? 'yesno' : f.type === 'select' ? 'title' : f.type === 'date' ? 'date' : undefined })),
        { title: 'Status', key: 'status', format: 'status' }
    ];
}

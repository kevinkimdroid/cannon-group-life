// The process the front-end guide describes: the order a scheme comes to life, each record's
// status flow, and where each approval type points.

export type FlowStep = { status: string; label: string };
export type Flow = { steps: FlowStep[]; side?: Record<string, string> };

const s = (status: string, label?: string): FlowStep => ({ status, label: label || title(status) });

const KEEP: Record<string, string> = { GLA: 'GLA', PTD: 'PTD', TTD: 'TTD', TQ: 'TQ', SA: 'SA', FCL: 'FCL', ID: 'ID', MPESA: 'M-Pesa', SACCO: 'SACCO', CLAIM: 'Claim' };

export function title(code?: string | null): string {
    if (!code) return '';
    return code
        .split('_')
        .map((w) => KEEP[w] || w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
}

/** Status flows from the guide. `side` lists off-path statuses and the step they branch from. */
export const flows: Record<string, Flow> = {
    product: { steps: [s('DRAFT'), s('PENDING_ACTIVATION'), s('ACTIVE')] },
    dependantType: { steps: [s('DRAFT'), s('PENDING_ACTIVATION'), s('ACTIVE')] },
    rateTable: { steps: [s('DRAFT'), s('PENDING_APPROVAL'), s('APPROVED')] },
    scheme: { steps: [s('DRAFT'), s('PENDING_ACTIVATION'), s('ACTIVE'), s('LAPSED')] },
    endorsement: { steps: [s('DRAFT'), s('PENDING_APPROVAL'), s('APPLIED')], side: { REJECTED: 'PENDING_APPROVAL' } },
    member: { steps: [s('PENDING_JOIN'), s('ACTIVE'), s('EXITED')], side: { REJECTED: 'PENDING_JOIN' } },
    census: {
        steps: [s('UPLOADED'), s('VALIDATING'), s('VALIDATED'), s('PENDING_APPROVAL'), s('APPROVED'), s('APPLYING'), s('APPLIED')],
        side: { INVALID: 'VALIDATING', DISCARDED: 'VALIDATED', REJECTED: 'PENDING_APPROVAL', FAILED: 'APPLYING' }
    },
    medicalCase: { steps: [s('OPEN'), s('AWAITING_DECISION'), s('DECIDED')], side: { LAPSED: 'OPEN', WITHDRAWN: 'OPEN' } },
    requirement: { steps: [s('REQUIRED'), s('ORDERED'), s('RECEIVED')], side: { WAIVED: 'ORDERED' } },
    bill: { steps: [s('DRAFT'), s('ISSUED'), s('PART_PAID'), s('PAID')], side: { CANCELLED: 'DRAFT' } },
    receipt: { steps: [s('RECORDED'), s('REVERSAL_PENDING'), s('REVERSED')] },
    adjustment: { steps: [s('PENDING_APPROVAL'), s('APPROVED'), s('APPLIED')], side: { REJECTED: 'PENDING_APPROVAL' } },
    coinsurer: { steps: [s('DRAFT'), s('PENDING_ACTIVATION'), s('ACTIVE')] },
    settlement: { steps: [s('DRAFT'), s('PENDING_APPROVAL'), s('PAID')], side: { REJECTED: 'PENDING_APPROVAL', CANCELLED: 'DRAFT', CLOSED: 'DRAFT' } },
    leaderStatement: { steps: [s('UNPAID'), s('PART_PAID'), s('PAID')] },
    advice: { steps: [s('PENDING_APPROVAL'), s('APPROVED')], side: { REJECTED: 'PENDING_APPROVAL' } },
    claim: {
        steps: [s('REGISTERED'), s('ASSESSING'), s('ASSESSED'), s('PENDING_APPROVAL'), s('APPROVED')],
        side: { REPUDIATED: 'ASSESSED', WITHDRAWN: 'ASSESSING' }
    }
};

/** Areas in the order a scheme comes to life (the guide's order). */
export const processAreas = [
    {
        key: 'products',
        title: 'Product set-up',
        who: 'Underwriters',
        text: 'Build a product as a draft, give every cover a rate table, and have a second underwriter activate it.',
        links: [
            { title: 'Products', to: '/grouplife/products' },
            { title: 'Dependant types', to: '/grouplife/dependant-types' }
        ]
    },
    {
        key: 'schemes',
        title: 'Scheme set-up and activation',
        who: 'Policy administrators',
        text: 'Record the policyholder, create a draft scheme on an active product, add categories and benefits, then request activation.',
        links: [
            { title: 'Policyholders', to: '/grouplife/policyholders' },
            { title: 'Schemes', to: '/grouplife/schemes' }
        ]
    },
    {
        key: 'members',
        title: 'Members and endorsements',
        who: 'Policy administrators',
        text: 'Joins, exits and changes go into an endorsement; a second administrator approves it and the cover is written.',
        links: [
            { title: 'Schemes → Members tab', to: '/grouplife/schemes' },
            { title: 'Person lookup', to: '/grouplife/person-lookup' }
        ]
    },
    {
        key: 'census',
        title: 'Census import',
        who: 'Policy administrators',
        text: 'Upload a CSV of members; the server checks and loads it, and a second administrator approves the load.',
        links: [{ title: 'Schemes → Census tab', to: '/grouplife/schemes' }]
    },
    {
        key: 'underwriting',
        title: 'Underwriting',
        who: 'Underwriters',
        text: 'Cover above the free cover limit opens a medical case: consent, evidence, then a decision a second underwriter approves.',
        links: [
            { title: 'Underwriting set-up', to: '/grouplife/underwriting/setup' },
            { title: 'Overdue evidence', to: '/grouplife/underwriting/overdue' }
        ]
    },
    {
        key: 'billing',
        title: 'Billing',
        who: 'Billing officers',
        text: 'Nightly draft bills are reviewed and issued; receipts are applied oldest bill first; arrears may lead to a lapse.',
        links: [{ title: 'Arrears', to: '/grouplife/arrears' }]
    },
    {
        key: 'coinsurance',
        title: 'Coinsurance',
        who: 'Underwriters, billing officers',
        text: 'Share a scheme with other insurers, as leader or follower; settle premium and claim shares.',
        links: [{ title: 'Coinsurers', to: '/grouplife/coinsurers' }]
    },
    {
        key: 'claims',
        title: 'Claims',
        who: 'Claims assessors and approvers',
        text: 'Register, assess each item, name the payees and submit; an approver within their authority limit approves.',
        links: [
            { title: 'Claims queue', to: '/grouplife/claims' },
            { title: 'Claims set-up', to: '/grouplife/claims/setup' }
        ]
    }
];

/** Where an approval's subjectId points, by approval type. */
export function approvalTarget(type: string, subjectId: string): string | null {
    const map: Record<string, string> = {
        PRODUCT_ACTIVATION: `/grouplife/products/${subjectId}`,
        DEPENDANT_TYPE_ACTIVATION: '/grouplife/dependant-types',
        SCHEME_ACTIVATION: `/grouplife/schemes/${subjectId}`,
        SCHEME_LAPSE: `/grouplife/schemes/${subjectId}?tab=billing`,
        ENDORSEMENT: `/grouplife/endorsements/${subjectId}`,
        CENSUS_IMPORT: `/grouplife/census-imports/${subjectId}`,
        UNDERWRITING_DECISION: `/grouplife/medical-cases/${subjectId}`,
        CLAIM_APPROVAL: `/grouplife/claims/${subjectId}`,
        CLAIM_ESCALATION: `/grouplife/claims/${subjectId}`,
        RECEIPT_REVERSAL: `/grouplife/receipts/${subjectId}`,
        COINSURANCE_SETTLEMENT: `/grouplife/coinsurance-settlements/${subjectId}`,
        LEADER_CLAIM_ADVICE: `/grouplife/leader-claim-advices/${subjectId}`,
        COINSURER_ACTIVATION: '/grouplife/coinsurers',
        MEDICAL_REQUIREMENT_TYPE_ACTIVATION: '/grouplife/underwriting/setup',
        MEDICAL_REQUIREMENT_GRID: '/grouplife/underwriting/setup',
        CLAIM_REQUIREMENT_TYPE: '/grouplife/claims/setup',
        CLAIM_AUTHORITY_LIMIT: '/grouplife/claims/setup',
        RATE_TABLE: `/grouplife/products/${subjectId}`,
        CLAIM_VALIDITY: `/grouplife/products/${subjectId}`,
        CLAIM_TERMS: `/grouplife/products/${subjectId}`,
        RATE_OVERRIDE: `/grouplife/schemes/${subjectId}`,
        BILLING_ADJUSTMENT: `/grouplife/schemes/${subjectId}?tab=billing`,
        CREDIT_REFUND: `/grouplife/schemes/${subjectId}?tab=billing`,
        LEADER_DECISION: `/grouplife/members/${subjectId}`,
        LEADER_REMITTANCE_REVERSAL: `/grouplife/schemes/${subjectId}?tab=coinsurance`,
        FINANCE_REFERENCE: '/grouplife/policyholders'
    };
    return map[type] || null;
}

export const statusColor = (status?: string | null): string => {
    if (!status) return 'grey';
    if (/^(ACTIVE|APPROVED|APPLIED|PAID|DECIDED|RECEIVED|VALIDATED|FULL|STANDARD|ADMITTED|CLOSED)$/.test(status)) return 'success';
    if (/PENDING|AWAITING|VALIDATING|APPLYING|UPLOADED|ORDERED|ASSESSING|PART_PAID|LIMITED_TO_FCL|REVERSAL/.test(status)) return 'warning';
    if (/^(REJECTED|DECLINED|INVALID|FAILED|LAPSED|CANCELLED|REVERSED|REPUDIATED|EXITED|WITHDRAWN|DISCARDED|UNPAID)$/.test(status)) return 'error';
    if (/^(DRAFT|REGISTERED|OPEN|REQUIRED|ISSUED|RECORDED)$/.test(status)) return 'info';
    return 'grey';
};

export function fmtDate(value?: string | null): string {
    if (!value) return '';
    const d = new Date(value.length === 10 ? `${value}T00:00:00` : value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

/** Timestamps are UTC instants; show them in local time. */
export function fmtTime(value?: string | null): string {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function fmtMoney(value?: number | null, currency = ''): string {
    if (value === null || value === undefined || value === ('' as any)) return '';
    const n = Number(value).toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return currency ? `${currency} ${n}` : n;
}

export const today = () => new Date().toISOString().slice(0, 10);

/** Option lists used by several forms. */
export const opts = (...codes: string[]) => codes.map((c) => ({ title: title(c), value: c }));

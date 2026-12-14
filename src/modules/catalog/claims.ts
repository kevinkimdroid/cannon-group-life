// Claims menu: the claim screens read Group Life claims; benefits are registers of their own.
import type { ModuleSpec } from '../types';
import { all, allMembers, date, from, money, need, note, num, pct, pick } from '../fields';
import { fmtMoney } from '@/services/grouplife/process';

const claimCols = [
    { title: 'Claim', key: 'claimNumber' },
    { title: 'Scheme', key: 'schemeNumber' },
    { title: 'Person', key: 'personName' },
    { title: 'Event', key: 'eventType', format: 'title' as const },
    { title: 'Event date', key: 'eventDate', format: 'date' as const },
    { title: 'Notified', key: 'notifiedOn', format: 'date' as const },
    { title: 'Net payable', key: 'netPayable', format: 'money' as const },
    { title: 'Status', key: 'status', format: 'status' as const }
];
const OPEN = ['REGISTERED', 'ASSESSING', 'ASSESSED'];
const toClaim = (c: any) => `/grouplife/claims/${c.id}`;
const claimStats = (rows: any[]): [string, string | number][] => [
    ['Claims', rows.length],
    ['In progress', rows.filter((c) => OPEN.includes(c.status)).length],
    ['Waiting approval', rows.filter((c) => c.status === 'PENDING_APPROVAL').length],
    ['Approved to pay', fmtMoney(rows.filter((c) => c.status === 'APPROVED').reduce((s, c) => s + Number(c.netPayable || 0), 0))]
];

export const claimsCatalog: ModuleSpec[] = [
    {
        key: 'claims-booking',
        title: 'Claims Booking',
        area: 'Claims',
        group: 'Claims',
        to: '/claims/booking',
        summary: 'Register a new claim: pick the member, then register the claim from their page.',
        kind: 'view',
        load: async () =>
            (await allMembers())
                .filter((m) => m.status === 'ACTIVE')
                .map((m) => ({ ...m, schemeNumber: m.scheme.schemeNumber, schemeName: m.scheme.name })),
        columns: [
            { title: 'Member', key: 'memberNumber' },
            { title: 'Name', key: 'name' },
            { title: 'Staff number', key: 'staffNumber' },
            { title: 'Scheme', key: 'schemeNumber' },
            { title: 'Scheme name', key: 'schemeName' },
            { title: 'Joined', key: 'joinedOn', format: 'date' },
            { title: 'Annual premium', key: 'annualPremium', format: 'money' }
        ],
        rowTo: (m) => `/grouplife/members/${m.id}`,
        related: [{ title: 'Claims work queue', to: '/grouplife/claims' }]
    },
    {
        key: 'edit-claims',
        title: 'Edit Claims',
        area: 'Claims',
        group: 'Claims',
        to: '/claims/edit',
        summary: 'Claims still in progress. Open one to record documents, decide each item and name the payees.',
        kind: 'view',
        load: async () => (await all('/claims')).filter((c) => OPEN.includes(c.status)),
        columns: claimCols,
        rowTo: toClaim,
        primary: { label: 'Book a claim', to: '/claims/booking', icon: 'mdi-plus' }
    },
    {
        key: 'claims-enquiry',
        title: 'Claims Enquiry',
        area: 'Claims',
        group: 'Claims',
        to: '/claims/enquiry',
        summary: 'Look up any claim by number, member, scheme or person.',
        kind: 'view',
        load: () => all('/claims'),
        columns: claimCols,
        rowTo: toClaim,
        stats: claimStats
    },
    {
        key: 'claims-authorization',
        title: 'Claims Authorization',
        area: 'Claims',
        group: 'Claims',
        to: '/claims/authorization',
        summary: 'Claims submitted for approval. Open one to review it, then approve or reject it in the approvals inbox.',
        kind: 'view',
        load: async () => (await all('/claims')).filter((c) => c.status === 'PENDING_APPROVAL'),
        columns: claimCols,
        rowTo: toClaim,
        primary: { label: 'Approvals inbox', to: '/grouplife/approvals', icon: 'mdi-inbox' },
        stats: (rows) => [
            ['Waiting', rows.length],
            ['Total to approve', fmtMoney(rows.reduce((s, c) => s + Number(c.netPayable || 0), 0))]
        ]
    },
    {
        key: 'policy-surrender',
        title: 'Policy Surrender',
        area: 'Claims',
        group: 'Benefits',
        to: '/claims/policy-surrender',
        summary: 'Process a surrender: work out the surrender value, have it approved, then pay it.',
        kind: 'register',
        numberPrefix: 'SUR',
        flow: ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'PAID'],
        lookups: ['members'],
        fields: [
            from('memberId', 'Member / policy holder', 'members', { required: true }),
            need('policyNumber', 'Policy number', { cols: 6 }),
            date('requestedOn', 'Requested on', { required: true, cols: 6, default: undefined }),
            pick('reason', 'Reason', ['FINANCIAL_NEED', 'POLICY_NO_LONGER_NEEDED', 'MOVED_INSURER', 'OTHER'], { required: true, cols: 6 }),
            money('premiumsPaid', 'Premiums paid to date', { required: true, cols: 6 }),
            pct('surrenderValueRate', 'Surrender value rate %', { required: true, cols: 6, hint: 'From the surrender value rate set-up' }),
            money('outstandingLoan', 'Outstanding policy loan', { cols: 6, default: 0 }),
            money('surrenderCharges', 'Surrender charges', { cols: 6, default: 0 }),
            note('notes', 'Notes')
        ],
        columns: [
            { title: 'Reference', key: 'reference' },
            { title: 'Member', key: 'memberId' },
            { title: 'Policy', key: 'policyNumber' },
            { title: 'Requested', key: 'requestedOn', format: 'date' },
            { title: 'Surrender value', key: 'surrenderValue', format: 'money' },
            { title: 'Net payable', key: 'netPayable', format: 'money' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        compute: (v) => {
            const value = Math.round(Number(v.premiumsPaid || 0) * Number(v.surrenderValueRate || 0)) / 100;
            return { surrenderValue: value, netPayable: Math.max(0, value - Number(v.outstandingLoan || 0) - Number(v.surrenderCharges || 0)) };
        },
        actions: [
            { label: 'Submit', from: ['DRAFT'], to: 'APPROVED', approval: true },
            { label: 'Pay', from: ['APPROVED'], to: 'PAID', fields: [date('paidOn', 'Paid on', { required: true }), need('paymentReference', 'Payment reference')] },
            { label: 'Cancel', from: ['DRAFT', 'APPROVED'], to: 'CANCELLED', color: 'error', fields: [note('cancelReason', 'Reason', { required: true })] }
        ]
    },
    {
        key: 'scheme-withdrawals',
        title: 'Scheme Withdrawals',
        area: 'Claims',
        group: 'Benefits',
        to: '/claims/scheme-withdrawals',
        summary: 'A member leaving a scheme. Approved withdrawals are written as an exit on the scheme’s next endorsement.',
        kind: 'register',
        numberPrefix: 'WDL',
        flow: ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'PAID'],
        lookups: ['schemes', 'members'],
        fields: [
            from('schemeId', 'Scheme', 'schemes', { required: true }),
            from('memberId', 'Member', 'members', { required: true }),
            date('exitDate', 'Exit date', { required: true, cols: 6 }),
            pick('reason', 'Reason', ['LEFT_EMPLOYMENT', 'RETIRED', 'LOAN_REPAID', 'OTHER'], { required: true, cols: 6 }),
            money('benefitDue', 'Benefit due (if any)', { cols: 6, default: 0 }),
            note('notes', 'Notes')
        ],
        actions: [
            { label: 'Submit', from: ['DRAFT'], to: 'APPROVED', approval: true },
            { label: 'Mark paid', from: ['APPROVED'], to: 'PAID', fields: [date('paidOn', 'Paid on', { required: true }), need('paymentReference', 'Payment reference')] }
        ],
        related: [{ title: 'Schemes → Members → New endorsement → Exit', to: '/grouplife/schemes' }]
    },
    {
        key: 'loan-administration',
        title: 'Loan Administration',
        area: 'Claims',
        group: 'Benefits',
        to: '/claims/loan-administration',
        summary: 'Policy loans: grant, track the balance and record repayments.',
        kind: 'register',
        numberPrefix: 'LN',
        flow: ['DRAFT', 'PENDING_APPROVAL', 'DISBURSED', 'REPAID'],
        lookups: ['members'],
        fields: [
            from('memberId', 'Borrower', 'members', { required: true }),
            need('policyNumber', 'Policy number', { cols: 6 }),
            money('principal', 'Loan amount', { required: true, cols: 6 }),
            pct('interestRate', 'Interest rate % a year', { required: true, cols: 6 }),
            num('termMonths', 'Term (months)', { required: true, min: 1, cols: 6 }),
            date('startDate', 'Start date', { required: true, cols: 6 }),
            money('repaid', 'Repaid to date', { cols: 6, default: 0 })
        ],
        columns: [
            { title: 'Reference', key: 'reference' },
            { title: 'Borrower', key: 'memberId' },
            { title: 'Amount', key: 'principal', format: 'money' },
            { title: 'Monthly instalment', key: 'instalment', format: 'money' },
            { title: 'Balance', key: 'balance', format: 'money' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        compute: (v) => {
            const p = Number(v.principal || 0);
            const r = Number(v.interestRate || 0) / 1200;
            const n = Number(v.termMonths || 1);
            const instalment = r ? (p * r) / (1 - Math.pow(1 + r, -n)) : p / n;
            return { instalment: Math.round(instalment * 100) / 100, balance: Math.max(0, Math.round((p - Number(v.repaid || 0)) * 100) / 100) };
        },
        actions: [
            { label: 'Approve', from: ['DRAFT'], to: 'DISBURSED', approval: true },
            { label: 'Record repayment', from: ['DISBURSED'], to: 'DISBURSED', fields: [money('repaid', 'Total repaid to date', { required: true }), date('lastRepaymentOn', 'Repayment date', { required: true })] },
            { label: 'Close as repaid', from: ['DISBURSED'], to: 'REPAID', confirm: 'Mark this loan fully repaid?' }
        ]
    }
];


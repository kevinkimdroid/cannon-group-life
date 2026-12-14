// Underwriting menu. Medicals, renewals, balances and reconciliation read Group Life data;
// pensions and the en-masse runs are registers of their own.
import type { ModuleSpec } from '../types';
import { all, allMembers, date, from, money, need, note, num, pick, text, FREQ, CURRENCIES } from '../fields';
import { gl } from '@/services/grouplife/api';
import { fmtMoney, today } from '@/services/grouplife/process';

const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

async function medicalCases() {
    const out: any[] = [];
    for (const s of await all('/schemes')) for (const c of await all(`/schemes/${s.id}/medical-cases`)) out.push({ ...c, schemeNumber: s.schemeNumber });
    return out;
}

/** Members picked for an en-masse run: whole schemes, optionally one category. */
async function membersOf(schemeIds: string[] = []) {
    return (await allMembers()).filter((m) => m.status === 'ACTIVE' && (!schemeIds.length || schemeIds.includes(m.schemeId)));
}

export const underwritingCatalog: ModuleSpec[] = [
    {
        key: 'policy-medicals',
        title: 'Policy Medicals',
        area: 'Underwriting',
        to: '/underwriting/policy-medicals',
        summary: 'Medical cases on every scheme: consent, evidence and the underwriting decision.',
        kind: 'view',
        load: medicalCases,
        columns: [
            { title: 'Case', key: 'caseNumber' },
            { title: 'Scheme', key: 'schemeNumber' },
            { title: 'Member', key: 'memberNumber' },
            { title: 'Person', key: 'personName' },
            { title: 'Requested SA', key: 'requestedSumAssured', format: 'money' },
            { title: 'Opened', key: 'openedOn', format: 'date' },
            { title: 'Due by', key: 'dueBy', format: 'date' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        rowTo: (c) => `/grouplife/medical-cases/${c.id}`,
        stats: (r) => [
            ['Open', r.filter((c) => c.status === 'OPEN').length],
            ['Awaiting decision', r.filter((c) => c.status === 'AWAITING_DECISION').length],
            ['Decided', r.filter((c) => c.status === 'DECIDED').length]
        ],
        related: [
            { title: 'Overdue evidence', to: '/grouplife/underwriting/overdue' },
            { title: 'Underwriting set-up', to: '/grouplife/underwriting/setup' }
        ]
    },
    {
        key: 'medical-payments',
        title: 'Medical Payments',
        area: 'Underwriting',
        to: '/underwriting/medical-payments',
        summary: 'Pay medical providers for the evidence they supplied, against their invoices.',
        kind: 'register',
        numberPrefix: 'MP',
        flow: ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'PAID'],
        lookups: ['medicalProviders'],
        fields: [
            from('providerId', 'Provider', 'medicalProviders', { required: true }),
            need('invoiceNumber', 'Invoice number', { cols: 6 }),
            date('invoiceDate', 'Invoice date', { required: true, cols: 6 }),
            need('caseNumbers', 'Medical case numbers', { hint: 'Comma separated, e.g. UW000001, UW000002' }),
            money('amount', 'Amount', { required: true, cols: 6 }),
            pick('currency', 'Currency', CURRENCIES, { default: 'KES', required: true, cols: 6 })
        ],
        columns: [
            { title: 'Reference', key: 'reference' },
            { title: 'Provider', key: 'providerId' },
            { title: 'Invoice', key: 'invoiceNumber' },
            { title: 'Cases', key: 'caseNumbers' },
            { title: 'Amount', key: 'amount', format: 'money' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        actions: [
            { label: 'Submit', from: ['DRAFT'], to: 'APPROVED', approval: true },
            { label: 'Pay', from: ['APPROVED'], to: 'PAID', fields: [date('paidOn', 'Paid on', { required: true }), need('paymentReference', 'Payment reference')] }
        ]
    },
    {
        key: 'renewals-processing',
        title: 'Renewals Processing',
        area: 'Underwriting',
        to: '/underwriting/renewals-processing',
        summary: 'Active schemes whose anniversary falls in the next 90 days, with their current premium.',
        kind: 'view',
        load: async () => {
            const out: any[] = [];
            for (const s of await all('/schemes', { status: 'ACTIVE' })) {
                if (!s.anniversaryDate) continue;
                const days = daysBetween(today(), s.anniversaryDate);
                if (days > 90) continue;
                const members = (await all(`/schemes/${s.id}/members`)).filter((m: any) => m.status === 'ACTIVE');
                out.push({ ...s, daysToRenewal: days, members: members.length, annualPremium: members.reduce((t: number, m: any) => t + Number(m.annualPremium || 0), 0) });
            }
            return out.sort((a, b) => a.daysToRenewal - b.daysToRenewal);
        },
        columns: [
            { title: 'Scheme', key: 'schemeNumber' },
            { title: 'Name', key: 'name' },
            { title: 'Policyholder', key: 'policyholderName' },
            { title: 'Anniversary', key: 'anniversaryDate', format: 'date' },
            { title: 'Days to go', key: 'daysToRenewal' },
            { title: 'Members', key: 'members' },
            { title: 'Annual premium', key: 'annualPremium', format: 'money' }
        ],
        rowTo: (s) => `/grouplife/schemes/${s.id}`,
        primary: { label: 'Renewal working area', to: '/underwriting/renewal-working-area' }
    },
    {
        key: 'renewal-working-area',
        title: 'Renewal Working Area',
        area: 'Underwriting',
        to: '/underwriting/renewal-working-area',
        summary: 'Work a renewal: review experience, propose the new rates and terms, have them approved and send them out.',
        kind: 'register',
        numberPrefix: 'RN',
        flow: ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'SENT', 'ACCEPTED'],
        lookups: ['schemes'],
        fields: [
            from('schemeId', 'Scheme', 'schemes', { required: true }),
            date('renewalDate', 'Renewal date', { required: true, cols: 6 }),
            money('currentPremium', 'Current annual premium', { required: true, cols: 6 }),
            money('claimsPaid', 'Claims paid in the year', { cols: 6, default: 0 }),
            num('rateChangePercent', 'Proposed rate change %', { min: -100, cols: 6, default: 0 }),
            pick('terms', 'Terms', ['SAME_TERMS', 'REVISED_TERMS'], { required: true, default: 'SAME_TERMS', cols: 6 }),
            note('notes', 'Underwriter’s notes')
        ],
        columns: [
            { title: 'Reference', key: 'reference' },
            { title: 'Scheme', key: 'schemeId' },
            { title: 'Renewal date', key: 'renewalDate', format: 'date' },
            { title: 'Loss ratio %', key: 'lossRatio' },
            { title: 'Proposed premium', key: 'proposedPremium', format: 'money' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        compute: (v) => ({
            lossRatio: Number(v.currentPremium) ? Math.round((Number(v.claimsPaid || 0) / Number(v.currentPremium)) * 1000) / 10 : 0,
            proposedPremium: Math.round(Number(v.currentPremium || 0) * (1 + Number(v.rateChangePercent || 0) / 100) * 100) / 100
        }),
        actions: [
            { label: 'Submit', from: ['DRAFT'], to: 'APPROVED', approval: true },
            { label: 'Send to client', from: ['APPROVED'], to: 'SENT', fields: [date('sentOn', 'Sent on', { required: true })] },
            { label: 'Accepted', from: ['SENT'], to: 'ACCEPTED', fields: [date('acceptedOn', 'Accepted on', { required: true })] },
            { label: 'Declined', from: ['SENT'], to: 'DECLINED', color: 'error', fields: [note('declineReason', 'Reason', { required: true })] }
        ]
    },
    {
        key: 'pension-administration',
        title: 'Pension Administration',
        area: 'Underwriting',
        to: '/underwriting/pension-administration',
        summary: 'Pension schemes: contribution rates, members and the fund value.',
        kind: 'register',
        numberPrefix: 'PS',
        lookups: ['policyholders'],
        fields: [
            need('name', 'Pension scheme name'),
            from('sponsorId', 'Sponsor', 'policyholders', { required: true, cols: 6 }),
            pick('schemeType', 'Type', ['DEFINED_CONTRIBUTION', 'DEFINED_BENEFIT', 'INDIVIDUAL_PENSION', 'UMBRELLA'], { required: true, cols: 6 }),
            date('commencementDate', 'Commencement', { required: true, cols: 6 }),
            pick('contributionFrequency', 'Contributions', FREQ, { required: true, default: 'MONTHLY', cols: 6 }),
            num('employerRate', 'Employer contribution % of salary', { cols: 6 }),
            num('employeeRate', 'Employee contribution % of salary', { cols: 6 }),
            num('members', 'Members', { cols: 6 }),
            money('fundValue', 'Fund value', { cols: 6 }),
            num('normalRetirementAge', 'Normal retirement age', { default: 60, cols: 6 }),
            pick('currency', 'Currency', CURRENCIES, { default: 'KES', cols: 6 })
        ],
        columns: [
            { title: 'Reference', key: 'reference' },
            { title: 'Name', key: 'name' },
            { title: 'Sponsor', key: 'sponsorId' },
            { title: 'Type', key: 'schemeType', format: 'title' },
            { title: 'Members', key: 'members' },
            { title: 'Fund value', key: 'fundValue', format: 'money' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        actions: [
            { label: 'Activate', from: ['DRAFT'], to: 'ACTIVE', approval: true },
            { label: 'Close', from: ['ACTIVE'], to: 'CLOSED', color: 'error', fields: [date('closedOn', 'Closed on', { required: true }), note('closeReason', 'Reason', { required: true })] }
        ]
    },
    {
        key: 'enmass-valuation',
        title: 'Enmass Valuation',
        area: 'Underwriting',
        to: '/underwriting/enmass-valuation',
        summary: 'Value the in-force Group Life book on a date: lives, sums assured and annual premium. Each run is kept.',
        kind: 'register',
        numberPrefix: 'VAL',
        lookups: ['schemes'],
        initialStatus: 'COMPLETED',
        fields: [date('valuationDate', 'Valuation date', { required: true }), { ...from('schemeIds', 'Schemes (leave empty for all)', 'schemes'), type: 'multiselect' }, note('notes', 'Notes')],
        columns: [
            { title: 'Reference', key: 'reference' },
            { title: 'Valuation date', key: 'valuationDate', format: 'date' },
            { title: 'Schemes', key: 'schemeCount' },
            { title: 'Lives', key: 'lives' },
            { title: 'Sum assured', key: 'sumAssured', format: 'money' },
            { title: 'Annual premium', key: 'annualPremium', format: 'money' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        compute: async (v) => {
            const ms = await membersOf(v.schemeIds);
            const cover = ms.flatMap((m: any): any[] => (m.cover || []).filter((c: any) => !c.to || c.to >= v.valuationDate));
            return {
                schemeCount: new Set(ms.map((m) => m.schemeId)).size,
                lives: ms.length + ms.reduce((s, m) => s + (m.dependants || []).length, 0),
                sumAssured: cover.reduce((s: number, c: any) => s + Number(c.sumAssured || 0), 0),
                annualPremium: Math.round(cover.reduce((s: number, c: any) => s + Number(c.annualPremium || 0), 0) * 100) / 100
            };
        }
    },
    {
        key: 'enmass-messaging',
        title: 'Enmass Messaging',
        area: 'Underwriting',
        to: '/underwriting/enmass-messaging',
        summary: 'Send one message to the members of chosen schemes by SMS or email.',
        kind: 'register',
        numberPrefix: 'MSG',
        flow: ['DRAFT', 'PENDING_APPROVAL', 'SENT'],
        lookups: ['schemes'],
        fields: [
            from('schemeId', 'Scheme', 'schemes', { required: true }),
            pick('channel', 'Channel', ['SMS', 'EMAIL'], { required: true, cols: 6 }),
            text('subject', 'Subject (email)', { cols: 6 }),
            note('message', 'Message', { required: true, maxLength: 480 })
        ],
        columns: [
            { title: 'Reference', key: 'reference' },
            { title: 'Scheme', key: 'schemeId' },
            { title: 'Channel', key: 'channel', format: 'title' },
            { title: 'Recipients', key: 'recipients' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        compute: async (v) => ({ recipients: (await membersOf(v.schemeId ? [v.schemeId] : [])).length }),
        actions: [{ label: 'Send', from: ['DRAFT'], to: 'SENT', approval: true }]
    },
    {
        key: 'enmass-withdrawals',
        title: 'Enmass Withdrawals',
        area: 'Underwriting',
        to: '/underwriting/enmass-withdrawals',
        summary: 'Withdraw many members at once (for example a branch closing). Approved batches are exited on the scheme’s next endorsement.',
        kind: 'register',
        numberPrefix: 'EW',
        flow: ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'PROCESSED'],
        lookups: ['schemes'],
        fields: [
            from('schemeId', 'Scheme', 'schemes', { required: true }),
            date('exitDate', 'Exit date', { required: true, cols: 6 }),
            pick('reason', 'Reason', ['LEFT_EMPLOYMENT', 'RETIRED', 'RESTRUCTURING', 'OTHER'], { required: true, cols: 6 }),
            note('memberNumbers', 'Member numbers', { required: true, hint: 'One per line or comma separated' })
        ],
        columns: [
            { title: 'Reference', key: 'reference' },
            { title: 'Scheme', key: 'schemeId' },
            { title: 'Exit date', key: 'exitDate', format: 'date' },
            { title: 'Members', key: 'memberCount' },
            { title: 'Premium released', key: 'premiumReleased', format: 'money' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        compute: async (v) => {
            const wanted = String(v.memberNumbers || '')
                .split(/[\s,]+/)
                .filter(Boolean);
            const ms = (await membersOf(v.schemeId ? [v.schemeId] : [])).filter((m) => wanted.includes(m.memberNumber));
            return { memberCount: wanted.length, matched: ms.length, premiumReleased: ms.reduce((s, m) => s + Number(m.annualPremium || 0), 0) };
        },
        actions: [
            { label: 'Submit', from: ['DRAFT'], to: 'APPROVED', approval: true },
            { label: 'Mark processed', from: ['APPROVED'], to: 'PROCESSED', fields: [need('endorsementNumber', 'Endorsement number')] }
        ],
        related: [{ title: 'Schemes → Members → New endorsement', to: '/grouplife/schemes' }]
    },
    {
        key: 'member-balance-enquiry',
        title: 'Member Balance Enquiry',
        area: 'Underwriting',
        to: '/underwriting/member-balance-enquiry',
        summary: 'Each member’s cover and premium position: sum assured, annual premium and premium billed this year.',
        kind: 'view',
        load: async () => {
            const ms = await allMembers();
            const billedBy: Record<string, number> = {};
            for (const s of await all('/schemes')) {
                for (const b of (await all(`/schemes/${s.id}/bills`)).filter((x: any) => x.status !== 'CANCELLED' && x.status !== 'DRAFT')) {
                    for (const l of await all(`/bills/${b.id}/lines`)) billedBy[l.memberId] = (billedBy[l.memberId] || 0) + Number(l.amount || 0);
                }
            }
            return ms.map((m) => ({
                ...m,
                schemeNumber: m.scheme.schemeNumber,
                sumAssured: (m.cover || []).filter((c: any) => !c.dependantId && c.benefitType === 'GLA').reduce((s: number, c: any) => s + Number(c.sumAssured || 0), 0),
                billed: Math.round((billedBy[m.id] || 0) * 100) / 100
            }));
        },
        columns: [
            { title: 'Member', key: 'memberNumber' },
            { title: 'Name', key: 'name' },
            { title: 'Scheme', key: 'schemeNumber' },
            { title: 'GLA sum assured', key: 'sumAssured', format: 'money' },
            { title: 'Annual premium', key: 'annualPremium', format: 'money' },
            { title: 'Premium billed', key: 'billed', format: 'money' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        rowTo: (m) => `/grouplife/members/${m.id}`
    },
    {
        key: 'premium-reconciliation',
        title: 'Premium Reconciliation',
        area: 'Underwriting',
        to: '/underwriting/premium-reconciliation',
        summary: 'For each scheme: premium billed, money received and what is still outstanding or in credit.',
        kind: 'view',
        load: async () => {
            const out: any[] = [];
            for (const s of await all('/schemes')) {
                if (s.status === 'DRAFT') continue;
                const a: any = await gl.get(`/schemes/${s.id}/billing-account`).catch(() => null);
                if (a) out.push({ ...s, ...a, schemeName: s.name, position: a.inArrears ? 'IN_ARREARS' : a.credit > 0 ? 'IN_CREDIT' : 'UP_TO_DATE' });
            }
            return out;
        },
        columns: [
            { title: 'Scheme', key: 'schemeNumber' },
            { title: 'Name', key: 'schemeName' },
            { title: 'Billed', key: 'billed', format: 'money' },
            { title: 'Received', key: 'received', format: 'money' },
            { title: 'Outstanding', key: 'outstanding', format: 'money' },
            { title: 'Credit', key: 'credit', format: 'money' },
            { title: 'Position', key: 'position', format: 'status' }
        ],
        rowTo: (s) => `/grouplife/schemes/${s.id}?tab=billing`,
        stats: (r) => [
            ['Billed', fmtMoney(r.reduce((s, x) => s + x.billed, 0))],
            ['Received', fmtMoney(r.reduce((s, x) => s + x.received, 0))],
            ['Outstanding', fmtMoney(r.reduce((s, x) => s + x.outstanding, 0))],
            ['In arrears', r.filter((x) => x.inArrears).length]
        ]
    }
];

// Accounts menu. Allocation, loading, UPR, reinsurance and taxes work from Group Life billing and
// cover; cheques, opening balances, commission and profit share are registers of their own.
import type { ModuleSpec } from '../types';
import { all, date, from, money, need, note, num, pct, pick, rows, text, CURRENCIES } from '../fields';
import { ApiProblem, gl } from '@/services/grouplife/api';
import { fmtMoney, today } from '@/services/grouplife/process';
import { allBills, allReceipts, cessions, days, records, sum } from '../data';

const year = () => today().slice(0, 4);

export const accountsCatalog: ModuleSpec[] = [
    {
        key: 'transactions-allocation',
        title: 'Transactions Allocation',
        area: 'Accounts',
        to: '/accounts/transactions-allocation',
        summary: 'Every receipt and how much of it has been allocated to bills. Receipts are allocated to the oldest bill first.',
        kind: 'view',
        load: allReceipts,
        columns: [
            { title: 'Receipt', key: 'receiptNumber' },
            { title: 'Scheme', key: 'schemeNumber' },
            { title: 'Received', key: 'receivedOn', format: 'date' },
            { title: 'Method', key: 'method', format: 'title' },
            { title: 'Reference', key: 'payerReference' },
            { title: 'Amount', key: 'amount', format: 'money' },
            { title: 'Allocated', key: 'allocated', format: 'money' },
            { title: 'Unallocated', key: 'unallocated', format: 'money' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        rowTo: (r) => `/grouplife/receipts/${r.id}`,
        stats: (r) => [
            ['Receipts', r.length],
            ['Received', fmtMoney(sum(r, 'amount'))],
            ['Allocated', fmtMoney(sum(r, 'allocated'))],
            ['Unallocated', fmtMoney(sum(r, 'unallocated'))]
        ],
        related: [{ title: 'Record a receipt: Schemes → Billing', to: '/grouplife/schemes' }]
    },
    {
        key: 'emass-transactions-allocation',
        title: 'Emass Transactions Allocation',
        area: 'Accounts',
        to: '/accounts/emass-transactions-allocation',
        summary: 'Enter a bank batch of payments once. Posting records each line as a receipt on its scheme, allocated to the oldest bills.',
        kind: 'register',
        numberPrefix: 'BAT',
        flow: ['DRAFT', 'POSTED'],
        lookups: ['schemes'],
        fields: [
            date('batchDate', 'Batch date', { required: true, cols: 6 }),
            pick('method', 'Method', ['BANK_TRANSFER', 'CHEQUE', 'MOBILE_MONEY', 'DIRECT_DEBIT'], { required: true, default: 'BANK_TRANSFER', cols: 6 }),
            text('bankReference', 'Bank statement reference'),
            rows('lines', 'Payments', [from('schemeId', 'Scheme', 'schemes', { required: true }), need('payerReference', 'Payer reference'), money('amount', 'Amount', { required: true })], { minRows: 1, totalOf: 'amount' })
        ],
        columns: [
            { title: 'Reference', key: 'reference' },
            { title: 'Batch date', key: 'batchDate', format: 'date' },
            { title: 'Method', key: 'method', format: 'title' },
            { title: 'Lines', key: 'lineCount' },
            { title: 'Total', key: 'total', format: 'money' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        compute: (v) => ({ lineCount: (v.lines || []).length, total: sum(v.lines || [], 'amount') }),
        actions: [
            {
                label: 'Post',
                from: ['DRAFT'],
                to: 'POSTED',
                confirm: 'Record every line as a receipt on its scheme?',
                effect: async (b) => {
                    // A line already recorded (same method and reference) is skipped, so a batch that
                    // stopped part-way can be posted again.
                    for (const l of b.lines || []) {
                        await gl
                            .post(`/schemes/${l.schemeId}/receipts`, { amount: Number(l.amount), receivedOn: b.batchDate, method: b.method, payerReference: l.payerReference })
                            .catch((e) => {
                                if (!(e instanceof ApiProblem && e.status === 409)) throw e;
                            });
                    }
                }
            }
        ],
        related: [{ title: 'Transactions Allocation', to: '/accounts/transactions-allocation' }]
    },
    {
        key: 'opening-balances',
        title: 'Opening Balances',
        area: 'Accounts',
        to: '/accounts/opening-balances',
        summary: 'Balances brought forward from the previous system, by scheme and account.',
        kind: 'register',
        approveNew: true,
        lookups: ['schemes'],
        fields: [
            from('schemeId', 'Scheme', 'schemes', { required: true }),
            pick('account', 'Account', ['PREMIUM_DEBTORS', 'UNALLOCATED_CASH', 'CLAIMS_PAYABLE', 'COMMISSION_PAYABLE', 'SUSPENSE'], { required: true, cols: 6 }),
            date('asAt', 'As at', { required: true, cols: 6 }),
            pick('side', 'Debit or credit', ['DEBIT', 'CREDIT'], { required: true, cols: 6 }),
            money('amount', 'Amount', { required: true, cols: 6 }),
            pick('currency', 'Currency', CURRENCIES, { default: 'KES', cols: 6 }),
            note('notes', 'Notes')
        ],
        columns: [
            { title: 'Scheme', key: 'schemeId' },
            { title: 'Account', key: 'account' },
            { title: 'As at', key: 'asAt', format: 'date' },
            { title: 'Side', key: 'side' },
            { title: 'Amount', key: 'amount', format: 'money' },
            { title: 'Status', key: 'status', format: 'status' }
        ]
    },
    {
        key: 'commission-payments',
        title: 'Commission Payments',
        area: 'Accounts',
        to: '/accounts/commission-payments',
        summary: 'Commission due to intermediaries on premium received. The rate comes from the commission rate set-up.',
        kind: 'register',
        numberPrefix: 'COM',
        flow: ['DRAFT', 'PENDING_APPROVAL', 'AUTHORISED', 'PAID'],
        lookups: ['schemes'],
        fields: [
            need('intermediary', 'Agent / broker'),
            from('schemeId', 'Scheme', 'schemes', { required: true }),
            date('periodFrom', 'Period from', { required: true, cols: 6 }),
            date('periodTo', 'Period to', { required: true, cols: 6 }),
            pct('rate', 'Commission rate %', { hint: 'Leave empty to use the commission rate set-up', cols: 6 }),
            pct('withholdingTaxRate', 'Withholding tax %', { default: 10, cols: 6 })
        ],
        columns: [
            { title: 'Reference', key: 'reference' },
            { title: 'Intermediary', key: 'intermediary' },
            { title: 'Scheme', key: 'schemeId' },
            { title: 'Premium received', key: 'premiumReceived', format: 'money' },
            { title: 'Rate %', key: 'rate' },
            { title: 'Net commission', key: 'netCommission', format: 'money' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        compute: async (v) => {
            const receipts = (await allReceipts()).filter((r) => r.schemeId === v.schemeId && r.status !== 'REVERSED' && r.receivedOn >= v.periodFrom && r.receivedOn <= v.periodTo);
            const setup = (await records('commission-rates-definition'))[0];
            const rate = v.rate !== undefined && v.rate !== null && v.rate !== '' ? Number(v.rate) : Number(setup?.rate ?? 5);
            const premiumReceived = sum(receipts, 'amount');
            const gross = Math.round(premiumReceived * rate) / 100;
            const wht = Math.round(gross * Number(v.withholdingTaxRate || 0)) / 100;
            return { rate, premiumReceived, grossCommission: gross, withholdingTax: wht, netCommission: Math.round((gross - wht) * 100) / 100 };
        },
        actions: [
            { label: 'Authorise', from: ['DRAFT'], to: 'AUTHORISED', approval: true },
            { label: 'Pay', from: ['AUTHORISED'], to: 'PAID', fields: [date('paidOn', 'Paid on', { required: true }), need('paymentReference', 'Payment reference')] }
        ]
    },
    {
        key: 'load-clients',
        title: 'Load Clients',
        area: 'Accounts',
        to: '/accounts/load-clients',
        summary: 'Policyholders (clients) known to Group Life, with their schemes. Add new clients from the policyholders screen.',
        kind: 'view',
        load: async () => {
            const schemes = await all('/schemes');
            return (await all('/policyholders')).map((p) => ({ ...p, schemes: schemes.filter((s) => s.policyholderId === p.id).length }));
        },
        columns: [
            { title: 'Name', key: 'name' },
            { title: 'Type', key: 'type', format: 'title' },
            { title: 'Registration', key: 'registrationNumber' },
            { title: 'PIN', key: 'taxPin' },
            { title: 'Schemes', key: 'schemes' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        rowTo: (p) => `/grouplife/policyholders/${p.id}`,
        primary: { label: 'Add a client', to: '/grouplife/policyholders', icon: 'mdi-plus' }
    },
    {
        key: 'load-enmass-policies',
        title: 'Load Enmass Policies',
        area: 'Accounts',
        to: '/accounts/load-enmass-policies',
        summary: 'Member census files loaded onto schemes, with how many rows were valid. Upload a new census from the scheme’s members tab.',
        kind: 'view',
        load: async () => {
            const out: any[] = [];
            for (const s of await all('/schemes')) for (const c of await all(`/schemes/${s.id}/census-imports`)) out.push({ ...c, schemeNumber: s.schemeNumber });
            return out;
        },
        columns: [
            { title: 'Scheme', key: 'schemeNumber' },
            { title: 'File', key: 'fileName' },
            { title: 'Uploaded', key: 'createdAt', format: 'time' },
            { title: 'Rows', key: 'rowCount' },
            { title: 'Valid', key: 'validCount' },
            { title: 'Errors', key: 'errorCount' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        rowTo: (c) => `/grouplife/census-imports/${c.id}`,
        primary: { label: 'Upload a census', to: '/grouplife/schemes', icon: 'mdi-upload' }
    },
    {
        key: 'load-policies',
        title: 'Load Policies',
        area: 'Accounts',
        to: '/accounts/load-policies',
        summary: 'Group Life schemes (policies) and their state. Set up a new scheme from the schemes screen.',
        kind: 'view',
        load: () => all('/schemes'),
        columns: [
            { title: 'Scheme', key: 'schemeNumber' },
            { title: 'Name', key: 'name' },
            { title: 'Policyholder', key: 'policyholderName' },
            { title: 'Commencement', key: 'commencementDate', format: 'date' },
            { title: 'Anniversary', key: 'anniversaryDate', format: 'date' },
            { title: 'Frequency', key: 'billingFrequency', format: 'title' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        rowTo: (s) => `/grouplife/schemes/${s.id}`,
        primary: { label: 'New scheme', to: '/grouplife/schemes', icon: 'mdi-plus' }
    },
    {
        key: 'cheque-tracking',
        title: 'Cheque Tracking',
        area: 'Accounts',
        to: '/accounts/cheque-tracking',
        summary: 'Cheques received from clients and issued to payees, from receipt or issue to clearing.',
        kind: 'register',
        flow: ['RECEIVED', 'BANKED', 'CLEARED'],
        initialStatus: 'RECEIVED',
        fields: [
            pick('direction', 'Direction', ['RECEIVED', 'ISSUED'], { required: true, default: 'RECEIVED', cols: 6 }),
            need('chequeNumber', 'Cheque number', { cols: 6 }),
            need('bank', 'Bank', { cols: 6 }),
            date('chequeDate', 'Cheque date', { required: true, cols: 6 }),
            need('party', 'Drawer / payee'),
            money('amount', 'Amount', { required: true, cols: 6 }),
            text('relatesTo', 'Relates to (scheme, claim or receipt no.)', { cols: 6 })
        ],
        columns: [
            { title: 'Cheque', key: 'chequeNumber' },
            { title: 'Direction', key: 'direction', format: 'title' },
            { title: 'Bank', key: 'bank' },
            { title: 'Date', key: 'chequeDate', format: 'date' },
            { title: 'Drawer / payee', key: 'party' },
            { title: 'Amount', key: 'amount', format: 'money' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        actions: [
            { label: 'Banked', from: ['RECEIVED'], to: 'BANKED', fields: [date('bankedOn', 'Banked on', { required: true })] },
            { label: 'Cleared', from: ['BANKED'], to: 'CLEARED', fields: [date('clearedOn', 'Cleared on', { required: true })] },
            { label: 'Bounced', from: ['BANKED'], to: 'BOUNCED', color: 'error', fields: [note('bounceReason', 'Reason', { required: true })] },
            { label: 'Stopped', from: ['RECEIVED'], to: 'STOPPED', color: 'error', fields: [note('stopReason', 'Reason', { required: true })] }
        ]
    },
    {
        key: 'profit-share',
        title: 'Profit Share',
        area: 'Accounts',
        to: '/accounts/profit-share',
        summary: 'Work out a scheme’s experience refund for a period: premium less claims and expenses, times the agreed share.',
        kind: 'register',
        numberPrefix: 'PSH',
        flow: ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'POSTED'],
        lookups: ['schemes'],
        fields: [
            from('schemeId', 'Scheme', 'schemes', { required: true }),
            date('periodFrom', 'Period from', { required: true, cols: 6 }),
            date('periodTo', 'Period to', { required: true, cols: 6 }),
            pct('expenseRate', 'Expense allowance % of premium', { default: 15, cols: 6 }),
            pct('sharePercent', 'Profit share %', { default: 50, cols: 6 })
        ],
        columns: [
            { title: 'Reference', key: 'reference' },
            { title: 'Scheme', key: 'schemeId' },
            { title: 'Premium', key: 'premium', format: 'money' },
            { title: 'Claims', key: 'claims', format: 'money' },
            { title: 'Profit', key: 'profit', format: 'money' },
            { title: 'Refund due', key: 'refund', format: 'money' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        compute: async (v) => {
            const bills = (await allBills()).filter((b) => b.schemeId === v.schemeId && b.periodFrom >= v.periodFrom && b.periodFrom <= v.periodTo);
            const claims = (await all('/claims')).filter((c) => c.schemeId === v.schemeId && ['APPROVED', 'PAID', 'SETTLED'].includes(c.status) && c.eventDate >= v.periodFrom && c.eventDate <= v.periodTo);
            const premium = sum(bills, 'total');
            const claimsCost = sum(claims, 'netPayable');
            const expenses = Math.round(premium * Number(v.expenseRate || 0)) / 100;
            const profit = Math.round((premium - claimsCost - expenses) * 100) / 100;
            return { premium, claims: claimsCost, expenses, profit, refund: Math.max(0, Math.round(profit * Number(v.sharePercent || 0)) / 100) };
        },
        actions: [
            { label: 'Submit', from: ['DRAFT'], to: 'APPROVED', approval: true },
            { label: 'Post', from: ['APPROVED'], to: 'POSTED', fields: [date('postedOn', 'Posted on', { required: true })] }
        ]
    },
    {
        key: 'upr-processing',
        title: 'UPR Processing',
        area: 'Accounts',
        to: '/accounts/upr-processing',
        summary: 'Work out the unearned premium reserve on a date: the part of each issued bill that covers days after it. Each run is kept.',
        kind: 'register',
        numberPrefix: 'UPR',
        initialStatus: 'COMPLETED',
        fields: [date('valuationDate', 'Valuation date', { required: true }), note('notes', 'Notes')],
        columns: [
            { title: 'Reference', key: 'reference' },
            { title: 'Valuation date', key: 'valuationDate', format: 'date' },
            { title: 'Bills', key: 'billCount' },
            { title: 'Written premium', key: 'written', format: 'money' },
            { title: 'Earned', key: 'earned', format: 'money' },
            { title: 'Unearned (UPR)', key: 'upr', format: 'money' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        compute: async (v) => {
            const on = v.valuationDate;
            const bills = (await allBills()).filter((b) => b.periodFrom <= on);
            let upr = 0;
            for (const b of bills) {
                const span = days(b.periodFrom, b.periodTo) + 1;
                const left = Math.max(0, days(on, b.periodTo));
                upr += span > 0 ? (Number(b.total) * left) / span : 0;
            }
            const written = sum(bills, 'total');
            upr = Math.round(upr * 100) / 100;
            return { billCount: bills.length, written, upr, earned: Math.round((written - upr) * 100) / 100 };
        }
    },
    {
        key: 'reinsurance-portfolio',
        title: 'Reinsurance Portfolio',
        area: 'Accounts',
        to: '/accounts/reinsurance-portfolio',
        summary: 'Each life’s sum assured split into what we keep and what is ceded under the treaty set-up (5,000,000 retained if none is set up).',
        kind: 'view',
        load: () => cessions(today()),
        columns: [
            { title: 'Scheme', key: 'schemeNumber' },
            { title: 'Member', key: 'memberNumber' },
            { title: 'Name', key: 'name' },
            { title: 'Benefit', key: 'benefit' },
            { title: 'Sum assured', key: 'sumAssured', format: 'money' },
            { title: 'Retained', key: 'retained', format: 'money' },
            { title: 'Ceded', key: 'ceded', format: 'money' },
            { title: 'Ceded premium', key: 'cededPremium', format: 'money' }
        ],
        stats: (r) => [
            ['Lives', new Set(r.map((x) => x.memberNumber)).size],
            ['Sum assured', fmtMoney(sum(r, 'sumAssured'))],
            ['Ceded', fmtMoney(sum(r, 'ceded'))],
            ['Ceded premium', fmtMoney(sum(r, 'cededPremium'))]
        ],
        related: [{ title: 'Treaty Setups', to: '/configurations/setups/treaty-setups' }]
    },
    {
        key: 'policy-taxes',
        title: 'Policy Taxes',
        area: 'Accounts',
        to: '/accounts/policy-taxes',
        summary: 'Levies on issued premium bills, at the rates in the tax set-up (training levy 0.2% and policyholders’ fund levy 0.25% when none are set up).',
        kind: 'view',
        load: async () => {
            const setup = await records('tax-rate-by-product-tax-type');
            const rates = setup.length
                ? setup.map((t) => ({ name: t.taxType, rate: Number(t.rate || 0) }))
                : [
                      { name: 'Training levy', rate: 0.2 },
                      { name: 'Policyholders’ fund levy', rate: 0.25 }
                  ];
            return (await allBills()).map((b) => {
                const tax = Math.round(rates.reduce((s, r) => s + (Number(b.total) * r.rate) / 100, 0) * 100) / 100;
                return { ...b, taxes: rates.map((r) => `${r.name} ${r.rate}%`).join(', '), tax };
            });
        },
        columns: [
            { title: 'Bill', key: 'billNumber' },
            { title: 'Scheme', key: 'schemeNumber' },
            { title: 'Period from', key: 'periodFrom', format: 'date' },
            { title: 'Premium', key: 'total', format: 'money' },
            { title: 'Taxes', key: 'taxes' },
            { title: 'Tax due', key: 'tax', format: 'money' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        rowTo: (b) => `/grouplife/bills/${b.id}`,
        stats: (r) => [
            ['Bills', r.length],
            ['Premium', fmtMoney(sum(r, 'total'))],
            ['Tax due', fmtMoney(sum(r, 'tax'))]
        ],
        related: [{ title: 'Tax Rate By Product Tax Type', to: '/configurations/setups/tax-rate-by-product-tax-type' }]
    },
    {
        key: 'annual-reinsurance',
        title: 'Annual Reinsurance',
        area: 'Accounts',
        to: '/accounts/annual-reinsurance',
        summary: 'The year’s reinsurance account: sum assured and premium ceded at the year end, approved and then settled with the reinsurer.',
        kind: 'register',
        numberPrefix: 'RIA',
        flow: ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'SETTLED'],
        fields: [num('year', 'Year', { required: true, default: Number(year()), min: 2000 }), note('notes', 'Notes')],
        columns: [
            { title: 'Reference', key: 'reference' },
            { title: 'Year', key: 'year' },
            { title: 'Treaty', key: 'treaty' },
            { title: 'Lives ceded', key: 'livesCeded' },
            { title: 'Sum ceded', key: 'sumCeded', format: 'money' },
            { title: 'Premium ceded', key: 'premiumCeded', format: 'money' },
            { title: 'Status', key: 'status', format: 'status' }
        ],
        compute: async (v) => {
            const end = `${v.year}-12-31`;
            const c = (await cessions(end < today() ? end : today())).filter((x) => x.ceded > 0);
            return { treaty: c[0]?.treaty || 'Default surplus treaty', livesCeded: c.length, sumCeded: sum(c, 'ceded'), premiumCeded: sum(c, 'cededPremium') };
        },
        actions: [
            { label: 'Submit', from: ['DRAFT'], to: 'APPROVED', approval: true },
            { label: 'Settled', from: ['APPROVED'], to: 'SETTLED', fields: [date('settledOn', 'Settled on', { required: true }), need('settlementReference', 'Settlement reference')] }
        ]
    }
];

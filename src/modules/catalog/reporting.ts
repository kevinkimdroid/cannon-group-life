// Reporting menu: each area offers several reports worked out from Group Life data, downloadable as CSV.
import type { ModuleSpec } from '../types';
import { all, allMembers } from '../fields';
import { gl } from '@/services/grouplife/api';
import { today } from '@/services/grouplife/process';
import { ageAt } from '@/services/grouplife/local/store';
import { allBills, allReceipts, cessions, coverInForce, records, sum } from '../data';

const thisYear = () => today().slice(0, 4);
const r2 = (n: number) => Math.round(n * 100) / 100;

async function medicalCases() {
    const out: any[] = [];
    for (const s of await all('/schemes')) for (const c of await all(`/schemes/${s.id}/medical-cases`)) out.push({ ...c, schemeNumber: s.schemeNumber });
    return out;
}

/** Rows grouped by a key, with counts and totals. */
function groupBy(rows: any[], key: (r: any) => string, totals: string[]) {
    const g: Record<string, any> = {};
    for (const r of rows) {
        const k = key(r);
        const o = (g[k] ||= { group: k, count: 0 });
        o.count++;
        for (const t of totals) o[t] = r2((o[t] || 0) + Number(r[t] || 0));
    }
    return Object.keys(g)
        .sort()
        .map((k) => g[k]);
}

const band = (age: number | null) => {
    if (age === null || age === undefined) return 'Unknown';
    const lo = Math.floor(age / 5) * 5;
    return `${String(lo).padStart(2, '0')}–${lo + 4}`;
};

export const reportingCatalog: ModuleSpec[] = [
    {
        key: 'underwriting-reports',
        title: 'Underwriting Reports',
        area: 'Reporting',
        to: '/reporting/underwriting',
        summary: 'Schemes, membership, new joiners and medical underwriting.',
        kind: 'report',
        reports: [
            {
                key: 'schemes',
                title: 'Scheme register',
                columns: [
                    { title: 'Scheme', key: 'schemeNumber' },
                    { title: 'Name', key: 'name' },
                    { title: 'Policyholder', key: 'policyholderName' },
                    { title: 'Commencement', key: 'commencementDate', format: 'date' },
                    { title: 'Anniversary', key: 'anniversaryDate', format: 'date' },
                    { title: 'Members', key: 'members' },
                    { title: 'Annual premium', key: 'annualPremium', format: 'money' },
                    { title: 'Status', key: 'status', format: 'status' }
                ],
                load: async () => {
                    const ms = await allMembers();
                    return (await all('/schemes')).map((s) => {
                        const mine = ms.filter((m) => m.schemeId === s.id && m.status === 'ACTIVE');
                        return { ...s, members: mine.length, annualPremium: sum(mine, 'annualPremium') };
                    });
                }
            },
            {
                key: 'membership',
                title: 'Membership listing',
                columns: [
                    { title: 'Scheme', key: 'schemeNumber' },
                    { title: 'Member', key: 'memberNumber' },
                    { title: 'Name', key: 'name' },
                    { title: 'Staff no.', key: 'staffNumber' },
                    { title: 'Category', key: 'categoryCode' },
                    { title: 'Age', key: 'age' },
                    { title: 'Joined', key: 'joinedOn', format: 'date' },
                    { title: 'Annual premium', key: 'annualPremium', format: 'money' },
                    { title: 'Status', key: 'status', format: 'status' }
                ],
                load: async () => (await allMembers()).map((m) => ({ ...m, schemeNumber: m.scheme.schemeNumber, age: m.dateOfBirth ? ageAt(m.dateOfBirth, today()) : '' }))
            },
            {
                key: 'joiners',
                title: `New joiners and exits ${thisYear()}`,
                columns: [
                    { title: 'Scheme', key: 'schemeNumber' },
                    { title: 'Member', key: 'memberNumber' },
                    { title: 'Name', key: 'name' },
                    { title: 'Movement', key: 'movement', format: 'title' },
                    { title: 'Date', key: 'date', format: 'date' },
                    { title: 'Annual premium', key: 'annualPremium', format: 'money' }
                ],
                load: async () => {
                    const y = thisYear();
                    const out: any[] = [];
                    for (const m of await allMembers()) {
                        const base = { schemeNumber: m.scheme.schemeNumber, memberNumber: m.memberNumber, name: m.name, annualPremium: m.annualPremium };
                        if (String(m.joinedOn || '').startsWith(y)) out.push({ ...base, movement: 'JOINED', date: m.joinedOn });
                        if (String(m.exitedOn || '').startsWith(y)) out.push({ ...base, movement: 'EXITED', date: m.exitedOn });
                    }
                    return out.sort((a, b) => String(a.date).localeCompare(String(b.date)));
                }
            },
            {
                key: 'medical',
                title: 'Medical underwriting cases',
                columns: [
                    { title: 'Case', key: 'caseNumber' },
                    { title: 'Scheme', key: 'schemeNumber' },
                    { title: 'Person', key: 'personName' },
                    { title: 'Requested SA', key: 'requestedSumAssured', format: 'money' },
                    { title: 'Opened', key: 'openedOn', format: 'date' },
                    { title: 'Decision', key: 'decision', format: 'title' },
                    { title: 'Status', key: 'status', format: 'status' }
                ],
                load: async () => (await medicalCases()).map((c) => ({ ...c, decision: c.decision?.outcome || c.outcome || '' }))
            }
        ]
    },
    {
        key: 'claims-reports',
        title: 'Claims Reports',
        area: 'Reporting',
        to: '/reporting/claims',
        summary: 'Claims register, claims by status and event, and outstanding claims.',
        kind: 'report',
        reports: [
            {
                key: 'register',
                title: 'Claims register',
                columns: [
                    { title: 'Claim', key: 'claimNumber' },
                    { title: 'Scheme', key: 'schemeNumber' },
                    { title: 'Person', key: 'personName' },
                    { title: 'Event', key: 'eventType', format: 'title' },
                    { title: 'Event date', key: 'eventDate', format: 'date' },
                    { title: 'Notified', key: 'notifiedOn', format: 'date' },
                    { title: 'Admitted', key: 'admittedAmount', format: 'money' },
                    { title: 'Net payable', key: 'netPayable', format: 'money' },
                    { title: 'Status', key: 'status', format: 'status' }
                ],
                load: () => all('/claims')
            },
            {
                key: 'by-status',
                title: 'Claims by status',
                columns: [
                    { title: 'Status', key: 'group', format: 'status' },
                    { title: 'Claims', key: 'count' },
                    { title: 'Net payable', key: 'netPayable', format: 'money' }
                ],
                load: async () => groupBy(await all('/claims'), (c) => c.status, ['netPayable'])
            },
            {
                key: 'by-event',
                title: 'Claims by event type',
                columns: [
                    { title: 'Event', key: 'group', format: 'title' },
                    { title: 'Claims', key: 'count' },
                    { title: 'Net payable', key: 'netPayable', format: 'money' }
                ],
                load: async () => groupBy(await all('/claims'), (c) => c.eventType, ['netPayable'])
            },
            {
                key: 'outstanding',
                title: 'Outstanding claims (not yet paid)',
                columns: [
                    { title: 'Claim', key: 'claimNumber' },
                    { title: 'Scheme', key: 'schemeNumber' },
                    { title: 'Person', key: 'personName' },
                    { title: 'Notified', key: 'notifiedOn', format: 'date' },
                    { title: 'Days open', key: 'daysOpen' },
                    { title: 'Net payable', key: 'netPayable', format: 'money' },
                    { title: 'Status', key: 'status', format: 'status' }
                ],
                load: async () =>
                    (await all('/claims'))
                        .filter((c) => !['PAID', 'SETTLED', 'REJECTED', 'WITHDRAWN', 'REPUDIATED'].includes(c.status))
                        .map((c) => ({ ...c, daysOpen: Math.round((Date.parse(today()) - Date.parse(c.notifiedOn || c.createdAt)) / 86400000) }))
            }
        ]
    },
    {
        key: 'accounts-reports',
        title: 'Accounts Reports',
        area: 'Reporting',
        to: '/reporting/accounts',
        summary: 'Premium bills, receipts, scheme balances and arrears.',
        kind: 'report',
        reports: [
            {
                key: 'balances',
                title: 'Scheme balances',
                columns: [
                    { title: 'Scheme', key: 'schemeNumber' },
                    { title: 'Name', key: 'name' },
                    { title: 'Billed', key: 'billed', format: 'money' },
                    { title: 'Received', key: 'received', format: 'money' },
                    { title: 'Outstanding', key: 'outstanding', format: 'money' },
                    { title: 'Credit', key: 'credit', format: 'money' }
                ],
                load: async () => {
                    const out: any[] = [];
                    for (const s of await all('/schemes')) {
                        if (s.status === 'DRAFT') continue;
                        const a: any = await gl.get(`/schemes/${s.id}/billing-account`).catch(() => null);
                        if (a) out.push({ ...s, ...a });
                    }
                    return out;
                }
            },
            {
                key: 'bills',
                title: 'Premium bills',
                columns: [
                    { title: 'Bill', key: 'billNumber' },
                    { title: 'Scheme', key: 'schemeNumber' },
                    { title: 'Period from', key: 'periodFrom', format: 'date' },
                    { title: 'Period to', key: 'periodTo', format: 'date' },
                    { title: 'Due', key: 'dueDate', format: 'date' },
                    { title: 'Total', key: 'total', format: 'money' },
                    { title: 'Allocated', key: 'amountAllocated', format: 'money' },
                    { title: 'Status', key: 'status', format: 'status' }
                ],
                load: () => allBills(false)
            },
            {
                key: 'receipts',
                title: 'Receipts',
                columns: [
                    { title: 'Receipt', key: 'receiptNumber' },
                    { title: 'Scheme', key: 'schemeNumber' },
                    { title: 'Received', key: 'receivedOn', format: 'date' },
                    { title: 'Method', key: 'method', format: 'title' },
                    { title: 'Reference', key: 'payerReference' },
                    { title: 'Amount', key: 'amount', format: 'money' },
                    { title: 'Unallocated', key: 'unallocated', format: 'money' },
                    { title: 'Status', key: 'status', format: 'status' }
                ],
                load: allReceipts
            },
            {
                key: 'arrears',
                title: 'Arrears',
                columns: [
                    { title: 'Scheme', key: 'schemeNumber' },
                    { title: 'Name', key: 'schemeName' },
                    { title: 'Policyholder', key: 'policyholderName' },
                    { title: 'Bills overdue', key: 'billsOverdue' },
                    { title: 'Overdue', key: 'amountDue', format: 'money' },
                    { title: 'Oldest due', key: 'oldestDueDate', format: 'date' },
                    { title: 'Days overdue', key: 'daysOverdue' }
                ],
                load: () => all('/arrears')
            }
        ]
    },
    {
        key: 'reinsurance-reports',
        title: 'Reinsurance Reports',
        area: 'Reporting',
        to: '/reporting/reinsurance',
        summary: 'Cessions by life and by scheme, and the treaties set up.',
        kind: 'report',
        reports: [
            {
                key: 'cessions',
                title: 'Cessions by life',
                columns: [
                    { title: 'Scheme', key: 'schemeNumber' },
                    { title: 'Member', key: 'memberNumber' },
                    { title: 'Name', key: 'name' },
                    { title: 'Sum assured', key: 'sumAssured', format: 'money' },
                    { title: 'Retained', key: 'retained', format: 'money' },
                    { title: 'Ceded', key: 'ceded', format: 'money' },
                    { title: 'Ceded premium', key: 'cededPremium', format: 'money' }
                ],
                load: async () => (await cessions(today())).filter((c) => c.ceded > 0)
            },
            {
                key: 'by-scheme',
                title: 'Cessions by scheme',
                columns: [
                    { title: 'Scheme', key: 'group' },
                    { title: 'Lives', key: 'count' },
                    { title: 'Sum assured', key: 'sumAssured', format: 'money' },
                    { title: 'Retained', key: 'retained', format: 'money' },
                    { title: 'Ceded', key: 'ceded', format: 'money' },
                    { title: 'Ceded premium', key: 'cededPremium', format: 'money' }
                ],
                load: async () => groupBy(await cessions(today()), (c) => c.schemeNumber, ['sumAssured', 'retained', 'ceded', 'cededPremium'])
            },
            {
                key: 'treaties',
                title: 'Treaties',
                columns: [
                    { title: 'Treaty', key: 'name' },
                    { title: 'Type', key: 'treatyType', format: 'title' },
                    { title: 'Reinsurer', key: 'reinsurer' },
                    { title: 'From', key: 'startDate', format: 'date' },
                    { title: 'To', key: 'endDate', format: 'date' },
                    { title: 'Status', key: 'status', format: 'status' }
                ],
                load: () => records('treaties', false)
            }
        ]
    },
    {
        key: 'actuarial-reports',
        title: 'Actuarial Reports',
        area: 'Reporting',
        to: '/reporting/actuarial',
        summary: 'Age profile of lives covered, sums assured by age band, and loss ratios by scheme.',
        kind: 'report',
        reports: [
            {
                key: 'age-profile',
                title: 'Age profile of main lives',
                columns: [
                    { title: 'Age band', key: 'group' },
                    { title: 'Lives', key: 'count' },
                    { title: 'Sum assured', key: 'sumAssured', format: 'money' },
                    { title: 'Annual premium', key: 'annualPremium', format: 'money' }
                ],
                load: async () => groupBy((await coverInForce(today())).filter((c) => !c.dependantId && c.benefitType === 'GLA'), (c) => band(c.age), ['sumAssured', 'annualPremium'])
            },
            {
                key: 'benefits',
                title: 'Sum assured by benefit',
                columns: [
                    { title: 'Benefit', key: 'group' },
                    { title: 'Lives', key: 'count' },
                    { title: 'Sum assured', key: 'sumAssured', format: 'money' },
                    { title: 'Annual premium', key: 'annualPremium', format: 'money' }
                ],
                load: async () => groupBy(await coverInForce(today()), (c) => `${c.benefitType}${c.dependantId ? ' (dependants)' : ''}`, ['sumAssured', 'annualPremium'])
            },
            {
                key: 'loss-ratio',
                title: `Loss ratio by scheme ${thisYear()}`,
                columns: [
                    { title: 'Scheme', key: 'schemeNumber' },
                    { title: 'Name', key: 'name' },
                    { title: 'Premium billed', key: 'premium', format: 'money' },
                    { title: 'Claims incurred', key: 'claims', format: 'money' },
                    { title: 'Loss ratio %', key: 'lossRatio' }
                ],
                load: async () => {
                    const y = thisYear();
                    const bills = (await allBills()).filter((b) => String(b.periodFrom).startsWith(y));
                    const claims = (await all('/claims')).filter((c) => String(c.eventDate).startsWith(y) && !['REJECTED', 'WITHDRAWN'].includes(c.status));
                    return (await all('/schemes')).map((s) => {
                        const premium = sum(bills.filter((b) => b.schemeId === s.id), 'total');
                        const incurred = sum(claims.filter((c) => c.schemeId === s.id), 'netPayable');
                        return { ...s, premium, claims: incurred, lossRatio: premium ? r2((incurred / premium) * 100) : 0 };
                    });
                }
            }
        ]
    }
];

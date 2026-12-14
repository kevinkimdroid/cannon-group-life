// Group Life figures that several modules and reports work from.
import { builtIn } from '@/services/grouplife/local';
import { all, allMembers } from './fields';
import { ageAt } from '@/services/grouplife/local/store';

/** Records of another module (e.g. the treaty set-up), active ones only. */
export async function records(key: string, activeOnly = true): Promise<any[]> {
    const rows: any[] = ((await builtIn.get(`/modules/${key}`)) as any[]) || [];
    return activeOnly ? rows.filter((r) => r.status === 'ACTIVE') : rows;
}

export async function allBills(issuedOnly = true) {
    const out: any[] = [];
    for (const s of await all('/schemes')) {
        for (const b of await all(`/schemes/${s.id}/bills`)) {
            if (issuedOnly && (b.status === 'DRAFT' || b.status === 'CANCELLED')) continue;
            out.push({ ...b, schemeNumber: s.schemeNumber, schemeName: s.name, productId: s.productId });
        }
    }
    return out;
}

export async function allReceipts() {
    const out: any[] = [];
    for (const s of await all('/schemes')) {
        for (const r of await all(`/schemes/${s.id}/receipts`)) {
            const allocated = Math.round((r.allocations || []).reduce((t: number, a: any) => t + Number(a.amount || 0), 0) * 100) / 100;
            out.push({ ...r, schemeNumber: s.schemeNumber, schemeName: s.name, allocated, unallocated: Math.round((Number(r.amount) - allocated) * 100) / 100 });
        }
    }
    return out;
}

/** Every cover line in force on a date, with its member and scheme. */
export async function coverInForce(onDate: string) {
    const out: any[] = [];
    for (const m of await allMembers()) {
        if (m.status !== 'ACTIVE' && !(m.exitedOn && m.exitedOn > onDate)) continue;
        for (const c of m.cover || []) {
            if (c.from && c.from > onDate) continue;
            if (c.to && c.to < onDate) continue;
            out.push({ ...c, member: m, age: m.dateOfBirth ? ageAt(m.dateOfBirth, onDate) : null });
        }
    }
    return out;
}

/** Retention and quota share from the treaty set-up; 5,000,000 retained when none is set up. */
export async function retention() {
    const t = (await records('treaty-setups'))[0];
    return { retention: Number(t?.retentionLimit ?? 5000000), treaty: t?.treatyName || 'Default surplus treaty', reinsurer: t?.reinsurer || '—', riRate: Number(t?.riRatePerMille ?? 0) };
}

/** Each main life's sum assured split into retained and ceded, with the ceded premium. */
export async function cessions(onDate: string) {
    const r = await retention();
    const lines = (await coverInForce(onDate)).filter((c) => !c.dependantId);
    return lines.map((c) => {
        const sa = Number(c.sumAssured || 0);
        const ceded = Math.max(0, sa - r.retention);
        const share = sa ? ceded / sa : 0;
        const premium = Number(c.annualPremium || 0);
        return {
            schemeNumber: c.member.scheme.schemeNumber,
            memberNumber: c.member.memberNumber,
            name: c.member.name,
            benefit: c.benefitType || c.benefitCode,
            sumAssured: sa,
            retained: sa - ceded,
            ceded,
            premium,
            cededPremium: r.riRate ? Math.round((ceded * r.riRate) / 10) / 100 : Math.round(premium * share * 100) / 100,
            treaty: r.treaty,
            reinsurer: r.reinsurer
        };
    });
}

export const sum = (rows: any[], key: string) => Math.round(rows.reduce((s, r) => s + Number(r[key] || 0), 0) * 100) / 100;

/** Whole days from a to b. */
export const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

// Group Life lists that module forms pick from (schemes, members...), loaded on demand.
import { reactive } from 'vue';
import { gl, rowsOf } from '@/services/grouplife/api';
import type { Option } from '@/services/grouplife/forms';
import type { LookupName } from './types';

export const lk = reactive<Record<LookupName, Option[]>>({
    schemes: [],
    products: [],
    policyholders: [],
    members: [],
    coinsurers: [],
    claims: [],
    medicalProviders: [],
    dependantTypes: []
});

async function rows(path: string) {
    return rowsOf(await gl.get(path, { page: 0, size: 1000 }).catch(() => []));
}

const loaders: Record<LookupName, () => Promise<Option[]>> = {
    schemes: async () => (await rows('/schemes')).map((s: any) => ({ title: `${s.schemeNumber} – ${s.name}`, value: s.id })),
    products: async () => (await rows('/products')).map((p: any) => ({ title: `${p.code} – ${p.name}`, value: p.id })),
    policyholders: async () => (await rows('/policyholders')).map((p: any) => ({ title: p.name, value: p.id })),
    members: async () => {
        const out: Option[] = [];
        for (const s of await rows('/schemes')) {
            for (const m of await rows(`/schemes/${s.id}/members`)) out.push({ title: `${m.memberNumber} – ${m.name} (${s.schemeNumber})`, value: m.id });
        }
        return out;
    },
    coinsurers: async () => (await rows('/coinsurers')).map((c: any) => ({ title: c.name, value: c.id })),
    claims: async () => (await rows('/claims')).map((c: any) => ({ title: `${c.claimNumber} – ${c.personName}`, value: c.id })),
    medicalProviders: async () => (await rows('/medical-providers')).map((p: any) => ({ title: p.name, value: p.id })),
    dependantTypes: async () => (await rows('/dependant-types')).map((d: any) => ({ title: d.name, value: d.id }))
};

export async function loadLookups(names: LookupName[] = []) {
    await Promise.all(names.map(async (n) => (lk[n] = await loaders[n]())));
}

/** The label of a looked-up value, for tables. */
export function lookupTitle(name: LookupName, value: any): string {
    return lk[name].find((o) => o.value === value)?.title || '';
}

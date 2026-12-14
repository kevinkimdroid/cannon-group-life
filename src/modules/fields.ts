// Short helpers for writing module forms.
import type { GlField, Option } from '@/services/grouplife/forms';
import { opts } from '@/services/grouplife/process';
import { gl, rowsOf } from '@/services/grouplife/api';
import { lk } from './lookups';
import type { LookupName } from './types';

type O = Partial<GlField>;
export const text = (key: string, label: string, o: O = {}): GlField => ({ key, label, ...o });
export const need = (key: string, label: string, o: O = {}): GlField => ({ key, label, required: true, ...o });
export const num = (key: string, label: string, o: O = {}): GlField => ({ key, label, type: 'number', min: 0, ...o });
export const money = num;
export const pct = (key: string, label: string, o: O = {}): GlField => ({ key, label, type: 'number', min: 0, max: 100, ...o });
export const date = (key: string, label: string, o: O = {}): GlField => ({ key, label, type: 'date', ...o });
export const note = (key: string, label: string, o: O = {}): GlField => ({ key, label, type: 'textarea', ...o });
export const yes = (key: string, label: string, o: O = {}): GlField => ({ key, label, type: 'checkbox', ...o });
export const pick = (key: string, label: string, codes: string[], o: O = {}): GlField => ({ key, label, type: 'select', items: opts(...codes), ...o });
export const many = (key: string, label: string, codes: string[], o: O = {}): GlField => ({ key, label, type: 'multiselect', items: opts(...codes), ...o });
/** A select over a Group Life list (schemes, members...). The page loads it when it opens. */
export const from = (key: string, label: string, list: LookupName, o: O = {}): GlField => ({ key, label, type: 'select', items: () => lk[list] as Option[], ...o });
/** A select over another module's records (e.g. treaty set-ups pick a treaty). */
export const ref = (key: string, label: string, items: () => Option[], o: O = {}): GlField => ({ key, label, type: 'select', items, ...o });
export const rows = (key: string, label: string, columns: GlField[], o: O = {}): GlField => ({ key, label, type: 'rows', columns, ...o });

export const CURRENCIES = ['KES', 'USD', 'UGX', 'TZS'];
export const FREQ = ['MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'ANNUAL'];

/** Every row of a Group Life list, paged or not. */
export async function all(path: string, query: Record<string, any> = {}): Promise<any[]> {
    return rowsOf(await gl.get(path, { page: 0, size: 5000, ...query }));
}

/** Members of every scheme, each with its scheme. */
export async function allMembers() {
    const out: any[] = [];
    for (const s of await all('/schemes')) for (const m of await all(`/schemes/${s.id}/members`)) out.push({ ...m, scheme: s });
    return out;
}

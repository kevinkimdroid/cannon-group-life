// Storage for the built-in Group Life service: records kept in this browser's localStorage.
// Every record has an id that is unique across all kinds, so a path like /members/{id} finds it
// wherever it was created. Child collections are keyed by their parent's id.
import { useAuthStore } from '@/stores/sys-auth/authenticate';
import { ApiProblem } from '../problem';

export type Rec = Record<string, any> & { id: string; _kind: string; _parent: string };

type Db = { version: number; seq: Record<string, number>; recs: Record<string, Rec>; kids: Record<string, string[]> };

const KEY = 'gl.local.v1';
const VERSION = 1;

let db: Db = load();

function blank(): Db {
    return { version: VERSION, seq: {}, recs: {}, kids: {} };
}

function load(): Db {
    try {
        const d = JSON.parse(localStorage.getItem(KEY) || 'null');
        return d && d.version === VERSION ? d : blank();
    } catch {
        return blank();
    }
}

export function save() {
    localStorage.setItem(KEY, JSON.stringify(db));
}

export function isEmpty() {
    return Object.keys(db.recs).length === 0;
}

export function wipe() {
    db = blank();
    save();
}

// ---------- People and time ----------
export function me(): string {
    try {
        const u = useAuthStore().user;
        return String(u?.user?.userFullName || u?.user?.userName || u?.user?.userId || 'staff');
    } catch {
        return 'staff';
    }
}

export const today = () => new Date().toISOString().slice(0, 10);
export const now = () => new Date().toISOString();

export function addDays(date: string, days: number): string {
    const d = new Date(`${date}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
}

export function addMonths(date: string, months: number): string {
    const d = new Date(`${date}T00:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() + months);
    return d.toISOString().slice(0, 10);
}

/** Age on a date: last birthday, or next birthday when the product says so. */
export function ageAt(dob: string, on: string, basis?: string): number {
    if (!dob) return 0;
    const b = new Date(`${dob}T00:00:00Z`);
    const d = new Date(`${on}T00:00:00Z`);
    let age = d.getUTCFullYear() - b.getUTCFullYear();
    if (d.getUTCMonth() < b.getUTCMonth() || (d.getUTCMonth() === b.getUTCMonth() && d.getUTCDate() < b.getUTCDate())) age--;
    return basis === 'AGE_NEXT_BIRTHDAY' ? age + 1 : age;
}

export const round2 = (n: number) => Math.round((Number(n) || 0) * 100) / 100;

// ---------- Errors ----------
export function problem(status: number, code: string, detail: string, errors?: { field: string; message: string }[]): never {
    throw new ApiProblem(status, { status, code, title: code, detail, errors });
}

export const notFound = (): never => problem(404, 'not-found', 'This record does not exist.');

// ---------- Records ----------
const PREFIX: Record<string, string> = {};
function prefixOf(kind: string) {
    if (!PREFIX[kind]) PREFIX[kind] = kind.replace(/[^a-z]/g, '').slice(0, 3) || 'rec';
    return PREFIX[kind];
}

export function nextSeq(name: string): number {
    db.seq[name] = (db.seq[name] || 0) + 1;
    return db.seq[name];
}

/** A business number such as GL/000001. */
export const nextNumber = (prefix: string, width = 6) => `${prefix}${String(nextSeq(`no:${prefix}`)).padStart(width, '0')}`;

const kidKey = (parent: string, kind: string) => `${parent}:${kind}`;

export function create(parent: string, kind: string, data: Record<string, any>): Rec {
    // One sequence for all kinds, so ids never collide even when two kinds share a prefix.
    const id = `${prefixOf(kind)}-${nextSeq('id')}`;
    const rec: Rec = { ...data, id, _kind: kind, _parent: parent, createdAt: data.createdAt || now(), createdBy: data.createdBy || me() };
    db.recs[id] = rec;
    (db.kids[kidKey(parent, kind)] ||= []).push(id);
    return rec;
}

export const find = (id: string): Rec | undefined => db.recs[id];

export function get(id: string, kind?: string): Rec {
    const r = db.recs[id];
    if (!r || (kind && r._kind !== kind)) notFound();
    return r as Rec;
}

export function list(parent: string, kind: string): Rec[] {
    return (db.kids[kidKey(parent, kind)] || []).map((id) => db.recs[id]).filter(Boolean);
}

export function all(kind: string): Rec[] {
    return Object.keys(db.recs)
        .map((id: string) => db.recs[id])
        .filter((r: Rec) => r._kind === kind);
}

export function remove(id: string) {
    const r = db.recs[id];
    if (!r) return;
    const key = kidKey(r._parent, r._kind);
    db.kids[key] = (db.kids[key] || []).filter((x) => x !== id);
    Object.keys(db.kids)
        .filter((k) => k.startsWith(`${id}:`))
        .forEach((k) => {
            db.kids[k].forEach(remove);
            delete db.kids[k];
        });
    delete db.recs[id];
}

export function childKinds(id: string): string[] {
    return Object.keys(db.kids)
        .filter((k) => k.startsWith(`${id}:`))
        .map((k) => k.slice(id.length + 1));
}

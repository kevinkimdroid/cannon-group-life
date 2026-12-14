// The built-in Group Life service. It answers the same paths as the Group Life API
// (/grouplife/api/v1) inside this app, so the screens work with no extra server.
// Data is kept in this browser (localStorage). Set VITE_GROUPLIFE_API_URL to use a real server.
import { all, addDays, addMonths, create, find, get, isEmpty, list, me, nextNumber, now, problem, remove, round2, save, today, wipe, type Rec } from './store';
import {
    account,
    allocate,
    applyEndorsement,
    arrears,
    decide,
    exitOnDeath,
    onDecision,
    personName,
    proRata,
    rateFor,
    recomputeEndorsement,
    refreshClaim,
    refreshMember,
    registerClaim,
    requestApproval,
    runBilling,
    sharesOf,
    computeCover,
    annualPremiumOf
} from './domain';
import { seed } from './seed';

type Query = Record<string, any>;
type Ctx = { method: string; m: string[]; q: Query; body: any; form?: FormData };
type Handler = (c: Ctx) => any | Promise<any>;

// ---------- Output ----------
const EMBED: Record<string, string[]> = {
    products: ['benefits'],
    benefits: ['rate-tables'],
    categories: ['benefits'],
    endorsements: ['items'],
    claims: ['items', 'requirements', 'payees'],
    'medical-cases': ['requirements']
};
const HIDDEN = new Set(['lines', 'personKey', 'validRows', 'errorRows', 'finalStatus', 'readyAt']);
const camel = (s: string) => s.replace(/-([a-z])/g, (_x, c) => c.toUpperCase());

function out(r: Rec | undefined): any {
    if (!r) return null;
    const o: Record<string, any> = {};
    // Menu-module records are entered by users and returned whole; HIDDEN is for Group Life's own internals.
    const hide = String(r._kind).startsWith('modules/') ? new Set<string>() : HIDDEN;
    for (const k of Object.keys(r)) if (!k.startsWith('_') && !hide.has(k)) o[k] = r[k];
    for (const kind of EMBED[r._kind] || []) o[camel(kind)] = list(r.id, kind).map(out);
    return JSON.parse(JSON.stringify(o));
}

const SKIP = new Set(['page', 'size', 'sort', 'q', 'scope', 'asOf']);

function paged(rows: any[], q: Query, newestFirst = true) {
    let r = rows.slice();
    for (const [k, v] of Object.entries(q)) {
        if (SKIP.has(k) || v === undefined || v === null || v === '') continue;
        const want = (Array.isArray(v) ? v : [v]).map(String);
        r = r.filter((x) => x[k] === undefined || want.includes(String(x[k])));
    }
    if (q.q) {
        const s = String(q.q).toLowerCase();
        r = r.filter((x) => ['name', 'surname', 'otherNames', 'memberNumber', 'staffNumber', 'loanNumber', 'code', 'schemeNumber', 'claimNumber'].some((k) => String(x[k] ?? '').toLowerCase().includes(s)));
    }
    if (newestFirst) r.reverse();
    const content = r.map((x) => (x._kind ? out(x) : x));
    if (q.page === undefined) return content;
    const page = Number(q.page) || 0;
    const size = Number(q.size) || 20;
    return { content: content.slice(page * size, page * size + size), page, size, totalElements: content.length, totalPages: Math.max(1, Math.ceil(content.length / size)) };
}

const need = (body: any, ...keys: string[]) => {
    const errors = keys.filter((k) => body?.[k] === undefined || body[k] === null || body[k] === '').map((k) => ({ field: k, message: 'Required' }));
    if (errors.length) problem(400, 'validation', 'Some fields need attention.', errors);
};

// ---------- Decision rules for each approval type ----------
onDecision('PRODUCT_ACTIVATION', (p, ok) => {
    if (!ok) return;
    list(p.id, 'benefits').forEach((b) => list(b.id, 'rate-tables').forEach((t) => t.status === 'DRAFT' && (t.status = 'APPROVED')));
    p.activatedOn = today();
});
onDecision('RATE_TABLE', (t, ok) => {
    if (!ok) return;
    const b = get(t._parent);
    list(b.id, 'rate-tables').forEach((x) => x.id !== t.id && x.status === 'APPROVED' && (x.dependantTypeId || null) === (t.dependantTypeId || null) && (x.status = 'SUPERSEDED'));
});
onDecision('RATE_OVERRIDE', (cb, ok) => {
    cb.status = 'ACTIVE';
    if (cb.rateOverride) cb.rateOverride.status = ok ? 'APPROVED' : 'REJECTED';
});
['CLAIM_VALIDITY', 'CLAIM_TERMS'].forEach((t) => onDecision(t, (r, ok) => ok && (r.approvedOn = today())));
onDecision('SCHEME_ACTIVATION', (s, ok) => {
    if (ok) s.activatedOn = today();
});
onDecision('SCHEME_LAPSE', (l, ok) => {
    if (!ok) return;
    const s = get(l.schemeId);
    s.status = 'LAPSED';
    s.lapsedOn = account(s).overdueBills.map((b: any) => b.dueDate).sort()[0] || today();
    list(s.id, 'bills').forEach((b) => b.status === 'DRAFT' && (b.status = 'CANCELLED'));
});
onDecision('ENDORSEMENT', (e, ok) => {
    if (ok) applyEndorsement(e);
});
onDecision('CENSUS_IMPORT', (c, ok) => {
    if (!ok) return;
    c.status = 'APPLYING';
    c.readyAt = Date.now() + 2500;
});
onDecision('UNDERWRITING_DECISION', (mc, ok) => {
    mc.decision.status = ok ? 'APPROVED' : 'REJECTED';
    if (!ok) return;
    mc.decision.decidedOn = today();
    mc.decision.checker = me();
    const m = get(mc.memberId);
    m.underwriting = { ...mc.decision };
    refreshMember(m, today());
});
onDecision('LEADER_DECISION', (d, ok) => {
    if (!ok) return;
    const m = get(d.memberId);
    m.underwriting = { outcome: d.outcome, grantedSumAssured: d.grantedSumAssured, loadingBasis: d.loadingBasis, loadingValue: d.loadingValue, exclusion: d.exclusion };
    refreshMember(m, today());
});
onDecision('RECEIPT_REVERSAL', (r, ok) => {
    if (!ok) return;
    for (const a of r.allocations || []) {
        const b = find(a.billId);
        if (!b) continue;
        b.amountAllocated = round2(b.amountAllocated - a.amount);
        b.status = b.amountAllocated <= 0 ? 'ISSUED' : 'PART_PAID';
    }
    r.reversedAt = now();
    allocate(get(r.schemeId));
});
onDecision('LEADER_REMITTANCE_REVERSAL', (r, ok) => ok && (r.reversedAt = now()));
onDecision('CLAIM_APPROVAL', (c, ok) => {
    if (!ok) {
        c.status = 'ASSESSED';
        return;
    }
    c.approvedBy = me();
    c.approvedOn = today();
    list(c.id, 'payees').forEach((p) => (p.paidAt = now()));
    const ttd = list(c.id, 'items').find((i) => i.benefitType === 'TTD');
    if (ttd) c.instalments = [{ number: 1, dueDate: today(), amount: ttd.instalmentAmount || c.netPayable, paidAt: now() }];
    exitOnDeath(c);
});
onDecision('COINSURANCE_SETTLEMENT', (s, ok) => ok && (s.paidAt = now()));

// ---------- Routes ----------
const ID = '([^/]+)';
const routes: [string, RegExp, Handler][] = [];
const on = (method: string, pattern: string, h: Handler) => routes.push([method, new RegExp(`^${pattern.replace(/:id/g, ID)}$`), h]);

// Approvals inbox
on('GET', '/approvals', ({ q }) => {
    const scope = q.scope || 'TO_DECIDE';
    const pending = list('', 'approvals').filter((a) => a.status === 'PENDING');
    // Built-in mode lets one person try the whole process, so their own requests are decidable too.
    const rows = scope === 'MADE_BY_ME' ? pending.filter((a) => a.maker === me()) : pending;
    return paged(rows, { page: q.page, size: q.size }, false);
});
on('POST', '/approvals/:id/approve', ({ m, body }) => decide(m[1], true, body));
on('POST', '/approvals/:id/reject', ({ m, body }) => {
    need(body, 'reason');
    return decide(m[1], false, body);
});

// Products
on('POST', '/products', ({ body }) => {
    need(body, 'code', 'name', 'currency', 'ageBasis');
    if (all('products').some((p) => p.code === body.code)) problem(409, 'duplicate-code', 'A product with this code already exists.', [{ field: 'code', message: 'Already used' }]);
    return out(create('', 'products', { ...body, status: 'DRAFT' }));
});
on('POST', '/products/:id/benefits', ({ m, body }) => {
    const p = get(m[1], 'products');
    if (p.status !== 'DRAFT') problem(409, 'product-not-draft', 'Benefits can be changed only on a draft product.');
    need(body, 'benefitType', 'role');
    if (body.role === 'MAIN' && list(p.id, 'benefits').some((b) => b.role === 'MAIN')) problem(422, 'main-benefit-exists', 'This product already has a main benefit.', [{ field: 'role', message: 'Only one main benefit' }]);
    create(p.id, 'benefits', { ...body, dependantCover: [] });
    return out(p);
});
on('DELETE', '/products/:id/benefits/:id', ({ m }) => {
    const p = get(m[1], 'products');
    if (p.status !== 'DRAFT') problem(409, 'product-not-draft', 'Benefits can be changed only on a draft product.');
    remove(m[2]);
    return out(p);
});
on('PUT', '/products/:id/benefits/:id/dependant-cover', ({ m, body }) => {
    const p = get(m[1], 'products');
    const b = get(m[2], 'benefits');
    b.dependantCover = (Array.isArray(body) ? body : []).map((r: any) => ({ ...r, dependantTypeName: find(r.dependantTypeId)?.name }));
    return out(p);
});
on('POST', '/products/:id/benefits/:id/rate-tables', ({ m, body }) => {
    const p = get(m[1], 'products');
    const b = get(m[2], 'benefits');
    need(body, 'effectiveFrom', 'unit', 'ratingBasis');
    const rows = body.rows || [];
    if (!rows.length) problem(400, 'validation', 'Give at least one rate.', [{ field: 'rows', message: 'At least one row' }]);
    if (body.ratingBasis === 'AGE_BANDED') {
        const dt = body.dependantTypeId ? find(body.dependantTypeId) : null;
        const lo = Number(dt ? dt.minAge : b.minEntryAge);
        const hi = Number(dt ? dt.maxAge : b.maxCoverAge);
        const groups = new Map<string, any[]>();
        rows.forEach((r: any) => {
            const k = `${body.genderRated ? r.gender : ''}|${body.sumAssuredBanded ? r.sumAssuredUpTo ?? '' : ''}`;
            groups.set(k, [...(groups.get(k) || []), r]);
        });
        for (const g of groups.values()) {
            const sorted = g.map((r) => [Number(r.ageFrom), Number(r.ageTo)]).sort((a, c) => a[0] - c[0]);
            let next = lo;
            for (const [f, t] of sorted) {
                if (f !== next || t < f) problem(422, 'invalid-rate-table', `Rows must cover every age from ${lo} to ${hi} with no gaps or overlaps (check age ${next}).`);
                next = t + 1;
            }
            if (next - 1 !== hi) problem(422, 'invalid-rate-table', `Rows must run up to age ${hi}; they stop at ${next - 1}.`);
        }
    }
    const version = list(b.id, 'rate-tables').filter((t) => (t.dependantTypeId || null) === (body.dependantTypeId || null)).length + 1;
    const t = create(b.id, 'rate-tables', { ...body, benefitId: b.id, productId: p.id, version, status: 'DRAFT' });
    return out(t);
});
on('GET', '/products/:id/benefits/:id/rate', ({ m, q }) => {
    get(m[1], 'products');
    const b = get(m[2], 'benefits');
    const r = rateFor(b, q.dependantTypeId || null, Number(q.age), q.gender || null, q.sumAssured ? Number(q.sumAssured) : null, q.onDate || today());
    if (!r) problem(404, 'no-rate', 'No approved rate covers this age, gender and sum assured on that date.');
    return r;
});
on('POST', '/products/:id/benefits/:id/rate-tables/:id/approval-requests', ({ m }) => {
    const t = get(m[3], 'rate-tables');
    if (t.status !== 'DRAFT') problem(409, 'not-draft', 'Only a draft table can be sent for approval.');
    return requestApproval('RATE_TABLE', t, { subjectId: m[1], summary: `Rate table v${t.version} for ${get(m[2]).benefitType}`, pending: 'PENDING_APPROVAL', onReject: 'DRAFT' });
});
on('DELETE', '/products/:id/benefits/:id/rate-tables/:id', ({ m }) => {
    const t = get(m[3], 'rate-tables');
    if (t.status !== 'DRAFT') problem(409, 'not-draft', 'Only a draft table can be deleted.');
    remove(t.id);
    return null;
});
on('POST', '/products/:id/activation-requests', ({ m }) => {
    const p = get(m[1], 'products');
    if (p.status !== 'DRAFT') problem(409, 'not-draft', 'Only a draft product can be submitted.');
    const benefits = list(p.id, 'benefits');
    if (benefits.filter((b) => b.role === 'MAIN').length !== 1) problem(422, 'needs-one-main-benefit', 'A product needs exactly one main benefit.');
    for (const b of benefits) {
        const covers = [null, ...(b.dependantCover || []).map((c: any) => c.dependantTypeId)];
        for (const dt of covers) if (!list(b.id, 'rate-tables').some((t) => (t.dependantTypeId || null) === dt)) problem(422, 'cover-without-rate-table', 'Every cover needs a rate table.');
    }
    return requestApproval('PRODUCT_ACTIVATION', p, { summary: `Activate product ${p.code} – ${p.name}`, pending: 'PENDING_ACTIVATION', onApprove: 'ACTIVE', onReject: 'DRAFT' });
});
['claim-validity', 'claim-terms'].forEach((kind) => {
    on('POST', `/products/:id/benefits/:id/${kind}`, ({ m, body }) => {
        const p = get(m[1], 'products');
        const b = get(m[2], 'benefits');
        const r = create(p.id, kind, { ...body, benefitId: b.id, status: 'PENDING_APPROVAL' });
        return requestApproval(kind === 'claim-validity' ? 'CLAIM_VALIDITY' : 'CLAIM_TERMS', r, { subjectId: p.id, summary: `${kind === 'claim-validity' ? 'Claim validity' : 'Claim terms'} for ${b.benefitType} on ${p.code}` });
    });
});

// Dependant types, coinsurers, medical requirement types: draft, then activation by a second person.
const ACTIVATION: Record<string, string> = {
    'dependant-types': 'DEPENDANT_TYPE_ACTIVATION',
    coinsurers: 'COINSURER_ACTIVATION',
    'medical-requirement-types': 'MEDICAL_REQUIREMENT_TYPE_ACTIVATION'
};
Object.keys(ACTIVATION).forEach((kind: string) => {
    const type = ACTIVATION[kind];
    on('POST', `/${kind}`, ({ body }) => out(create('', kind, { ...body, status: 'DRAFT' })));
    on('POST', `/${kind}/:id/activation-requests`, ({ m }) => {
        const r = get(m[1], kind);
        if (r.status !== 'DRAFT') problem(409, 'not-draft', 'Only a draft can be submitted for activation.');
        return requestApproval(type, r, { summary: `Activate ${r.name || r.code}`, pending: 'PENDING_ACTIVATION', onApprove: 'ACTIVE', onReject: 'DRAFT' });
    });
});

// Policyholders and schemes
on('POST', '/policyholders', ({ body }) => {
    need(body, 'name', 'type');
    return out(create('', 'policyholders', { ...body, status: 'ACTIVE' }));
});
on('GET', '/schemes', ({ q }) => paged(all('schemes'), q));
on('POST', '/schemes', ({ body }) => {
    need(body, 'policyholderId', 'productId', 'name', 'commencementDate');
    const p = get(body.productId, 'products');
    if (p.status !== 'ACTIVE') problem(422, 'product-not-active', 'A scheme needs an active product.', [{ field: 'productId', message: 'Not active' }]);
    const ph = get(body.policyholderId, 'policyholders');
    return out(
        create('', 'schemes', {
            billingFrequency: 'MONTHLY',
            graceDays: 30,
            medicalLapseDays: 90,
            coinsuranceRole: 'NONE',
            ...body,
            schemeNumber: nextNumber('GL/', 6),
            policyholderName: ph.name,
            productName: p.name,
            currency: p.currency,
            creditLife: ph.type === 'LENDER',
            anniversaryDate: addDays(addMonths(body.commencementDate, 12), -1),
            status: 'DRAFT'
        })
    );
});
on('POST', '/schemes/:id/categories', ({ m, body }) => {
    const s = get(m[1], 'schemes');
    if (s.status !== 'DRAFT') problem(409, 'scheme-not-draft', 'Categories can be changed only on a draft scheme.');
    need(body, 'code', 'name', 'saBasis');
    create(s.id, 'categories', { ...body, schemeId: s.id });
    return list(s.id, 'categories').map(out);
});
on('DELETE', '/schemes/:id/categories/:id', ({ m }) => {
    remove(m[2]);
    return list(m[1], 'categories').map(out);
});
on('POST', '/schemes/:id/categories/:id/benefits', ({ m, body }) => {
    const s = get(m[1], 'schemes');
    const cat = get(m[2], 'categories');
    const pb = get(body.productBenefitId, 'benefits');
    const { rateOverride, ...rest } = body;
    const cb = create(cat.id, 'benefits', { ...rest, benefitType: pb.benefitType, rateSource: rateOverride ? 'OVERRIDE' : 'TABLE', status: 'ACTIVE' });
    let r: any = {};
    if (rateOverride?.rate !== undefined && rateOverride?.rate !== null) {
        cb.rateOverride = { ...rateOverride, status: 'PENDING_APPROVAL' };
        r = requestApproval('RATE_OVERRIDE', cb, { subjectId: s.id, summary: `Rate override ${rateOverride.rate} ${rateOverride.unit} for ${pb.benefitType} on ${s.schemeNumber} ${cat.code}`, onApprove: 'ACTIVE', onReject: 'ACTIVE' });
    }
    const cats: any = list(s.id, 'categories').map(out);
    cats.approvalRequestId = r.approvalRequestId;
    return cats;
});
on('POST', '/schemes/:id/activation-requests', ({ m }) => {
    const s = get(m[1], 'schemes');
    if (s.status !== 'DRAFT') problem(409, 'not-draft', 'Only a draft scheme can be submitted.');
    const cats = list(s.id, 'categories');
    if (!cats.length) problem(422, 'no-categories', 'Add at least one category.');
    const mandatory = list(s.productId, 'benefits').filter((b) => b.mandatory || b.role === 'MAIN');
    const bad = cats.find((c) => mandatory.some((mb) => !list(c.id, 'benefits').some((cb) => cb.productBenefitId === mb.id)));
    if (bad) problem(422, 'category-missing-benefits', `Category ${bad.code} needs the main benefit and every mandatory benefit.`);
    return requestApproval('SCHEME_ACTIVATION', s, { summary: `Activate scheme ${s.schemeNumber} – ${s.name}`, pending: 'PENDING_ACTIVATION', onApprove: 'ACTIVE', onReject: 'DRAFT' });
});
on('POST', '/schemes/:id/lapse-requests', ({ m, body }) => {
    const s = get(m[1], 'schemes');
    need(body, 'reason');
    if (s.status !== 'ACTIVE') problem(409, 'scheme-not-active', 'Only an active scheme can lapse.');
    if (!account(s).inArrears) problem(422, 'not-in-arrears', 'The scheme is not in arrears.');
    const l = create(s.id, 'lapse-requests', { ...body, schemeId: s.id, status: 'PENDING_APPROVAL', submittedAt: now() });
    return requestApproval('SCHEME_LAPSE', l, { subjectId: s.id, summary: `Lapse ${s.schemeNumber} for arrears: ${body.reason}` });
});

// Members, persons and endorsements
on('GET', '/schemes/:id/members', ({ m, q }) => paged(list(m[1], 'members'), q, false));
on('POST', '/persons/lookups', ({ body }) => {
    need(body, 'idType', 'idNumber');
    const key = `${body.idType}:${String(body.idNumber).trim()}`;
    const ms = all('members').filter((x) => x.personKey === key);
    if (!ms.length) return { person: null, memberships: [] };
    const p = ms[0];
    return {
        person: { surname: p.surname, otherNames: p.otherNames, dateOfBirth: p.dateOfBirth, gender: p.gender, idType: p.idType, idNumberMasked: p.idNumberMasked },
        memberships: ms.map((x) => ({ memberId: x.id, memberNumber: x.memberNumber, schemeId: x.schemeId, schemeNumber: find(x.schemeId)?.schemeNumber, schemeName: find(x.schemeId)?.name, status: x.status }))
    };
});
on('POST', '/schemes/:id/endorsements', ({ m, body }) => {
    const s = get(m[1], 'schemes');
    need(body, 'effectiveDate');
    if (s.status !== 'ACTIVE') problem(409, 'scheme-not-active', 'Members can join only an active scheme.');
    if (body.effectiveDate < s.commencementDate) problem(422, 'before-commencement', 'The effective date is before the scheme commenced.', [{ field: 'effectiveDate', message: 'Before commencement' }]);
    if (list(s.id, 'endorsements').some((e) => ['DRAFT', 'PENDING_APPROVAL'].includes(e.status))) problem(409, 'endorsement-already-open', 'This scheme already has an open endorsement.');
    return out(create(s.id, 'endorsements', { schemeId: s.id, endorsementNumber: nextNumber('EN', 6), source: 'MANUAL', effectiveDate: body.effectiveDate, status: 'DRAFT', itemCount: 0, premiumAdjustment: 0 }));
});
function draftEndorsement(id: string) {
    const e = get(id, 'endorsements');
    if (e.status !== 'DRAFT') problem(409, 'endorsement-not-draft', 'Only a draft endorsement can be changed.');
    return e;
}
on('POST', '/endorsements/:id/joins', ({ m, body }) => {
    const e = draftEndorsement(m[1]);
    const s = get(e.schemeId);
    need(body, 'idType', 'idNumber', 'surname', 'otherNames', 'dateOfBirth', 'gender', 'categoryId');
    const key = `${body.idType}:${String(body.idNumber).trim()}`;
    if (list(s.id, 'members').some((x) => x.personKey === key && x.status !== 'EXITED')) problem(409, 'already-a-member', 'This person is already a member of this scheme.', [{ field: 'idNumber', message: 'Already a member' }]);
    // Price the join as the member would be covered.
    const trial = { ...body, schemeId: s.id, dependants: (body.dependants || []).map((d: any, i: number) => ({ ...d, id: `t${i}`, name: personName(d) })) } as Rec;
    const annual = annualPremiumOf(computeCover(trial, body.joinedOn || e.effectiveDate));
    create(e.id, 'items', {
        ...body,
        kind: 'JOIN',
        change: 'Join',
        idNumber: String(body.idNumber).trim(),
        name: personName(body),
        effectiveDate: body.joinedOn || e.effectiveDate,
        premiumAdjustment: proRata(annual, s, body.joinedOn || e.effectiveDate)
    });
    recomputeEndorsement(e);
    return out(e);
});
on('POST', '/endorsements/:id/exits', ({ m, body }) => {
    const e = draftEndorsement(m[1]);
    need(body, 'memberId', 'exitDate', 'reason');
    const mem = get(body.memberId, 'members');
    create(e.id, 'items', { ...body, kind: 'EXIT', change: `Exit (${String(body.reason).toLowerCase().replace(/_/g, ' ')})`, memberNumber: mem.memberNumber, staffNumber: mem.staffNumber, loanNumber: mem.loanNumber, name: mem.name, effectiveDate: body.exitDate, premiumAdjustment: -proRata(mem.annualPremium || 0, get(e.schemeId), body.exitDate) });
    recomputeEndorsement(e);
    return out(e);
});
on('POST', '/endorsements/:id/terms-changes', ({ m, body }) => {
    const e = draftEndorsement(m[1]);
    need(body, 'memberId', 'effectiveDate');
    const mem = get(body.memberId, 'members');
    const changed = { ...mem } as Rec;
    Object.keys(body).forEach((k: string) => {
        if (body[k] !== '' && body[k] !== null && body[k] !== undefined) changed[k] = body[k];
    });
    const diff = annualPremiumOf(computeCover(changed, body.effectiveDate)) - Number(mem.annualPremium || 0);
    const what = ['categoryId', 'annualSalary', 'grade', 'outstandingBalance'].filter((k) => body[k] !== undefined && body[k] !== null && body[k] !== '');
    create(e.id, 'items', { ...body, kind: 'TERMS_CHANGE', change: `Change: ${what.map((k) => (k === 'categoryId' ? 'category' : k.replace(/([A-Z])/g, ' $1').toLowerCase())).join(', ')}`, memberNumber: mem.memberNumber, staffNumber: mem.staffNumber, name: mem.name, premiumAdjustment: proRata(diff, get(e.schemeId), body.effectiveDate) });
    recomputeEndorsement(e);
    return out(e);
});
on('DELETE', '/endorsements/:id/items/:id', ({ m }) => {
    const e = draftEndorsement(m[1]);
    remove(m[2]);
    recomputeEndorsement(e);
    return out(e);
});
on('POST', '/endorsements/:id/submissions', ({ m }) => {
    const e = draftEndorsement(m[1]);
    if (!list(e.id, 'items').length) problem(422, 'endorsement-empty', 'Add at least one change first.');
    const s = get(e.schemeId);
    return requestApproval('ENDORSEMENT', e, { summary: `Endorsement ${e.endorsementNumber} on ${s.schemeNumber}: ${e.itemCount} change(s)`, pending: 'PENDING_APPROVAL', onApprove: 'APPLIED' });
});

// Census imports
const CENSUS_COLUMNS = ['id_type', 'id_number', 'surname', 'other_names', 'date_of_birth', 'gender', 'category'];
function realDate(s: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const t = Date.parse(`${s}T00:00:00Z`);
    return !isNaN(t) && new Date(t).toISOString().slice(0, 10) === s;
}
function parseCsv(text: string): string[][] {
    return text
        .replace(/\r/g, '')
        .split('\n')
        .filter((l) => l.trim())
        .map((l) => l.split(',').map((c) => c.trim().replace(/^"|"$/g, '')));
}
on('POST', '/schemes/:id/census-imports', async ({ m, form }) => {
    const s = get(m[1], 'schemes');
    if (s.status !== 'ACTIVE') problem(409, 'scheme-not-active', 'A census can be loaded only into an active scheme.');
    const file = form?.get('file') as File | null;
    const effectiveDate = String(form?.get('effectiveDate') || today());
    if (!file) problem(400, 'validation', 'Choose a CSV file.', [{ field: 'file', message: 'Required' }]);
    const rows = parseCsv(await (file as File).text());
    if (!rows.length) problem(422, 'census-empty', 'The file is empty.');
    const header = rows[0].map((h) => h.toLowerCase());
    const missing = CENSUS_COLUMNS.filter((c) => !header.includes(c));
    if (missing.length) problem(422, 'census-bad-header', `The header is missing: ${missing.join(', ')}.`);
    const cats = list(s.id, 'categories');
    const valid: any[] = [];
    const errs: any[] = [];
    rows.slice(1).forEach((cells, i) => {
        const r: Record<string, string> = {};
        header.forEach((h, j) => (r[h] = cells[j] || ''));
        const line = i + 2;
        const cat = cats.find((c) => c.code === r.category);
        const g = r.gender.toUpperCase();
        const problems = [
            ...CENSUS_COLUMNS.filter((c) => !r[c]).map((c) => `${c} is empty`),
            ...(r.category && !cat ? [`unknown category ${r.category}`] : []),
            ...(r.date_of_birth && !realDate(r.date_of_birth) ? ['date_of_birth is not a real YYYY-MM-DD date'] : []),
            ...(r.gender && !['F', 'M', 'FEMALE', 'MALE'].includes(g) ? ['gender must be F or M'] : []),
            ...(cat?.saBasis === 'SALARY_MULTIPLE' && !Number(r.annual_salary) ? ['annual_salary is needed for this category'] : [])
        ];
        if (problems.length) errs.push({ line, staffNumber: r.staff_number, loanNumber: r.loan_number, problem: problems.join('; ') });
        else
            valid.push({
                idType: r.id_type.toUpperCase(),
                idNumber: r.id_number,
                surname: r.surname,
                otherNames: r.other_names,
                dateOfBirth: r.date_of_birth,
                gender: g.startsWith('F') ? 'FEMALE' : 'MALE',
                categoryId: cat!.id,
                staffNumber: r.staff_number,
                annualSalary: r.annual_salary ? Number(r.annual_salary) : undefined,
                grade: r.grade || undefined,
                loanNumber: r.loan_number || undefined,
                loanAmount: r.loan_amount ? Number(r.loan_amount) : undefined,
                outstandingBalance: r.outstanding_balance ? Number(r.outstanding_balance) : undefined,
                joinedOn: r.joined_on || effectiveDate
            });
    });
    const premium = round2(valid.reduce((sum, v) => sum + proRata(annualPremiumOf(computeCover({ ...v, schemeId: s.id } as Rec, v.joinedOn)), s, v.joinedOn), 0));
    const c = create(s.id, 'census-imports', {
        schemeId: s.id,
        fileName: (file as File).name,
        effectiveDate,
        status: 'VALIDATING',
        readyAt: Date.now() + 2000,
        finalStatus: valid.length ? 'VALIDATED' : 'INVALID',
        rowCount: rows.length - 1,
        validCount: valid.length,
        errorCount: errs.length,
        premium,
        uploadedBy: me(),
        uploadedAt: now(),
        validRows: valid,
        errorRows: errs
    });
    return { id: c.id, status: c.status };
});
function settleCensus(c: Rec) {
    if (!c.readyAt || Date.now() < c.readyAt) return;
    delete c.readyAt;
    if (c.status === 'VALIDATING') c.status = c.finalStatus;
    else if (c.status === 'APPLYING') {
        const s = get(c.schemeId);
        const e = create(s.id, 'endorsements', { schemeId: s.id, endorsementNumber: nextNumber('EN', 6), source: 'CENSUS', effectiveDate: c.effectiveDate, status: 'PENDING_APPROVAL' });
        for (const v of c.validRows || []) create(e.id, 'items', { ...v, kind: 'JOIN', change: 'Join (census)', name: personName(v), effectiveDate: v.joinedOn, premiumAdjustment: proRata(annualPremiumOf(computeCover({ ...v, schemeId: s.id } as Rec, v.joinedOn)), s, v.joinedOn) });
        recomputeEndorsement(e);
        applyEndorsement(e);
        c.endorsementId = e.id;
        c.status = 'APPLIED';
    }
    save();
}
on('GET', '/census-imports/:id', ({ m }) => {
    const c = get(m[1], 'census-imports');
    settleCensus(c);
    return out(c);
});
on('GET', '/schemes/:id/census-imports', ({ m, q }) => {
    list(m[1], 'census-imports').forEach(settleCensus);
    return paged(list(m[1], 'census-imports'), q);
});
on('POST', '/census-imports/:id/submissions', ({ m }) => {
    const c = get(m[1], 'census-imports');
    if (c.status !== 'VALIDATED') problem(409, 'census-not-validated', 'Only a checked census can be submitted.');
    return requestApproval('CENSUS_IMPORT', c, { subjectId: c.id, summary: `Census ${c.fileName}: ${c.validCount} members, premium ${c.premium}`, pending: 'PENDING_APPROVAL', onApprove: 'APPROVED' });
});
on('POST', '/census-imports/:id/discards', ({ m }) => {
    const c = get(m[1], 'census-imports');
    c.status = 'DISCARDED';
    return out(c);
});
on('GET', '/census-imports/:id/error-report', ({ m }) => csv(['line', 'staff_number', 'loan_number', 'problem'], (get(m[1]).errorRows || []).map((e: any) => [e.line, e.staffNumber, e.loanNumber, e.problem]), 'census-errors.csv'));

// Underwriting
on('POST', '/medical-cases', ({ body }) => {
    need(body, 'memberId', 'reason');
    const mem = get(body.memberId, 'members');
    const s = get(mem.schemeId);
    if (list(s.id, 'medical-cases').some((c) => c.memberId === mem.id && ['OPEN', 'AWAITING_DECISION'].includes(c.status))) problem(409, 'case-already-open', 'This member already has an open medical case.');
    const limited = (mem.cover || []).find((c: any) => c.requestedSumAssured);
    return out(
        create(s.id, 'medical-cases', {
            caseNumber: nextNumber('UW', 6),
            schemeId: s.id,
            schemeNumber: s.schemeNumber,
            memberId: mem.id,
            memberNumber: mem.memberNumber,
            personName: mem.name,
            trigger: 'MANUAL',
            reason: body.reason,
            requestedSumAssured: limited?.requestedSumAssured,
            heldSumAssured: limited?.sumAssured,
            openedOn: today(),
            dueBy: addDays(today(), Number(s.medicalLapseDays || 90)),
            status: 'OPEN',
            consent: false
        })
    );
});
function openCase(id: string) {
    const c = get(id, 'medical-cases');
    if (c.status !== 'OPEN') problem(409, 'case-not-open', 'This case is no longer open.');
    return c;
}
on('POST', '/medical-cases/:id/consents', ({ m, body }) => {
    const c = openCase(m[1]);
    need(body, 'givenOn', 'method');
    Object.assign(c, { consent: true, consentGivenOn: body.givenOn, consentMethod: body.method });
    return out(c);
});
on('POST', '/medical-cases/:id/requirements', ({ m, body }) => {
    const c = openCase(m[1]);
    const t = get(body.requirementTypeId);
    create(c.id, 'requirements', { requirementTypeId: t.id, requirementTypeCode: t.code, requirementTypeName: t.name, status: 'REQUIRED', caseId: c.id });
    return out(c);
});
on('POST', '/medical-cases/:id/requirements/:id/orders', ({ m, body }) => {
    const c = openCase(m[1]);
    if (!c.consent) problem(422, 'consent-required', 'Record the member’s consent before ordering evidence.');
    const r = get(m[2]);
    Object.assign(r, body, { status: 'ORDERED', providerName: find(body.providerId)?.name });
    return out(c);
});
on('POST', '/medical-cases/:id/requirements/:id/results', ({ m, body }) => {
    const c = openCase(m[1]);
    Object.assign(get(m[2]), body, { status: 'RECEIVED' });
    return out(c);
});
on('POST', '/medical-cases/:id/requirements/:id/waivers', ({ m, body }) => {
    const c = openCase(m[1]);
    Object.assign(get(m[2]), { status: 'WAIVED', waiverReason: body.reason });
    return out(c);
});
on('POST', '/medical-cases/:id/decisions', ({ m, body }) => {
    const c = openCase(m[1]);
    need(body, 'outcome', 'reasons');
    if (list(c.id, 'requirements').some((r) => !['RECEIVED', 'WAIVED'].includes(r.status))) problem(422, 'requirements-outstanding', 'Receive or waive every requirement before deciding.');
    c.decision = { ...body, proposedBy: me(), maker: me(), status: 'PENDING_APPROVAL' };
    return requestApproval('UNDERWRITING_DECISION', c, { summary: `${c.caseNumber} (${c.memberNumber}): ${body.outcome}`, pending: 'AWAITING_DECISION', onApprove: 'DECIDED', onReject: 'OPEN' });
});
on('POST', '/medical-cases/:id/lapses', ({ m, body }) => {
    const c = openCase(m[1]);
    Object.assign(c, { status: 'LAPSED', lapseReason: body.reason, lapsedOn: today() });
    return out(c);
});
on('GET', '/medical-cases/:id/evidence', ({ m }) => ({
    results: list(m[1], 'requirements')
        .filter((r) => r.resultNote)
        .map((r) => ({ requirement: r.requirementTypeName, receivedOn: r.receivedOn, note: r.resultNote })),
    decisionReasons: get(m[1]).decision?.reasons
}));
on('GET', '/medical-requirements/overdue', ({ q }) =>
    paged(
        all('requirements')
            .filter((r) => r.status === 'ORDERED' && r.dueOn && r.dueOn < today() && find(r._parent)?._kind === 'medical-cases')
            .map((r) => {
                const c = get(r._parent);
                return { ...out(r), caseId: c.id, caseNumber: c.caseNumber, memberNumber: c.memberNumber, schemeNumber: c.schemeNumber, requirementType: r.requirementTypeName };
            }),
        q,
        false
    )
);
on('POST', '/products/:id/medical-requirement-grids', ({ m, body }) => out(create(m[1], 'medical-requirement-grids', { ...body, productId: m[1], status: 'DRAFT' })));
on('POST', '/medical-requirement-grids/:id/approval-requests', ({ m }) => {
    const g = get(m[1]);
    return requestApproval('MEDICAL_REQUIREMENT_GRID', g, { summary: `Medical requirement grid from ${g.effectiveFrom}`, pending: 'PENDING_APPROVAL', onReject: 'DRAFT' });
});
on('POST', '/medical-providers', ({ body }) => out(create('', 'medical-providers', { ...body, status: 'ACTIVE' })));
on('POST', '/leader-decisions', ({ body }) => {
    const mem = get(body.memberId, 'members');
    const d = create(mem.id, 'leader-decisions', { ...body, status: 'PENDING_APPROVAL' });
    return requestApproval('LEADER_DECISION', d, { subjectId: mem.id, summary: `Leader’s decision for ${mem.memberNumber}: ${body.outcome}` });
});
on('GET', '/leader-decisions/:id/exclusion', ({ m }) => ({ exclusion: get(m[1]).exclusion }));

// Finance references (policyholders, providers, coinsurers): a second person approves each one.
on('POST', '/:id/:id/finance-references', ({ m, body }) => {
    const owner = get(m[2]);
    const r = create(owner.id, 'finance-references', { ...body, status: 'PENDING_APPROVAL', submittedAt: now(), maker: me() });
    return requestApproval('FINANCE_REFERENCE', r, { subjectId: owner.id, summary: `Finance reference ${body.financeSystem} ${body.reference} for ${owner.name}` });
});

// Billing
on('GET', '/schemes/:id/bills', ({ m, q }) => {
    const s = get(m[1], 'schemes');
    runBilling(s);
    save();
    return paged(list(s.id, 'bills'), q);
});
on('GET', '/bills/:id/lines', ({ m, q }) => paged(get(m[1], 'bills').lines || [], q, false));
on('GET', '/bills/:id/coinsurance-shares', ({ m }) => {
    const b = get(m[1], 'bills');
    return sharesOf(b.schemeId, b.total, true);
});
on('GET', '/bills/:id/schedule', ({ m }) =>
    csv(
        ['member_number', 'staff_number', 'name', 'benefit', 'sum_assured', 'annual_premium', 'amount'],
        (get(m[1], 'bills').lines || []).map((l: any) => [l.memberNumber, l.staffNumber || l.loanNumber, l.name, l.benefitType, l.sumAssured, l.annualPremium, l.amount]),
        'member-schedule.csv'
    )
);
on('POST', '/bills/:id/issue', ({ m }) => {
    const b = get(m[1], 'bills');
    if (b.status !== 'DRAFT') problem(409, 'bill-not-draft', 'Only a draft bill can be issued.');
    Object.assign(b, { status: 'ISSUED', issuedBy: me(), issuedAt: now() });
    allocate(get(b.schemeId));
    return out(b);
});
on('POST', '/bills/:id/cancel', ({ m, body }) => {
    const b = get(m[1], 'bills');
    if (b.status !== 'DRAFT') problem(409, 'bill-not-draft', 'Only a draft bill can be cancelled.');
    const latest = list(b.schemeId, 'bills').filter((x) => x.status !== 'CANCELLED').sort((x, y) => y.periodFrom.localeCompare(x.periodFrom))[0];
    if (latest?.id !== b.id) problem(409, 'not-latest-bill', 'Only the latest bill of a scheme can be cancelled.');
    Object.assign(b, { status: 'CANCELLED', cancelledBy: me(), cancelledAt: now(), cancelReason: body?.reason });
    list(b.schemeId, 'billing-adjustments').filter((a) => a.billId === b.id).forEach((a) => {
        a.billId = undefined;
        a.status = 'APPROVED';
    });
    return out(b);
});
on('GET', '/schemes/:id/billing-account', ({ m, q }) => {
    const s = get(m[1], 'schemes');
    runBilling(s);
    const a: any = account(s, q.asOf);
    delete a.overdueBills;
    return a;
});
on('POST', '/schemes/:id/receipts', ({ m, body }) => {
    const s = get(m[1], 'schemes');
    need(body, 'amount', 'receivedOn', 'method', 'payerReference');
    if (list(s.id, 'receipts').some((r) => r.method === body.method && r.payerReference === body.payerReference)) problem(409, 'duplicate-receipt', 'This reference has already been recorded for this method.', [{ field: 'payerReference', message: 'Already recorded' }]);
    const r = create(s.id, 'receipts', { ...body, amount: Number(body.amount), schemeId: s.id, currency: s.currency, receiptNumber: nextNumber('R', 6), status: 'RECORDED', recordedBy: me(), recordedAt: now(), allocations: [] });
    allocate(s);
    return out(r);
});
on('POST', '/receipts/:id/reversal-requests', ({ m, body }) => {
    const r = get(m[1], 'receipts');
    return requestApproval('RECEIPT_REVERSAL', r, { summary: `Reverse receipt ${r.receiptNumber} (${r.amount}): ${body?.reason || ''}`, pending: 'REVERSAL_PENDING', onApprove: 'REVERSED', onReject: 'RECORDED' });
});
on('POST', '/schemes/:id/billing-adjustments', ({ m, body }) => {
    const s = get(m[1], 'schemes');
    need(body, 'kind', 'amount', 'reason');
    const a = create(s.id, 'billing-adjustments', { ...body, schemeId: s.id, status: 'PENDING_APPROVAL', submittedAt: now() });
    return requestApproval('BILLING_ADJUSTMENT', a, { subjectId: s.id, summary: `Manual ${String(body.kind).toLowerCase()} of ${body.amount} on ${s.schemeNumber}: ${body.reason}` });
});
on('POST', '/schemes/:id/credit-refunds', ({ m, body }) => {
    const s = get(m[1], 'schemes');
    need(body, 'amount', 'reason');
    if (Number(body.amount) > account(s).credit) problem(422, 'refund-exceeds-credit', 'The refund is more than the credit available.', [{ field: 'amount', message: 'More than the credit' }]);
    const r = create(s.id, 'credit-refunds', { ...body, schemeId: s.id, status: 'PENDING_APPROVAL', submittedAt: now() });
    return requestApproval('CREDIT_REFUND', r, { subjectId: s.id, summary: `Refund ${body.amount} credit on ${s.schemeNumber}: ${body.reason}` });
});
on('GET', '/arrears', ({ q }) => paged(arrears(), q, false));

// Coinsurance
on('POST', '/schemes/:id/coinsurance-arrangements', ({ m, body }) => {
    const s = get(m[1], 'schemes');
    const a = create(s.id, 'coinsurance-arrangements', { ...body, schemeId: s.id, status: 'ACTIVE' });
    s.coinsuranceRole = body.role;
    if (body.memberDataHeld !== undefined) s.memberDataHeld = body.memberDataHeld;
    return out(a);
});
on('GET', '/schemes/:id/leader-statements', ({ m, q }) => paged(list(m[1], 'leader-statements'), q));
on('POST', '/schemes/:id/leader-statements', ({ m, body }) => {
    const s = get(m[1], 'schemes');
    const arr = list(s.id, 'coinsurance-arrangements').slice(-1)[0];
    const expected = round2((Number(body.amount || body.statedPremium || 0) * Number(arr?.companySharePercent || 100)) / 100);
    return out(create(s.id, 'leader-statements', { ...body, schemeId: s.id, amountDue: Number(body.amount || 0), expectedShare: expected, difference: round2(Number(body.amount || 0) - expected), amountPaid: 0, status: 'UNPAID', paymentStatus: 'UNPAID' }));
});
on('POST', '/schemes/:id/leader-remittances', ({ m, body }) => {
    const s = get(m[1], 'schemes');
    const r = create(s.id, 'leader-remittances', { ...body, schemeId: s.id, status: 'RECORDED' });
    let left = Number(body.amount || 0);
    for (const st of list(s.id, 'leader-statements').filter((x) => x.status !== 'PAID')) {
        const take = Math.min(left, round2(st.amountDue - st.amountPaid));
        st.amountPaid = round2(st.amountPaid + take);
        st.status = st.paymentStatus = st.amountPaid >= st.amountDue ? 'PAID' : st.amountPaid > 0 ? 'PART_PAID' : 'UNPAID';
        left = round2(left - take);
        if (left <= 0) break;
    }
    return out(r);
});
on('POST', '/leader-remittances/:id/reversal-requests', ({ m, body }) => {
    const r = get(m[1]);
    return requestApproval('LEADER_REMITTANCE_REVERSAL', r, { subjectId: r.schemeId, summary: `Reverse leader remittance ${r.amount}: ${body?.reason || ''}`, onApprove: 'REVERSED', onReject: 'RECORDED' });
});
on('POST', '/schemes/:id/leader-claim-advices', ({ m, body }) => {
    const s = get(m[1], 'schemes');
    const arr = list(s.id, 'coinsurance-arrangements').slice(-1)[0];
    const ourShare = round2((Number(body.claimTotal || 0) * Number(arr?.companySharePercent || 100)) / 100);
    const a = create(s.id, 'leader-claim-advices', { ...body, schemeId: s.id, currency: s.currency, ourShare, recordedBy: me(), status: 'PENDING_APPROVAL' });
    return { ...requestApproval('LEADER_CLAIM_ADVICE', a, { summary: `Leader’s claim advice ${body.leaderReference || ''}: our share ${ourShare}` }), id: a.id };
});
on('GET', '/schemes/:id/coinsurance-settlements', ({ m, q }) => {
    const s = get(m[1], 'schemes');
    const arr = list(s.id, 'coinsurance-arrangements').slice(-1)[0];
    if (arr?.role === 'LEADER') {
        // One settlement per coinsurer per issued bill period not yet settled.
        for (const b of list(s.id, 'bills').filter((x) => ['ISSUED', 'PART_PAID', 'PAID'].includes(x.status))) {
            for (const sh of sharesOf(s.id, b.total, true).filter((x: any) => x.coinsurerId)) {
                if (list(s.id, 'coinsurance-settlements').some((x) => x.billId === b.id && x.coinsurerId === (sh as any).coinsurerId)) continue;
                create(s.id, 'coinsurance-settlements', { schemeId: s.id, billId: b.id, coinsurerId: (sh as any).coinsurerId, coinsurerName: (sh as any).coinsurerName, periodFrom: b.periodFrom, periodTo: b.periodTo, amount: (sh as any).net, owedToDate: (sh as any).net, settledBefore: 0, currency: s.currency, status: 'DRAFT' });
            }
        }
    }
    return paged(list(s.id, 'coinsurance-settlements'), q);
});
on('POST', '/coinsurance-settlements/:id/submit', ({ m }) => {
    const st = get(m[1]);
    return requestApproval('COINSURANCE_SETTLEMENT', st, { summary: `Pay ${st.coinsurerName} ${st.amount} for ${st.periodFrom}–${st.periodTo}`, pending: 'PENDING_APPROVAL', onApprove: 'PAID', onReject: 'DRAFT' });
});
on('POST', '/coinsurance-settlements/:id/cancel', ({ m }) => {
    const st = get(m[1]);
    st.status = 'CANCELLED';
    return out(st);
});
on('GET', '/coinsurance-settlements/:id/statement', ({ m }) => {
    const st = get(m[1]);
    return csv(['coinsurer', 'period_from', 'period_to', 'amount', 'status'], [[st.coinsurerName, st.periodFrom, st.periodTo, st.amount, st.status]], 'settlement.csv');
});

// Claims
on('GET', '/claims', ({ q }) => paged(all('claims'), q, false));
on('POST', '/claims', ({ body }) => {
    need(body, 'memberId', 'eventType', 'eventDate', 'notifiedOn');
    return out(registerClaim(body));
});
function openClaim(id: string) {
    const c = get(id, 'claims');
    if (!['REGISTERED', 'ASSESSING', 'ASSESSED'].includes(c.status)) problem(409, 'claim-not-open', 'This claim can no longer be changed.');
    return c;
}
on('PUT', '/claims/:id/requirements/:id', ({ m, body }) => {
    const c = openClaim(m[1]);
    Object.assign(get(m[2]), body);
    refreshClaim(c);
    return out(c);
});
on('PUT', '/claims/:id/items/:id/decision', ({ m, body }) => {
    const c = openClaim(m[1]);
    const it = get(m[2]);
    need(body, 'decision');
    if (body.decision === 'ADMITTED' && it.deferredUntil && it.deferredUntil > today()) problem(422, 'ptd-deferred', `PTD cannot be admitted before ${it.deferredUntil}.`);
    let amount = 0;
    if (body.decision === 'ADMITTED') amount = it.creditLife && body.statedBalance !== undefined ? Math.min(Number(body.statedBalance), it.sumAssured) : it.sumAssured;
    if (body.decision === 'PARTIAL') amount = Math.min(Number(body.amount || 0), it.sumAssured);
    Object.assign(it, { decision: body.decision, amount, reason: body.reason, statedBalance: body.statedBalance, note: body.note });
    refreshClaim(c);
    return out(c);
});
on('POST', '/claims/:id/payees', ({ m, body }) => {
    const c = openClaim(m[1]);
    need(body, 'kind', 'name', 'amount');
    create(c.id, 'payees', { ...body, amount: Number(body.amount) });
    return out(c);
});
on('DELETE', '/claims/:id/payees/:id', ({ m }) => {
    const c = openClaim(m[1]);
    remove(m[2]);
    return out(c);
});
on('POST', '/claims/:id/submit', ({ m }) => {
    const c = openClaim(m[1]);
    refreshClaim(c);
    if (c.status !== 'ASSESSED') problem(422, 'claim-not-assessed', 'Decide every item and settle every requirement first.');
    if (list(c.id, 'items').every((i) => i.decision === 'REPUDIATED')) {
        c.status = 'REPUDIATED';
        return out(c);
    }
    const total = round2(list(c.id, 'payees').reduce((s, p) => s + Number(p.amount), 0));
    if (Math.abs(total - c.netPayable) > 0.005) problem(422, 'payees-do-not-match', `Payees total ${total}; they must equal the net payable ${c.netPayable}.`);
    return requestApproval('CLAIM_APPROVAL', c, { summary: `Claim ${c.claimNumber} (${c.personName}): pay ${c.netPayable}`, pending: 'PENDING_APPROVAL', onApprove: 'APPROVED', onReject: 'ASSESSED' });
});
on('POST', '/claims/:id/withdraw', ({ m, body }) => {
    const c = get(m[1], 'claims');
    Object.assign(c, { status: 'WITHDRAWN', withdrawnReason: body?.reason, withdrawnOn: today() });
    return out(c);
});
on('POST', '/claims/:id/stop-instalments', ({ m, body }) => {
    const c = get(m[1], 'claims');
    Object.assign(c, { instalmentsStoppedOn: body.stoppedOn, instalmentsStopReason: body.reason });
    return out(c);
});
on('GET', '/claims/:id/coinsurance-shares', ({ m }) => {
    const c = get(m[1], 'claims');
    return sharesOf(c.schemeId, c.netPayable, false);
});
on('GET', '/claims/:id/medical', ({ m }) => {
    const c = get(m[1], 'claims');
    return { cause: c.cause, condition: c.conditionCode, itemNotes: list(c.id, 'items').map((i) => i.note).filter(Boolean), requirementNotes: list(c.id, 'requirements').map((r) => r.note).filter(Boolean) };
});
on('GET', '/claims/:id/underwriting-history', ({ m }) => {
    const c = get(m[1], 'claims');
    return list(c.schemeId, 'medical-cases')
        .filter((x) => x.memberId === c.memberId)
        .map((x) => ({ case: x.caseNumber, status: x.status, outcome: x.decision?.outcome, decidedOn: x.decision?.decidedOn }));
});
['claim-requirement-types', 'claim-authority-limits'].forEach((kind) => {
    on('POST', `/${kind}`, ({ body }) => {
        const r = create('', kind, { ...body, status: 'PENDING_APPROVAL', maker: me() });
        return requestApproval(kind === 'claim-requirement-types' ? 'CLAIM_REQUIREMENT_TYPE' : 'CLAIM_AUTHORITY_LIMIT', r, { summary: kind === 'claim-requirement-types' ? `Claim requirement ${body.code} – ${body.name}` : `Authority limit ${body.amount} for ${body.userId}` });
    });
});
on('POST', '/catastrophe-events', ({ body }) => out(create('', 'catastrophe-events', { ...body, status: 'ACTIVE' })));

// Menu modules (set-ups, accounts, benefits...): records kept by the built-in service.
on('POST', '/modules/:id/:id/approval-requests', ({ m, body }) => {
    const r = get(m[2]);
    if (!(body.from || []).includes(r.status)) problem(409, 'wrong-status', `This cannot be done while the record is ${String(r.status).toLowerCase().replace(/_/g, ' ')}.`);
    Object.assign(r, body.values || {}, { requestedAction: body.label, previousStatus: r.status });
    return requestApproval('MODULE_RECORD', r, { subjectId: r.id, summary: body.summary, pending: 'PENDING_APPROVAL', onApprove: body.to, onReject: r.status, link: body.link, checkerRole: 'SUPERVISOR' });
});
on('POST', '/modules/:id/:id/transitions', ({ m, body }) => {
    const r = get(m[2]);
    if (!(body.from || []).includes(r.status)) problem(409, 'wrong-status', `This cannot be done while the record is ${String(r.status).toLowerCase().replace(/_/g, ' ')}.`);
    Object.assign(r, body.values || {}, { status: body.to, [`${String(body.to).toLowerCase()}At`]: now(), [`${String(body.to).toLowerCase()}By`]: me() });
    return out(r);
});
on('POST', '/modules/:id', ({ m, body }) => {
    const { _number, _approve, _summary, _link, ...values } = body || {};
    const r = create('', `modules/${m[1]}`, { ...values, reference: _number ? nextNumber(_number, 6) : values.reference });
    if (_approve) {
        const res = requestApproval('MODULE_RECORD', r, { subjectId: r.id, summary: _summary || 'New set-up record', pending: 'PENDING_APPROVAL', onApprove: values.status || 'ACTIVE', onReject: 'REJECTED', link: _link, checkerRole: 'SUPERVISOR' });
        return { ...out(r), ...res };
    }
    return out(r);
});

// ---------- Generic paths ----------
function generic(method: string, segs: string[], q: Query, body: any) {
    // The last segment that names a record decides what the path means.
    let i = segs.length - 1;
    while (i >= 0 && !find(segs[i])) i--;
    const rec = i >= 0 ? find(segs[i])! : null;
    const rest = segs.slice(i + 1);
    if (!rec) {
        const kind = segs.join('/');
        if (method === 'GET') return paged(list('', kind), q);
        if (method === 'POST') return out(create('', kind, { ...body, status: body?.status || 'ACTIVE' }));
        return notFound();
    }
    if (!rest.length) {
        if (method === 'GET') return out(rec);
        if (method === 'PUT') return out(Object.assign(rec, body));
        if (method === 'DELETE') {
            remove(rec.id);
            return null;
        }
    }
    if (rest.length === 1) {
        if (method === 'GET') return paged(list(rec.id, rest[0]), q);
        if (method === 'POST') return out(create(rec.id, rest[0], { ...body, status: body?.status || 'ACTIVE' }));
    }
    return notFound();
}
function notFound(): never {
    return problem(404, 'not-found', 'This record does not exist.');
}

function csv(header: string[], rows: any[][], name: string) {
    const esc = (v: any) => {
        const s = v === undefined || v === null ? '' : String(v);
        const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
        return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
    };
    const text = [header, ...rows].map((r) => r.map(esc).join(',')).join('\n');
    return new Response(text, { headers: { 'Content-Type': 'text/csv', 'Content-Disposition': `attachment; filename="${name}"` } });
}

// ---------- Entry point ----------
/** Calls that always go to the built-in service (menu modules have no server of their own). */
export const builtIn = {
    get: (path: string, query?: Query) => localSend('GET', path, { query }),
    post: (path: string, body?: unknown) => localSend('POST', path, { body }),
    put: (path: string, body?: unknown) => localSend('PUT', path, { body }),
    del: (path: string) => localSend('DELETE', path, {})
};

let seeded = false;
export function resetSampleData() {
    wipe();
    seed();
    save();
}

export async function localSend(method: string, path: string, opts: { query?: Query; body?: unknown; form?: FormData; raw?: boolean }): Promise<any> {
    if (!seeded) {
        seeded = true;
        if (isEmpty()) {
            seed();
            save();
        }
    }
    await new Promise((r) => setTimeout(r, 60));
    const clean = path.split('?')[0].replace(/\/+$/, '');
    const ctx: Ctx = { method, m: [], q: opts.query || {}, body: opts.body ?? {}, form: opts.form };
    let result: any;
    const hit = routes.find(([mth, re]) => mth === method && re.test(clean));
    if (hit) {
        ctx.m = clean.match(hit[1])!;
        result = await hit[2](ctx);
    } else {
        result = generic(method, clean.split('/').filter(Boolean), ctx.q, ctx.body);
    }
    if (method !== 'GET') save();
    if (result instanceof Response) return opts.raw ? result : result.text();
    if (opts.raw) return new Response(JSON.stringify(result), { headers: { 'Content-Type': 'application/json' } });
    return result === undefined ? null : JSON.parse(JSON.stringify(result));
}

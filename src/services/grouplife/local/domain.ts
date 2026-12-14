// Business rules of the built-in Group Life service: cover and premium, approvals, billing.
// They follow the front-end guide's process; they are a working stand-in, not the real server.
import { addDays, addMonths, ageAt, all, create, find, get, list, me, nextNumber, now, problem, round2, today, type Rec } from './store';

// ---------- Rates ----------
export function premiumFor(sumAssured: number, rate: number, unit: string): number {
    if (unit === 'PERCENT') return round2((sumAssured * rate) / 100);
    if (unit === 'FIXED_AMOUNT') return round2(rate);
    return round2((sumAssured * rate) / 1000);
}

/** The approved rate table in force for a cover on a date, and the row for an age/gender/SA. */
export function rateFor(benefit: Rec, dependantTypeId: string | null, age: number, gender: string | null, sumAssured: number | null, onDate: string, allowDraft = false) {
    const tables = list(benefit.id, 'rate-tables')
        .filter((t) => (t.dependantTypeId || null) === (dependantTypeId || null))
        .filter((t) => t.status === 'APPROVED' || (allowDraft && t.status === 'DRAFT'))
        .filter((t) => !t.effectiveFrom || t.effectiveFrom <= onDate)
        .sort((a, b) => (b.version || 0) - (a.version || 0));
    const t = tables[0];
    if (!t) return null;
    const rows = (t.rows || []).filter((r: any) => {
        if (t.ratingBasis === 'AGE_BANDED' && (age < Number(r.ageFrom) || age > Number(r.ageTo))) return false;
        if (t.genderRated && gender && r.gender && r.gender !== gender) return false;
        return true;
    });
    let row = rows[0];
    if (t.sumAssuredBanded && sumAssured !== null) {
        row = rows.filter((r: any) => !r.sumAssuredUpTo || sumAssured <= Number(r.sumAssuredUpTo)).sort((a: any, b: any) => (a.sumAssuredUpTo || Infinity) - (b.sumAssuredUpTo || Infinity))[0];
    }
    if (!row) return null;
    return { rate: Number(row.rate), unit: t.unit, tableVersion: t.version, tableId: t.id, effectiveFrom: t.effectiveFrom };
}

// ---------- Cover ----------
function mainSumAssured(cat: Rec, m: Rec): number {
    switch (cat.saBasis) {
        case 'SALARY_MULTIPLE':
            return round2(Number(cat.salaryMultiple || 0) * Number(m.annualSalary || 0));
        case 'FLAT':
            return Number(cat.flatAmount || 0);
        case 'GRADE':
            return Number((cat.grades || []).find((g: any) => g.grade === m.grade)?.sumAssured || 0);
        case 'LOAN_BALANCE':
            return Number(m.outstandingBalance || 0);
        default:
            return 0;
    }
}

/** The member's cover from their category, product rates and any underwriting decision. */
export function computeCover(m: Rec, from: string) {
    const scheme = get(m.schemeId);
    const product = get(scheme.productId);
    const cat = find(m.categoryId);
    if (!cat) return [];
    const age = ageAt(m.dateOfBirth, from, product.ageBasis);
    const fcl = Number(cat.freeCoverLimit ?? Infinity);
    const uw = m.underwriting;
    const cover: any[] = [];
    let mainSA = 0;
    const catBenefits = list(cat.id, 'benefits')
        .map((cb) => ({ cb, pb: find(cb.productBenefitId) }))
        .filter((x) => x.pb)
        .sort((a, b) => (a.pb!.role === 'MAIN' ? -1 : 1) - (b.pb!.role === 'MAIN' ? -1 : 1));

    for (const { cb, pb } of catBenefits) {
        const p = pb as Rec;
        let sa: number;
        if (p.role === 'MAIN') sa = mainSumAssured(cat, m);
        else if (cb.saBasis === 'PERCENT_OF_MAIN') sa = round2((mainSA * Number(cb.percentOfMain || 0)) / 100);
        else if (cb.saBasis === 'FLAT') sa = Number(cb.flatAmount || 0);
        else if (cb.saBasis === 'SALARY_MULTIPLE') sa = round2(Number(cb.salaryMultiple || 0) * Number(m.annualSalary || 0));
        else sa = mainSA;
        if (p.maxSumAssured) sa = Math.min(sa, Number(p.maxSumAssured));
        if (p.role === 'MAIN') mainSA = sa;

        let held = sa;
        let status = 'ACTIVE';
        let requested: number | undefined;
        let loading: string | undefined;
        let exclusion = false;
        if (sa > fcl) {
            requested = sa;
            if (!uw) {
                held = fcl;
                status = 'LIMITED_TO_FCL';
            } else if (uw.outcome === 'RESTRICTED') held = Math.min(sa, Number(uw.grantedSumAssured || fcl));
            else if (['POSTPONED', 'DECLINED'].includes(uw.outcome)) held = fcl;
            if (uw?.outcome === 'LOADED') loading = uw.loadingBasis === 'PER_MILLE' ? `${uw.loadingValue}‰` : `${uw.loadingValue}%`;
            if (uw?.outcome === 'EXCLUSION') exclusion = true;
        }
        const override = cb.rateOverride?.status === 'APPROVED' ? cb.rateOverride : null;
        const r = override ? { rate: Number(override.rate), unit: override.unit } : rateFor(p, null, age, m.gender, held, from);
        let annualPremium = r ? premiumFor(held, r.rate, r.unit) : 0;
        if (loading && uw) annualPremium = uw.loadingBasis === 'PER_MILLE' ? round2(annualPremium + (held * Number(uw.loadingValue)) / 1000) : round2(annualPremium * (1 + Number(uw.loadingValue) / 100));
        cover.push({
            benefitId: p.id,
            benefitType: p.benefitType,
            personName: 'Member',
            sumAssured: held,
            requestedSumAssured: requested,
            coverStatus: status,
            rate: r?.rate ?? null,
            unit: r?.unit ?? null,
            annualPremium,
            loading,
            hasExclusion: exclusion,
            from,
            to: null,
            creditLife: p.benefitType === 'CREDIT_LIFE' || cat.saBasis === 'LOAN_BALANCE'
        });

        for (const dc of cb.dependantCover || []) {
            for (const d of (m.dependants || []).filter((x: any) => x.dependantTypeId === dc.dependantTypeId)) {
                const dsa = dc.sumAssured ? Number(dc.sumAssured) : round2((mainSA * Number(dc.percentOfMember || 0)) / 100);
                const dr = rateFor(p, d.dependantTypeId, ageAt(d.dateOfBirth, from, product.ageBasis), d.gender, dsa, from);
                cover.push({
                    benefitId: p.id,
                    benefitType: p.benefitType,
                    dependantId: d.id,
                    dependantName: d.name,
                    sumAssured: dsa,
                    coverStatus: 'ACTIVE',
                    rate: dr?.rate ?? null,
                    unit: dr?.unit ?? null,
                    annualPremium: dr ? premiumFor(dsa, dr.rate, dr.unit) : 0,
                    from,
                    to: null
                });
            }
        }
    }
    return cover;
}

export const annualPremiumOf = (cover: any[]) => round2(cover.reduce((s, c) => s + Number(c.annualPremium || 0), 0));

/** Premium for the rest of the scheme year from a date, the way an endorsement item is priced. */
export function proRata(annual: number, scheme: Rec, from: string): number {
    const anniversary = scheme.anniversaryDate || addDays(addMonths(scheme.commencementDate, 12), -1);
    const days = Math.max(0, (Date.parse(anniversary) - Date.parse(from)) / 86400000 + 1);
    return round2((annual * days) / 365);
}

export function personName(p: any) {
    return p.name || [p.otherNames, p.surname].filter(Boolean).join(' ');
}

export function maskId(id?: string) {
    if (!id) return '';
    const s = String(id);
    return s.length <= 3 ? '***' : `${'*'.repeat(s.length - 3)}${s.slice(-3)}`;
}

// ---------- Approvals ----------
const CHECKER: Record<string, string> = {
    PRODUCT_ACTIVATION: 'UNDERWRITER',
    DEPENDANT_TYPE_ACTIVATION: 'UNDERWRITER',
    RATE_TABLE: 'UNDERWRITER',
    RATE_OVERRIDE: 'UNDERWRITER',
    CLAIM_VALIDITY: 'UNDERWRITER',
    CLAIM_TERMS: 'UNDERWRITER',
    UNDERWRITING_DECISION: 'UNDERWRITER',
    LEADER_DECISION: 'UNDERWRITER',
    MEDICAL_REQUIREMENT_TYPE_ACTIVATION: 'UNDERWRITER',
    MEDICAL_REQUIREMENT_GRID: 'UNDERWRITER',
    COINSURER_ACTIVATION: 'UNDERWRITER',
    SCHEME_ACTIVATION: 'POLICY_ADMIN',
    SCHEME_LAPSE: 'POLICY_ADMIN',
    ENDORSEMENT: 'POLICY_ADMIN',
    CENSUS_IMPORT: 'POLICY_ADMIN',
    BILLING_ADJUSTMENT: 'BILLING_OFFICER',
    CREDIT_REFUND: 'BILLING_OFFICER',
    RECEIPT_REVERSAL: 'BILLING_OFFICER',
    LEADER_REMITTANCE_REVERSAL: 'BILLING_OFFICER',
    CLAIM_APPROVAL: 'CLAIMS_APPROVER',
    LEADER_CLAIM_ADVICE: 'CLAIMS_APPROVER',
    CLAIM_REQUIREMENT_TYPE: 'CLAIMS_APPROVER',
    CLAIM_AUTHORITY_LIMIT: 'CLAIMS_APPROVER',
    COINSURANCE_SETTLEMENT: 'FINANCE',
    FINANCE_REFERENCE: 'FINANCE'
};

/**
 * Open an approval request. `record` is what changes; `subjectId` is what the inbox links to.
 * On a decision the record moves to onApprove / onReject, then any rule in APPLY runs.
 */
export function requestApproval(type: string, record: Rec, opts: { subjectId?: string; summary: string; onApprove?: string; onReject?: string; pending?: string; link?: string; checkerRole?: string }) {
    if (list('', 'approvals').some((a) => a.status === 'PENDING' && a.recordId === record.id && a.type === type)) {
        problem(409, 'approval-already-pending', 'A request for this is already waiting for a decision.');
    }
    if (opts.pending) record.status = opts.pending;
    const a = create('', 'approvals', {
        type,
        recordId: record.id,
        subjectId: opts.subjectId || record.id,
        summary: opts.summary,
        checkerRole: opts.checkerRole || CHECKER[type] || 'POLICY_ADMIN',
        link: opts.link,
        maker: me(),
        submittedAt: now(),
        status: 'PENDING',
        onApprove: opts.onApprove || 'APPROVED',
        onReject: opts.onReject || 'REJECTED'
    });
    record.approvalRequestId = a.id;
    return { approvalRequestId: a.id, status: record.status };
}

type Apply = (record: Rec, approved: boolean, a: Rec, body: any) => void;
const APPLY: Record<string, Apply> = {};
export function onDecision(type: string, fn: Apply) {
    APPLY[type] = fn;
}

export function decide(approvalId: string, approved: boolean, body: any) {
    const a = get(approvalId, 'approvals');
    if (a.status !== 'PENDING') problem(409, 'already-decided', 'This request has already been decided.');
    const record = get(a.recordId);
    record.status = approved ? a.onApprove : a.onReject;
    if (!approved) record.rejectionReason = body?.reason;
    APPLY[a.type]?.(record, approved, a, body || {});
    a.status = approved ? 'APPROVED' : 'REJECTED';
    a.decidedBy = me();
    a.decidedAt = now();
    a.note = body?.note || body?.reason;
    delete record.approvalRequestId;
    return { id: a.id, status: a.status };
}

// ---------- Members and endorsements ----------
export function recomputeEndorsement(e: Rec) {
    const items = list(e.id, 'items');
    e.itemCount = items.length;
    e.premiumAdjustment = round2(items.reduce((s, i) => s + Number(i.premiumAdjustment || 0), 0));
}

/** Write an approved endorsement's changes onto the members. */
export function applyEndorsement(e: Rec) {
    const scheme = get(e.schemeId);
    for (const it of list(e.id, 'items')) {
        if (it.kind === 'JOIN') {
            const m = create(scheme.id, 'members', {
                schemeId: scheme.id,
                memberNumber: nextNumber('M', 6),
                status: 'ACTIVE',
                idType: it.idType,
                idNumberMasked: maskId(it.idNumber),
                surname: it.surname,
                otherNames: it.otherNames,
                name: personName(it),
                dateOfBirth: it.dateOfBirth,
                gender: it.gender,
                staffNumber: it.staffNumber,
                loanNumber: it.loanNumber,
                loanAmount: it.loanAmount,
                outstandingBalance: it.outstandingBalance,
                annualSalary: it.annualSalary,
                grade: it.grade,
                categoryId: it.categoryId,
                joinedOn: it.joinedOn || e.effectiveDate,
                dependants: (it.dependants || []).map((d: any, i: number) => ({
                    ...d,
                    id: `${it.id}-d${i + 1}`,
                    name: personName(d),
                    dependantTypeName: find(d.dependantTypeId)?.name
                })),
                personKey: `${it.idType}:${it.idNumber}`
            });
            refreshMember(m, m.joinedOn);
            it.memberId = m.id;
            it.memberNumber = m.memberNumber;
            openCaseIfLimited(m);
        } else if (it.kind === 'EXIT') {
            const m = get(it.memberId);
            m.status = 'EXITED';
            m.exitedOn = it.exitDate;
            m.exitReason = it.reason;
            (m.cover || []).forEach((c: any) => (c.to = addDays(it.exitDate, -1)));
            (m.termsHistory || []).forEach((t: any) => (t.to ||= addDays(it.exitDate, -1)));
        } else if (it.kind === 'TERMS_CHANGE') {
            const m = get(it.memberId);
            ['categoryId', 'annualSalary', 'grade', 'outstandingBalance'].forEach((k) => {
                if (it[k] !== undefined && it[k] !== null && it[k] !== '') m[k] = it[k];
            });
            refreshMember(m, it.effectiveDate || e.effectiveDate);
            openCaseIfLimited(m);
        }
    }
    e.status = 'APPLIED';
    e.appliedAt = now();
}

/** Recalculate a member's cover and add a terms-history line from a date. */
export function refreshMember(m: Rec, from: string) {
    const cat = find(m.categoryId);
    (m.termsHistory ||= []).forEach((t: any) => (t.to ||= addDays(from, -1)));
    m.termsHistory.unshift({
        categoryId: m.categoryId,
        categoryName: cat?.name,
        categoryCode: cat?.code,
        annualSalary: m.annualSalary,
        grade: m.grade,
        outstandingBalance: m.outstandingBalance,
        from,
        to: null
    });
    m.cover = computeCover(m, from);
    m.annualPremium = annualPremiumOf(m.cover);
}

function openCaseIfLimited(m: Rec) {
    const limited = (m.cover || []).filter((c: any) => c.coverStatus === 'LIMITED_TO_FCL');
    if (!limited.length) return;
    if (list(m.schemeId, 'medical-cases').some((c) => c.memberId === m.id && ['OPEN', 'AWAITING_DECISION'].includes(c.status))) return;
    const scheme = get(m.schemeId);
    create(m.schemeId, 'medical-cases', {
        caseNumber: nextNumber('UW', 6),
        schemeId: m.schemeId,
        schemeNumber: scheme.schemeNumber,
        memberId: m.id,
        memberNumber: m.memberNumber,
        personName: m.name,
        trigger: 'ABOVE_FREE_COVER_LIMIT',
        reason: 'Cover above the free cover limit',
        requestedSumAssured: limited[0].requestedSumAssured,
        heldSumAssured: limited[0].sumAssured,
        openedOn: today(),
        dueBy: addDays(today(), Number(scheme.medicalLapseDays || 90)),
        status: 'OPEN',
        consent: false
    });
}

// ---------- Billing ----------
const MONTHS: Record<string, number> = { MONTHLY: 1, QUARTERLY: 3, HALF_YEARLY: 6, SEMI_ANNUAL: 6, ANNUAL: 12, ANNUALLY: 12 };

/** The nightly billing run: a draft bill for each period starting within 14 days, up to now. */
export function runBilling(scheme: Rec) {
    if (scheme.status !== 'ACTIVE' || scheme.coinsuranceRole === 'FOLLOWER') return;
    const step = MONTHS[scheme.billingFrequency] || 1;
    const horizon = addDays(today(), 14);
    const bills = list(scheme.id, 'bills');
    let from = scheme.commencementDate;
    for (let i = 0; i < 60 && from <= horizon; i++, from = addMonths(scheme.commencementDate, step * (i))) {
        if (bills.some((b) => b.periodFrom === from && b.status !== 'CANCELLED')) continue;
        makeBill(scheme, from, addDays(addMonths(from, step), -1), step);
    }
}

function makeBill(scheme: Rec, periodFrom: string, periodTo: string, months: number) {
    const members = list(scheme.id, 'members').filter((m) => m.joinedOn <= periodTo && (!m.exitedOn || m.exitedOn > periodFrom));
    const lines: any[] = [];
    for (const m of members) {
        for (const c of m.cover || []) {
            lines.push({
                memberId: m.id,
                memberNumber: m.memberNumber,
                staffNumber: m.staffNumber,
                loanNumber: m.loanNumber,
                name: m.name,
                dependantTypeName: c.dependantId ? (m.dependants || []).find((d: any) => d.id === c.dependantId)?.dependantTypeName : undefined,
                benefitType: c.benefitType,
                kind: 'REGULAR',
                coverFrom: periodFrom,
                coverTo: periodTo,
                sumAssured: c.sumAssured,
                annualPremium: c.annualPremium,
                amount: round2((Number(c.annualPremium || 0) * months) / 12)
            });
        }
    }
    const adjustments = list(scheme.id, 'billing-adjustments').filter((a) => a.status === 'APPROVED' && !a.billId);
    const manual = round2(adjustments.reduce((s, a) => s + (a.kind === 'CREDIT' ? -1 : 1) * Number(a.amount), 0));
    const regular = round2(lines.reduce((s, l) => s + l.amount, 0));
    const bill = create(scheme.id, 'bills', {
        schemeId: scheme.id,
        billNumber: nextNumber('B', 6),
        periodFrom,
        periodTo,
        dueDate: periodFrom,
        currency: scheme.currency,
        regularPremium: regular,
        adjustments: 0,
        manualAdjustments: manual,
        total: round2(regular + manual),
        amountAllocated: 0,
        status: 'DRAFT',
        createdBy: 'Billing run',
        lines
    });
    adjustments.forEach((a) => {
        a.billId = bill.id;
        a.status = 'APPLIED';
    });
}

/** Apply unallocated money to issued bills, oldest period first. */
export function allocate(scheme: Rec) {
    const receipts = list(scheme.id, 'receipts').filter((r) => r.status === 'RECORDED');
    const bills = list(scheme.id, 'bills')
        .filter((b) => ['ISSUED', 'PART_PAID'].includes(b.status))
        .sort((a, b) => a.periodFrom.localeCompare(b.periodFrom));
    for (const r of receipts) {
        let left = round2(Number(r.amount) - (r.allocations || []).reduce((s: number, x: any) => s + x.amount, 0));
        for (const b of bills) {
            if (left <= 0) break;
            const due = round2(b.total - b.amountAllocated);
            if (due <= 0) continue;
            const take = Math.min(due, left);
            b.amountAllocated = round2(b.amountAllocated + take);
            b.status = b.amountAllocated >= b.total ? 'PAID' : 'PART_PAID';
            (r.allocations ||= []).push({ billId: b.id, billNumber: b.billNumber, periodFrom: b.periodFrom, periodTo: b.periodTo, amount: round2(take) });
            left = round2(left - take);
        }
    }
}

export function account(scheme: Rec, asOf?: string) {
    const on = asOf || today();
    const bills = list(scheme.id, 'bills').filter((b) => ['ISSUED', 'PART_PAID', 'PAID'].includes(b.status) && (b.issuedAt || '').slice(0, 10) <= on);
    const receipts = list(scheme.id, 'receipts').filter((r) => r.status !== 'REVERSED' && r.receivedOn <= on);
    const refunds = list(scheme.id, 'credit-refunds').filter((r) => r.status === 'APPROVED');
    const billed = round2(bills.reduce((s, b) => s + b.total, 0));
    const received = round2(receipts.reduce((s, r) => s + Number(r.amount), 0));
    const refunded = round2(refunds.reduce((s, r) => s + Number(r.amount), 0));
    const allocated = round2(bills.reduce((s, b) => s + b.amountAllocated, 0));
    const outstanding = round2(billed - allocated);
    const grace = Number(scheme.graceDays ?? 30);
    const overdueBills = bills.filter((b) => b.total > b.amountAllocated && addDays(b.dueDate, grace) < on);
    const overdue = round2(overdueBills.reduce((s, b) => s + (b.total - b.amountAllocated), 0));
    return {
        billed,
        received,
        refunded,
        outstanding,
        credit: Math.max(0, round2(received - allocated - refunded)),
        overdue,
        inArrears: overdue > 0,
        overdueBills,
        asOf: on
    };
}

export function arrears() {
    return all('schemes')
        .filter((s) => s.status === 'ACTIVE')
        .map((s) => ({ s, a: account(s) }))
        .filter(({ a }) => a.inArrears)
        .map(({ s, a }) => {
            const oldest = a.overdueBills.map((b: any) => b.dueDate).sort()[0];
            return {
                id: s.id,
                schemeId: s.id,
                schemeNumber: s.schemeNumber,
                schemeName: s.name,
                policyholderName: s.policyholderName,
                currency: s.currency,
                oldestDueDate: oldest,
                daysOverdue: Math.round((Date.parse(today()) - Date.parse(oldest)) / 86400000),
                billsOverdue: a.overdueBills.length,
                amount: a.overdue,
                amountDue: a.overdue
            };
        });
}

// ---------- Claims ----------
const PAYS_FOR: Record<string, string[]> = {
    DEATH: ['GLA', 'LAST_EXPENSE', 'CREDIT_LIFE'],
    ACCIDENTAL_DEATH: ['GLA', 'ACCIDENTAL_DEATH', 'LAST_EXPENSE', 'CREDIT_LIFE'],
    PERMANENT_DISABILITY: ['PTD'],
    TEMPORARY_DISABILITY: ['TTD'],
    CRITICAL_ILLNESS: ['CRITICAL_ILLNESS']
};

export function registerClaim(body: any) {
    const m = get(body.memberId, 'members');
    const scheme = get(m.schemeId);
    const ph = find(scheme.policyholderId);
    const personId = body.dependantId || null;
    if (all('claims').some((c) => c.memberId === m.id && (c.dependantId || null) === personId && ['REGISTERED', 'ASSESSING', 'ASSESSED', 'PENDING_APPROVAL'].includes(c.status))) {
        problem(409, 'claim-in-progress', 'This person already has a claim in progress.');
    }
    if (body.eventDate < m.joinedOn || (m.exitedOn && body.eventDate >= m.exitedOn)) {
        problem(422, 'not-covered-on-event-date', 'The person had no cover on the event date.', [{ field: 'eventDate', message: 'Not covered on this date' }]);
    }
    const covers = (m.cover || []).filter((c: any) => (PAYS_FOR[body.eventType] || []).includes(c.benefitType) && (c.dependantId || null) === personId);
    if (!covers.length) problem(422, 'no-cover-for-event', 'The person has no cover that pays for this event.', [{ field: 'eventType', message: 'No cover pays for this event' }]);

    // Claim validity: the latest approved rule for the benefit, else 12 months and FLAG.
    const rules = list(scheme.productId, 'claim-validity').filter((r) => r.status === 'APPROVED' && covers.some((c: any) => c.benefitId === r.benefitId));
    const rule = rules.sort((a, b) => (b.approvedOn || '').localeCompare(a.approvedOn || ''))[0];
    const months = Number(rule?.notificationMonths || 12);
    const late = body.notifiedOn > addMonths(body.eventDate, months);
    if (late && rule?.lateAction === 'REFUSE') problem(422, 'claim-notified-late', `Notified more than ${months} months after the event; this product refuses late claims.`);

    const dependant = personId ? (m.dependants || []).find((d: any) => d.id === personId) : null;
    const claim = create(scheme.id, 'claims', {
        claimNumber: nextNumber('CL', 6),
        schemeId: scheme.id,
        schemeNumber: scheme.schemeNumber,
        memberId: m.id,
        memberNumber: m.memberNumber,
        dependantId: personId,
        dependantName: dependant?.name,
        personName: dependant?.name || m.name,
        policyholderType: ph?.type,
        currency: scheme.currency,
        eventType: body.eventType,
        eventDate: body.eventDate,
        notifiedOn: body.notifiedOn,
        registeredOn: today(),
        conditionCode: body.conditionCode,
        cause: body.cause,
        catastropheEventId: body.catastropheEventId,
        catastropheEventName: body.catastropheEventId ? find(body.catastropheEventId)?.name : undefined,
        late,
        assessor: me(),
        status: 'REGISTERED',
        admittedAmount: 0,
        premiumDeduction: 0,
        netPayable: 0
    });
    const terms = list(scheme.productId, 'claim-terms').filter((t) => t.status === 'APPROVED');
    for (const c of covers) {
        const t = terms.find((x) => x.benefitId === c.benefitId);
        const item: any = { benefitId: c.benefitId, benefitType: c.benefitType, sumAssured: c.sumAssured, creditLife: !!c.creditLife, decision: null };
        if (c.benefitType === 'PTD' && t?.deferredMonths) item.deferredUntil = addMonths(body.eventDate, Number(t.deferredMonths));
        if (c.benefitType === 'TTD' && t) {
            item.instalmentAmount = round2(t.instalmentBasis === 'MONTHLY_SALARY' ? (Number(m.annualSalary || 0) / 12) * (Number(t.instalmentPercent) / 100) : (c.sumAssured * Number(t.instalmentPercent)) / 100);
            item.maxInstalments = t.maxInstalments;
        }
        create(claim.id, 'items', item);
    }
    // Requirement checklist: approved claim requirement types for each benefit, or the basic set.
    const types = all('claim-requirement-types').filter((t) => ['APPROVED', 'ACTIVE'].includes(t.status));
    const seen = new Set<string>();
    for (const c of covers) {
        const forBenefit = types.filter((t) => !t.benefitType || t.benefitType === c.benefitType);
        const set = forBenefit.length ? forBenefit.map((t) => ({ code: t.code, name: t.name })) : [{ code: 'CLAIM_FORM', name: 'Claim form' }, ...(/DEATH/.test(body.eventType) ? [{ code: 'DEATH_CERT', name: 'Death certificate' }] : [{ code: 'MEDICAL_REPORT', name: 'Medical report' }])];
        for (const r of set) {
            if (seen.has(`${c.benefitType}:${r.code}`)) continue;
            seen.add(`${c.benefitType}:${r.code}`);
            create(claim.id, 'requirements', { ...r, benefitType: c.benefitType, status: 'OUTSTANDING' });
        }
    }
    return claim;
}

export function refreshClaim(c: Rec) {
    const items = list(c.id, 'items');
    const reqs = list(c.id, 'requirements');
    c.admittedAmount = round2(items.reduce((s, i) => s + Number(i.amount || 0), 0));
    c.netPayable = round2(c.admittedAmount - Number(c.premiumDeduction || 0));
    if (!['REGISTERED', 'ASSESSING', 'ASSESSED'].includes(c.status)) return;
    const touched = items.some((i) => i.decision) || reqs.some((r) => r.status !== 'OUTSTANDING');
    const done = items.length > 0 && items.every((i) => i.decision) && reqs.every((r) => ['RECEIVED', 'WAIVED'].includes(r.status));
    c.status = done ? 'ASSESSED' : touched ? 'ASSESSING' : 'REGISTERED';
}

/** Exit a member whose own death claim is approved. */
export function exitOnDeath(c: Rec) {
    if (!/DEATH/.test(c.eventType) || c.dependantId) return;
    const m = find(c.memberId);
    if (!m || m.status === 'EXITED') return;
    m.status = 'EXITED';
    m.exitedOn = addDays(c.eventDate, 1);
    m.exitReason = 'DECEASED';
    (m.cover || []).forEach((x: any) => (x.to = c.eventDate));
    const scheme = get(m.schemeId);
    const e = create(scheme.id, 'endorsements', {
        endorsementNumber: nextNumber('EN', 6),
        schemeId: scheme.id,
        source: 'CLAIM',
        effectiveDate: m.exitedOn,
        status: 'APPLIED',
        appliedAt: now()
    });
    create(e.id, 'items', { kind: 'EXIT', change: 'Exit (death claim)', memberId: m.id, memberNumber: m.memberNumber, name: m.name, staffNumber: m.staffNumber, effectiveDate: m.exitedOn, premiumAdjustment: -proRata(m.annualPremium || 0, scheme, m.exitedOn) });
    recomputeEndorsement(e);
}

/** Each participant's share of an amount on a coinsured scheme. */
export function sharesOf(schemeId: string, amount: number, withFee: boolean) {
    const arr = list(schemeId, 'coinsurance-arrangements').filter((a) => a.status !== 'ENDED').slice(-1)[0];
    if (!arr) return [];
    const ours = Number(arr.companySharePercent || 0);
    const fee = Number(arr.leaderFeePercent || 0);
    const rows = [{ participant: 'Us', sharePercent: ours, premiumShare: round2((amount * ours) / 100), amount: round2((amount * ours) / 100) }];
    for (const c of arr.coinsurers || []) {
        const pct = Number(c.sharePercent || 0);
        const share = round2((amount * pct) / 100);
        const leaderFee = withFee && arr.role === 'LEADER' ? round2((share * fee) / 100) : 0;
        rows.push({ coinsurerId: c.coinsurerId, coinsurerName: find(c.coinsurerId)?.name, sharePercent: pct, premiumShare: share, leaderFee, net: round2(share - leaderFee), amount: share } as any);
    }
    return rows;
}

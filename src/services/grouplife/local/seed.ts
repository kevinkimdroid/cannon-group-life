// Starter data for the built-in Group Life service, so every screen has something to show.
// All names are made-up samples. "Reset sample data" on the Group Life overview brings it back.
import { create, list, nextNumber, now, today, type Rec } from './store';
import { allocate, applyEndorsement, recomputeEndorsement, personName, proRata, annualPremiumOf, computeCover, runBilling } from './domain';

const SEED_USER = 'Sample data';

function rec(parent: string, kind: string, data: Record<string, any>): Rec {
    return create(parent, kind, { createdBy: SEED_USER, ...data });
}

/** Age bands from `lo` to `hi` in steps, with a rate per band. */
function bands(lo: number, hi: number, rates: [number, number][]) {
    return rates.map(([to, rate], i) => ({ ageFrom: i === 0 ? lo : rates[i - 1][0] + 1, ageTo: Math.min(to, hi), rate }));
}

export function seed() {
    // Dependant types
    const spouse = rec('', 'dependant-types', { code: 'SPOUSE', name: 'Spouse', minAge: 18, maxAge: 70, maxCount: 1, status: 'ACTIVE' });
    const child = rec('', 'dependant-types', { code: 'CHILD', name: 'Child', minAge: 0, maxAge: 25, maxCount: 6, status: 'ACTIVE' });

    // Product: GLA main benefit with a last expense rider covering spouse and children
    const product = rec('', 'products', { code: 'GLA-STD', name: 'Group Life Standard', currency: 'KES', ageBasis: 'AGE_LAST_BIRTHDAY', premiumDecimals: 2, quoteValidityDays: 30, status: 'ACTIVE', activatedOn: '2026-01-01' });
    const gla = rec(product.id, 'benefits', {
        benefitType: 'GLA',
        role: 'MAIN',
        allowedSaBases: ['SALARY_MULTIPLE', 'FLAT', 'GRADE'],
        mandatory: true,
        minEntryAge: 18,
        maxEntryAge: 64,
        maxCoverAge: 70,
        waitingPeriodDays: 0,
        effectiveFrom: '2026-01-01',
        dependantCover: []
    });
    rec(gla.id, 'rate-tables', {
        benefitId: gla.id,
        productId: product.id,
        version: 1,
        status: 'APPROVED',
        effectiveFrom: '2026-01-01',
        unit: 'PER_MILLE',
        ratingBasis: 'AGE_BANDED',
        rows: bands(18, 70, [
            [30, 1.2],
            [40, 1.8],
            [50, 3.0],
            [60, 5.5],
            [70, 9.0]
        ])
    });
    const lastExpense = rec(product.id, 'benefits', {
        benefitType: 'LAST_EXPENSE',
        role: 'RIDER',
        riderMode: 'ADDITIONAL',
        allowedSaBases: ['FLAT', 'PERCENT_OF_MAIN'],
        mandatory: false,
        minEntryAge: 18,
        maxEntryAge: 64,
        maxCoverAge: 70,
        effectiveFrom: '2026-01-01',
        dependantCover: [
            { dependantTypeId: spouse.id, dependantTypeName: 'Spouse', defaultSumAssured: 100000 },
            { dependantTypeId: child.id, dependantTypeName: 'Child', defaultSumAssured: 50000 }
        ]
    });
    const flat = (dt: string | null, rate: number) =>
        rec(lastExpense.id, 'rate-tables', { benefitId: lastExpense.id, productId: product.id, dependantTypeId: dt || undefined, version: 1, status: 'APPROVED', effectiveFrom: '2026-01-01', unit: 'PER_MILLE', ratingBasis: 'FLAT', rows: [{ rate }] });
    flat(null, 2.5);
    flat(spouse.id, 2.5);
    flat(child.id, 1.0);

    // Underwriting set-up
    rec('', 'medical-requirement-types', { code: 'MER', name: 'Medical examination report', status: 'ACTIVE' });
    rec('', 'medical-requirement-types', { code: 'BLOOD', name: 'Blood profile', status: 'ACTIVE' });
    rec('', 'medical-requirement-types', { code: 'ECG', name: 'Resting ECG', status: 'ACTIVE' });
    rec('', 'medical-providers', { name: 'Sample Medical Centre', kind: 'CLINIC', phone: '0700 000 000', status: 'ACTIVE' });

    // Claims set-up
    rec('', 'claim-requirement-types', { code: 'CLAIM_FORM', name: 'Claim form', benefitType: 'GLA', status: 'APPROVED' });
    rec('', 'claim-requirement-types', { code: 'DEATH_CERT', name: 'Death certificate', benefitType: 'GLA', status: 'APPROVED' });
    rec('', 'claim-requirement-types', { code: 'BURIAL_PERMIT', name: 'Burial permit', benefitType: 'LAST_EXPENSE', status: 'APPROVED' });

    // Coinsurer
    rec('', 'coinsurers', { name: 'Sample Life Assurance', registrationNumber: 'SAMPLE-001', contactEmail: 'claims@example.com', status: 'ACTIVE' });

    // Policyholder and an active scheme
    const ph = rec('', 'policyholders', { name: 'Sample Manufacturing Ltd', type: 'EMPLOYER', registrationNumber: 'PVT-SAMPLE', contactPerson: 'HR Manager', email: 'hr@example.com', phone: '0700 000 001', status: 'ACTIVE' });
    const start = `${today().slice(0, 4)}-01-01`;
    const scheme = rec('', 'schemes', {
        name: 'Sample Manufacturing Staff Scheme',
        schemeNumber: nextNumber('GL/', 6),
        policyholderId: ph.id,
        policyholderName: ph.name,
        productId: product.id,
        productName: product.name,
        currency: 'KES',
        commencementDate: start,
        anniversaryDate: `${start.slice(0, 4)}-12-31`,
        billingFrequency: 'MONTHLY',
        graceDays: 30,
        medicalLapseDays: 90,
        coinsuranceRole: 'NONE',
        status: 'ACTIVE',
        activatedOn: start
    });
    const mgt = rec(scheme.id, 'categories', { schemeId: scheme.id, code: 'MGT', name: 'Management', saBasis: 'SALARY_MULTIPLE', salaryMultiple: 3, freeCoverLimit: 10000000, maxCoverAge: 65 });
    const staff = rec(scheme.id, 'categories', { schemeId: scheme.id, code: 'STAFF', name: 'Staff', saBasis: 'SALARY_MULTIPLE', salaryMultiple: 2, freeCoverLimit: 5000000, maxCoverAge: 65 });
    for (const cat of [mgt, staff]) {
        rec(cat.id, 'benefits', { productBenefitId: gla.id, benefitType: 'GLA', rateSource: 'TABLE', status: 'ACTIVE' });
        rec(cat.id, 'benefits', {
            productBenefitId: lastExpense.id,
            benefitType: 'LAST_EXPENSE',
            saBasis: 'FLAT',
            flatAmount: 100000,
            dependantCover: [
                { dependantTypeId: spouse.id, sumAssured: 100000 },
                { dependantTypeId: child.id, sumAssured: 50000 }
            ],
            rateSource: 'TABLE',
            status: 'ACTIVE'
        });
    }

    // Members, joined through an approved endorsement as the process requires
    const e = rec(scheme.id, 'endorsements', { schemeId: scheme.id, endorsementNumber: nextNumber('EN', 6), source: 'MANUAL', effectiveDate: start, status: 'PENDING_APPROVAL' });
    const people = [
        { surname: 'Otieno', otherNames: 'Grace Achieng', gender: 'FEMALE', dateOfBirth: '1982-04-12', cat: mgt, salary: 4800000, staffNumber: 'S001', spouse: true, kids: 2 },
        { surname: 'Kamau', otherNames: 'Peter Njoroge', gender: 'MALE', dateOfBirth: '1975-09-30', cat: mgt, salary: 6000000, staffNumber: 'S002', spouse: true, kids: 1 },
        { surname: 'Wanjiru', otherNames: 'Mary', gender: 'FEMALE', dateOfBirth: '1994-02-03', cat: staff, salary: 960000, staffNumber: 'S003', spouse: false, kids: 0 },
        { surname: 'Mutua', otherNames: 'James Kioko', gender: 'MALE', dateOfBirth: '1988-07-21', cat: staff, salary: 1440000, staffNumber: 'S004', spouse: true, kids: 3 },
        { surname: 'Chebet', otherNames: 'Faith', gender: 'FEMALE', dateOfBirth: '1999-11-15', cat: staff, salary: 720000, staffNumber: 'S005', spouse: false, kids: 0 }
    ];
    people.forEach((p, i) => {
        const dependants = [
            ...(p.spouse ? [{ dependantTypeId: spouse.id, surname: p.surname, otherNames: 'Spouse', dateOfBirth: '1985-01-01', gender: p.gender === 'MALE' ? 'FEMALE' : 'MALE' }] : []),
            ...Array.from({ length: p.kids }, (_x, k) => ({ dependantTypeId: child.id, surname: p.surname, otherNames: `Child ${k + 1}`, dateOfBirth: `201${k + 2}-06-01`, gender: k % 2 ? 'MALE' : 'FEMALE' }))
        ];
        const join = {
            idType: 'NATIONAL_ID',
            idNumber: `2${String(1000000 + i * 7919)}`,
            surname: p.surname,
            otherNames: p.otherNames,
            dateOfBirth: p.dateOfBirth,
            gender: p.gender,
            categoryId: p.cat.id,
            staffNumber: p.staffNumber,
            annualSalary: p.salary,
            joinedOn: start,
            dependants
        };
        const trial = { ...join, schemeId: scheme.id, dependants: dependants.map((d, k) => ({ ...d, id: `t${k}`, name: personName(d) })) } as unknown as Rec;
        rec(e.id, 'items', { ...join, kind: 'JOIN', change: 'Join', name: personName(join), effectiveDate: start, premiumAdjustment: proRata(annualPremiumOf(computeCover(trial, start)), scheme, start) });
    });
    recomputeEndorsement(e);
    applyEndorsement(e);

    // Billing history: past months issued and paid; the current month left as a draft to review.
    runBilling(scheme);
    const thisMonth = today().slice(0, 7);
    list(scheme.id, 'bills')
        .filter((b) => b.periodFrom.slice(0, 7) < thisMonth)
        .forEach((b, i) => {
            Object.assign(b, { status: 'ISSUED', issuedBy: SEED_USER, issuedAt: `${b.periodFrom}T08:00:00.000Z` });
            rec(scheme.id, 'receipts', {
                schemeId: scheme.id,
                currency: 'KES',
                receiptNumber: nextNumber('R', 6),
                amount: b.total,
                receivedOn: b.periodFrom.slice(0, 8) + '10',
                method: 'BANK_TRANSFER',
                payerReference: `SAMPLE-${i + 1}`,
                financeSystem: 'TQ',
                status: 'RECORDED',
                recordedBy: SEED_USER,
                recordedAt: now(),
                allocations: []
            });
        });
    allocate(scheme);

}

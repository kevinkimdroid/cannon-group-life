// Routes for the Group Life Administration screens (see src/services/grouplife/process.ts for the process).
const pages = import.meta.glob('../views/grouplife/**/*.vue');

function v(path: string) {
    const page = pages[`../views/grouplife/${path}.vue`];
    if (!page) throw new Error(`Group Life page not found: ${path}`);
    return page;
}

export const groupLifeRoutes = [
    { name: 'GlOverview', path: '/grouplife', component: v('ProcessOverview') },
    // The redirect URI registered with the Group Life identity provider.
    { name: 'GlSignedIn', path: '/grouplife/signed-in', component: v('SignedIn') },
    // Approvals live on the home page, as in the design.
    { name: 'GlApprovals', path: '/grouplife/approvals', redirect: (to: any) => ({ path: '/grouplife', query: to.query }) },

    // 1. Product set-up
    { name: 'GlProducts', path: '/grouplife/products', component: v('products/ProductsList') },
    { name: 'GlProduct', path: '/grouplife/products/:id', component: v('products/ProductWorkspace') },
    { name: 'GlDependantTypes', path: '/grouplife/dependant-types', component: v('products/DependantTypes') },

    // 2. Scheme set-up
    { name: 'GlPolicyholders', path: '/grouplife/policyholders', component: v('schemes/PolicyholdersList') },
    { name: 'GlPolicyholder', path: '/grouplife/policyholders/:id', component: v('schemes/PolicyholderPage') },
    { name: 'GlSchemes', path: '/grouplife/schemes', component: v('schemes/SchemesList') },
    { name: 'GlScheme', path: '/grouplife/schemes/:id', component: v('schemes/SchemeWorkspace') },

    // 3. Members, endorsements and census
    { name: 'GlEndorsement', path: '/grouplife/endorsements/:id', component: v('members/EndorsementWorkspace') },
    { name: 'GlMember', path: '/grouplife/members/:id', component: v('members/MemberPage') },
    { name: 'GlPersonLookup', path: '/grouplife/person-lookup', component: v('members/PersonLookup') },
    { name: 'GlCensus', path: '/grouplife/census-imports/:id', component: v('members/CensusPage') },

    // 4. Underwriting
    { name: 'GlUnderwritingSetup', path: '/grouplife/underwriting/setup', component: v('underwriting/UnderwritingSetup') },
    { name: 'GlOverdueEvidence', path: '/grouplife/underwriting/overdue', component: v('underwriting/OverdueRequirements') },
    { name: 'GlMedicalCase', path: '/grouplife/medical-cases/:id', component: v('underwriting/MedicalCasePage') },

    // 5. Billing
    { name: 'GlBilling', path: '/grouplife/billing', component: v('billing/BillingList') },
    { name: 'GlBill', path: '/grouplife/bills/:id', component: v('billing/BillPage') },
    { name: 'GlReceipt', path: '/grouplife/receipts/:id', component: v('billing/ReceiptPage') },
    { name: 'GlArrears', path: '/grouplife/arrears', component: v('billing/ArrearsList') },

    // 6. Coinsurance
    { name: 'GlCoinsurers', path: '/grouplife/coinsurers', component: v('coinsurance/CoinsurersList') },
    { name: 'GlSettlement', path: '/grouplife/coinsurance-settlements/:id', component: v('coinsurance/SettlementPage') },
    { name: 'GlLeaderClaimAdvice', path: '/grouplife/leader-claim-advices/:id', component: v('coinsurance/LeaderClaimAdvicePage') },

    // 7. Claims
    { name: 'GlClaims', path: '/grouplife/claims', component: v('claims/ClaimsQueue') },
    { name: 'GlClaimsSetup', path: '/grouplife/claims/setup', component: v('claims/ClaimsSetup') },
    { name: 'GlClaim', path: '/grouplife/claims/:id', component: v('claims/ClaimPage') }
];

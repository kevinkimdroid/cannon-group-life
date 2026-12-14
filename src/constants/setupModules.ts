export type setupItem = {
    title: string;
    name: string;
    to: string;
    existing?: boolean;
};

export type setupGroup = {
    header: string;
    items: setupItem[];
};

function item(title: string, slug: string, existing = false): setupItem {
    return {
        title,
        name: `Setup${title.replace(/[^A-Za-z0-9]/g, '')}`,
        to: existing ? slug : `/configurations/setups/${slug}`,
        existing
    };
}

export const setupGroups: setupGroup[] = [
    {
        header: 'Company Parameters',
        items: [
            item('Number Formats', 'number-formats'),
            item('System Parameters', 'system-parameters'),
            item('Transaction Codes', 'transaction-codes'),
            item('Narratives', 'narratives'),
            item('Valuation Periods', 'valuation-periods'),
            item('Product Import Templates', 'product-import-templates'),
            item('Report Emailing', 'report-emailing'),
            item('Access Groups', '/configurations/accessGroups', true),
            item('Branches', '/configurations/branches', true),
            item('Alert Schedule', 'alert-schedule')
        ]
    },
    {
        header: 'Medical Tests Definition',
        items: [
            item('Medical Tests', 'medical-tests'),
            item('Medical Tests Groups', 'medical-tests-groups'),
            item('Medical Requirements', 'medical-requirements'),
            item('Renewal Medical Rating', 'renewal-medical-rating'),
            item('Product Provisions', 'product-provisions'),
            item('Medical UW Process Decisions', 'medical-uw-process-decisions')
        ]
    },
    {
        header: "Agents, Brokers & Reins Co's",
        items: [
            item('Agencies Definition', 'agencies-definition'),
            item('Commission Rates Definition', 'commission-rates-definition'),
            item('Override Commission Rate', 'override-commission-rate'),
            item('Budgets', 'budgets'),
            item('Bonus/Incentive Rates', 'bonus-incentive-rates')
        ]
    },
    {
        header: 'Proposers, Clients & Insureds',
        items: [
            item('Clients Definition', 'clients-definition'),
            item('Emails Setup', 'emails-setup')
        ]
    },
    {
        header: 'U/W & Quotations Rates',
        items: [
            item('Premium Masks', 'premium-masks'),
            item('Premium Rates', 'premium-rates'),
            item('Free Cover Limit Factors', 'free-cover-limit-factors'),
            item('Annuity Factors', 'annuity-factors'),
            item('Annuity Rate By Types', 'annuity-rate-by-types'),
            item('Interest Rates', 'interest-rates'),
            item('Pension Costing Factors', 'pension-costing-factors'),
            item('Premium Loadings', 'premium-loadings'),
            item('Discount Types', 'discount-types'),
            item('Loading Types', 'loading-types'),
            item('Loan Types', 'loan-types'),
            item('Claim Experience', 'claim-experience'),
            item('Short Term Rates', 'short-term-rates'),
            item('Profit Share', 'profit-share'),
            item('Investment Administration Charge', 'investment-administration-charge'),
            item('Surrender Value Rate', 'surrender-value-rate'),
            item('Fixed Sum Assured Rates', 'fixed-sum-assured-rates')
        ]
    },
    {
        header: 'U/W & Quotations Setups',
        items: [
            item('Group Life Occupations', 'group-life-occupations'),
            item('Cover Types', 'cover-types'),
            item('Product Cover Types Definition', 'product-cover-types-definition'),
            item('Cover Types Dependants', 'cover-types-dependants'),
            item('Product & Classes Definition', 'product-classes-definition'),
            item('Relation Types', 'relation-types'),
            item('Required Policy Documents', 'required-policy-documents'),
            item('Education Classes', 'education-classes'),
            item('Group Subdivisions', 'group-subdivisions'),
            item('Business Lines', 'business-lines'),
            item('Scheme Facilitators', 'scheme-facilitators'),
            item('Pension Category Levels', 'pension-category-levels'),
            item('Surrender Reasons', 'surrender-reasons')
        ]
    },
    {
        header: 'Reinsurance Definition',
        items: [
            item('Treaties', 'treaties'),
            item('Treaty Setups', 'treaty-setups'),
            item('RI Rates Table', 'ri-rates-table'),
            item('RI Rider Rates Table', 'ri-rider-rates-table'),
            item('RI OS Balance Table', 'ri-os-balance-table'),
            item('RI Portfolio Transaction Periods', 'ri-portfolio-transaction-periods')
        ]
    },
    {
        header: 'Taxes Definition',
        items: [
            item('Tax Types', 'tax-types'),
            item('Tax Rate By Product Tax Type', 'tax-rate-by-product-tax-type')
        ]
    }
];

export const setupItems = setupGroups.flatMap((group) => group.items);

import type { product } from '@/types/products/Product';

export type catalogProduct = {
    productShtDesc: string;
    productDesc: string;
    productType: string;
    productUmbrella: 'Y' | 'N';
};

/** Product types from the Select Product Type list. */
export const productCatalog: catalogProduct[] = [
    { productShtDesc: 'DA', productDesc: 'Deposit Administration', productType: 'PENS', productUmbrella: 'N' },
    { productShtDesc: 'GCL', productDesc: 'Group Credit Cover', productType: 'LOAN', productUmbrella: 'N' },
    { productShtDesc: 'GL-MP', productDesc: 'Group Mortgage Cover', productType: 'LOAN', productUmbrella: 'Y' },
    { productShtDesc: 'GLA', productDesc: 'Group Life Assurance', productType: 'EARN', productUmbrella: 'N' },
    { productShtDesc: 'GLCS', productDesc: 'Combined Solution Life Assurance', productType: 'EARN', productUmbrella: 'N' },
    { productShtDesc: 'GLE', productDesc: 'Group Last Expense', productType: 'FUNE', productUmbrella: 'N' },
    { productShtDesc: 'GTC', productDesc: 'Twinsave Chamaa', productType: 'FUNE', productUmbrella: 'N' },
    { productShtDesc: 'LGC', productDesc: 'Loan Guard Cover', productType: 'LOAN', productUmbrella: 'N' },
    { productShtDesc: 'OS', productDesc: 'Occupational Scheme', productType: 'PENS', productUmbrella: 'N' },
    { productShtDesc: 'PPP', productDesc: 'Individual Pension Plan', productType: 'PENS', productUmbrella: 'Y' },
    { productShtDesc: 'US', productDesc: 'Geminia Umbrella Scheme', productType: 'PENS', productUmbrella: 'Y' }
];

export function productShortKey(value?: string | null) {
    return (value || '').trim().toUpperCase();
}

function withUmbrella(item: product, umbrella: 'Y' | 'N', productType: string): product {
    const current = String(item.productUmbrella || '').trim().toUpperCase();
    return {
        ...item,
        productType: item.productType || productType,
        productUmbrella: current === 'Y' || current === 'N' ? current : umbrella
    };
}

function localProduct(entry: catalogProduct): product {
    return {
        productCode: entry.productShtDesc,
        productShtDesc: entry.productShtDesc,
        productDesc: entry.productDesc,
        productType: entry.productType,
        productUmbrella: entry.productUmbrella,
        productUmbrellaType: '',
        productStatus: 'ACTIVE',
        productYrtoSanlRate: '',
        productYrtoQtrRate: '',
        productYrtoMnthRate: '',
        productYrtoAnnualRate: '',
        productMnthtoAnnlRate: '',
        productMnthtoSannlRate: '',
        productMnthtoQtrRate: '',
        productMnthtoMnthlyRate: '',
        productPmasCode: '',
        productMinMatTerm: '',
        prodMatOption: '',
        prodMatApplicable: '',
        prodQuoteReportName: '',
        prodPropReportName: '',
        prodIntrCalcMode: '',
        prodIntrCalcPeriod: '',
        productTermFromRetireAge: '',
        productInvContriLimitPeriod: '',
        productPensionType: '',
        productStartDate: '',
        productEndDate: '',
        productPensionAdminType: '',
        productMinAge: '',
        productMaxAge: '',
        productOrganization: null as unknown as product['productOrganization'],
        productMemberCovered: '',
        productPolicySequenceNo: '',
        productMinTerm: '',
        productMaxTerm: '',
        productApplMatPayouts: '',
        productMultipleOptions: '',
        productOptionLabel: ''
    };
}

export function mergeProductCatalog(existing: product[] = [], directory: product[] = []): product[] {
    const byShort = new Map<string, product>();
    for (const item of [...existing, ...directory]) {
        const key = productShortKey(item?.productShtDesc);
        if (key && !byShort.has(key)) byShort.set(key, item);
    }

    const merged: product[] = [];
    const seen = new Set<string>();

    for (const item of existing) {
        const key = productShortKey(item?.productShtDesc) || String(item?.productCode || '');
        if (!key || seen.has(key)) continue;
        seen.add(key);
        const catalog = productCatalog.find((entry) => productShortKey(entry.productShtDesc) === productShortKey(item.productShtDesc));
        merged.push(catalog ? withUmbrella(item, catalog.productUmbrella, catalog.productType) : item);
    }

    for (const entry of productCatalog) {
        const key = productShortKey(entry.productShtDesc);
        if (seen.has(key)) continue;
        const fromApi = byShort.get(key);
        merged.push(fromApi ? withUmbrella(fromApi, entry.productUmbrella, entry.productType) : localProduct(entry));
        seen.add(key);
    }

    return merged;
}

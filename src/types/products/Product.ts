import type { organization } from "../organizations/Organization";

export type product = {
    productCode: string,
    productShtDesc: string,
    productDesc: string,
    productYrtoSanlRate: string,
    productYrtoQtrRate: string,
    productYrtoMnthRate: string,
    productYrtoAnnualRate: string,
    productMnthtoAnnlRate: string,
    productMnthtoSannlRate: string,
    productMnthtoQtrRate: string,
    productMnthtoMnthlyRate: string,
    productPmasCode: string,
    productMinMatTerm: string,
    prodMatOption: string,
    prodMatApplicable: string,
    prodQuoteReportName: string,
    prodPropReportName: string,
    prodIntrCalcMode: string,
    prodIntrCalcPeriod: string,
    productType: string,
    productTermFromRetireAge: string,
    productInvContriLimitPeriod: string,
    productPensionType: string,
    productStatus: string,
    productStartDate: string,
    productEndDate: string,
    productUmbrella: string,
    productUmbrellaType: string,
    productPensionAdminType: string,
    productMinAge: string,
    productMaxAge: string,
    productOrganization: organization, //organization obj.
    productMemberCovered: string,
    productPolicySequenceNo: string,
    productMinTerm: string,
    productMaxTerm: string,
    productApplMatPayouts: string,
    productMultipleOptions: string,
    productOptionLabel: string,
};

export type productCoverType = {
    coverCode: string,
    coverShtDesc: string,
    coverDesc: string,
    coverRateType: string,
    coverMainCover: string,
    coverWaiverRates: string,
    coverRatesFreqOfPayment: string,
    coverWaiverMultiplier: string,
}

export type productUmbrellaScheme = {
    prodUmbSchemeCode: string,
    prodUmbSchemeProduct: product,
    prodUmbSchemeOrganization: organization, //organization obj.
    prodUmbSchemeRefNo: string,
    prodUmbSchemeName: string,
    prodUmbSchemeEffDate: string,
    prodUmbSchemePinNo: string,
    prodUmbSchemeTaxExcemptNo: string,
    prodUmbSchemeRegNo: string,
    prodUmbSchemeStatus: string,
};

export type productTerm = any; 

export type productOption = {
    optionCode: string,
    optionProduct: product,
    optionProductId: string,
    optionShtDesc: string,
    optionDesc: string,
    optionMinTerm: string,
    optionMaxTerm: string,
    optionMatPerc: string,
    optionMatLastNoYrs: string,
    optionMatTotalMaturity: string,
    optionMatPymtYrs: string,
    optionMatPymtType: string,
    optionMatPrdAsDivFact: string,
    optionMatPymtFreqYrs: string,
    optionPortalName: string,
    optionTotalMaturityPayouts: string,
    optionDefault: string
}; 

export type productPayout = any; 

export type productBenefitScheme = {
    prodCoverCode: string,
    prodCoverProduct: product,
    prodCoverProductId: string,
    prodCoverType: productCoverType,
    prodCoverTypeId: string,
    prodCoverMaxSA: string,
    prodCoverMainSAPerc: string,
    prodCoverInbuilt: string,
    prodCoverMandatory: string
};   

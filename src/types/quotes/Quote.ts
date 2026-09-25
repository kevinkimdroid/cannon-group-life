import type { product } from "../products/Product";
import type { client } from "../clients/Client";

export type quote = {
    quoteCode: string,
    quoteEffectiveDate: string,
    quoteProduct: product,
    quoteProductOption: string,
    quoteClient: client,
    quotePolicyOwnerClient: string,
    quoteFreqOfPayment: string,
    quoteTerm: string,
    quoteSumAssured: string,
    quotePremium: string,
    quoteStatus: string,
    quoteSwitch: string,
    quoteAgentCode: string,
    quoteMandatoryMedicals: string,
    quoteAcceptDeclaration: string,
    quoteAcceptMedicals: string,
    quoteTqPolCode: string,
    quoteModeOfPayment: string,
    quoteLienApplicable: string,
    quoteTqProposalNo: string,
    quoteTotalEMV: string,
    quoteTotalEMVIntr: string,
    quoteTotalContribution: string,
    quoteTotalInvestment: string,
    quoteSourceFunds: string,
    quoteSavePoint: string,
    quoteRetireAge: string
}

export type quoteSummary = {
    quoteCode: string,
    quoteEffectiveDate: string,
    agentName: string,
    productDesc: string,
    clientName: string,
    clientEmail: string,
    clientDateOfBirth: string,
    quoteTerm: string,
    quoteFreqOfPayment: string,
    quoteSumAssured: string,
    quotePremium: string
};

export type quoteStats = {
    agnCode: string,
    agentStatName: string,
    agentStatValue: string
}

export type saveQuoteResponse = {
    quoteCode: number,
    prodCode: number,
    optionCode: number,
    client: {
        clientCode: number,
        clientTitle: string,
        clientName: string,
        clientOtherNames: string,
        clientGender: string,
        clientEmail: string,
        clientDateOfBirth: string,
        clientTelephone: string,
        clientMaritalStatus: string,
        clientOccupation: string,
        clientEmployer: string,
        clientPhysicalAddress: string,
        clientPIN: string,
        clientIDImage: string,
        clientGoodHealth: string,
        clientMedCondition: string,
        clientHeight: string,
        clientWeight: string,
        clientMedCheckup: string,
        clientType: string,
        clientIdNumber: string,
        clientNationality: string,
        clientTqClientCode: number,
        clientGoodHealthComments: string,
        clientMedConditionComments: string,
        clientMedCheckupComments: string,
        clientAdditionalComments: string
    },
    ownerClient: {
        clientCode: number,
        clientTitle: string,
        clientName: string,
        clientOtherNames: string,
        clientGender: string,
        clientEmail: string,
        clientDateOfBirth: string,
        clientTelephone: string,
        clientMaritalStatus: string,
        clientOccupation: string,
        clientEmployer: string,
        clientPhysicalAddress: string,
        clientPIN: string,
        clientIDImage: string,
        clientGoodHealth: string,
        clientMedCondition: string,
        clientHeight: string,
        clientWeight: string,
        clientMedCheckup: string,
        clientType: string,
        clientIdNumber: string,
        clientNationality: string,
        clientTqClientCode: number,
        clientGoodHealthComments: string,
        clientMedConditionComments: string,
        clientMedCheckupComments: string,
        clientAdditionalComments: string
    },
    term: number,
    freqOfPayment: string,
    sumAssured: number,
    premium: number,
    reversionaryBonus: number,
    terminalBonus: number,
    totalBenefit: number,
    modeOfPayment: string,
    lienApplicable: string,
    totalContribution: number,
    totalInvestmentAmt: number,
    totalEMVAmt: number,
    totalEMVIntrAmt: number,
    savePoint: string,
    quoteReportName: string,
    benefits: [
        {
            quoteBenefitCode: number,
            quoteBenefitName: string,
            quoteBenefitSA: number,
            quoteBenefitRate: number,
            quoteBenefitPrem: number
        }
    ],
    maturities: [
        {
            quoteMatCode: number,
            quoteMatNo: number,
            quoteMatPercentage: number,
            quoteMatAmount: number
        }
    ],
    beneficiaries: [
        {
            quoteBenCode: number,
            quoteBenQuote: number,
            quoBenName: string,
            quoBenTel: string,
            quoBenIdNo: string,
            quoBenDateOfBirth: string,
            quoBenPerc: number,
            quoBenRelType: string,
            quoBenGuardianName: string,
            quoBenGuardianTel: string,
            quoBenGuardianIdNo: string,
            quoBenGuardianRelType: string
        }
    ],
    clientMedHistory: [
        {
            clientMedHCode: number,
            clientMedHClientCode: number,
            clientMedHAilment: string,
            clientMedHAilmentWef: string,
            clientMedHAilmentWet: string,
            clientMedHBodyPart: string,
            clientMedHHospital: string,
            clientMedHDoctor: string,
            clientMedHMedFreq: string
        }
    ],
    clientFamHistory: [
        {
            clientFamHCode: number,
            clientFamHClientCode: number,
            clientFamHLifeStatus: string,
            clientFamHHealthStatus: string,
            clientFamHAge: number,
            clientFamHSicknessType: string,
            clientFamHSicknessDuration: number,
            clientFamHDeathCause: string
        }
    ],
    clientPhotos: [
        {
            clientPhotoCode: number,
            clientPhotoType: string,
            clientPhotoPath: string,
            clientPhotoDate: string
        }
    ],
    intrProjections: [
        {
            quoteIntrCode: number,
            quoteIntrYr: number,
            quoteIntrOpenBal: number,
            quoteIntrAmount: number,
            quoteIntrLifeCvrAmt: number,
            quoteIntrWithdrawalCharge: number,
            quoteIntrClosingBal: number,
            quoteIntrEarlEcashAmt: number,
            quoteIntrClosingBalLifeCvr: number
        }
    ]
}

export type pushQuoteResponse = {
    quoteCode: number,
    prodCode: number,
    optionCode: number,
    client: {
        clientCode: number,
        clientTitle: string,
        clientName: string,
        clientOtherNames: string,
        clientGender: string,
        clientEmail: string,
        clientDateOfBirth: string,
        clientTelephone: string,
        clientMaritalStatus: string,
        clientOccupation: string,
        clientEmployer: string,
        clientPhysicalAddress: string,
        clientPIN: string,
        clientIDImage: string,
        clientGoodHealth: string,
        clientMedCondition: string,
        clientHeight: string,
        clientWeight: string,
        clientMedCheckup: string,
        clientType: string,
        clientIdNumber: string,
        clientNationality: string,
        clientTqClientCode: number,
        clientGoodHealthComments: string,
        clientMedConditionComments: string,
        clientMedCheckupComments: string,
        clientAdditionalComments: string
    },
    ownerClient: {
        clientCode: number,
        clientTitle: string,
        clientName: string,
        clientOtherNames: string,
        clientGender: string,
        clientEmail: string,
        clientDateOfBirth: string,
        clientTelephone: string,
        clientMaritalStatus: string,
        clientOccupation: string,
        clientEmployer: string,
        clientPhysicalAddress: string,
        clientPIN: string,
        clientIDImage: string,
        clientGoodHealth: string,
        clientMedCondition: string,
        clientHeight: string,
        clientWeight: string,
        clientMedCheckup: string,
        clientType: string,
        clientIdNumber: string,
        clientNationality: string,
        clientTqClientCode: number,
        clientGoodHealthComments: string,
        clientMedConditionComments: string,
        clientMedCheckupComments: string,
        clientAdditionalComments: string
    },
    term: number,
    freqOfPayment: string,
    sumAssured: number,
    premium: number,
    reversionaryBonus: number,
    terminalBonus: number,
    totalBenefit: number,
    modeOfPayment: string,
    lienApplicable: string,
    totalContribution: number,
    totalInvestmentAmt: number,
    totalEMVAmt: number,
    totalEMVIntrAmt: number,
    savePoint: string,
    benefits: [
        {
            quoteBenefitCode: number,
            quoteBenefitName: string,
            quoteBenefitSA: number,
            quoteBenefitRate: number,
            quoteBenefitPrem: number
        }
    ],
    maturities: [
        {
            quoteMatCode: number,
            quoteMatNo: number,
            quoteMatPercentage: number,
            quoteMatAmount: number
        }
    ],
    beneficiaries: [
        {
            quoteBenCode: number,
            quoteBenQuote: number,
            quoBenName: string,
            quoBenTel: string,
            quoBenIdNo: string,
            quoBenDateOfBirth: string,
            quoBenPerc: number,
            quoBenRelType: string,
            quoBenGuardianName: string,
            quoBenGuardianTel: string,
            quoBenGuardianIdNo: string,
            quoBenGuardianRelType: string
        }
    ],
    clientMedHistory: [
        {
            clientMedHCode: number,
            clientMedHClientCode: number,
            clientMedHAilment: string,
            clientMedHAilmentWef: string,
            clientMedHAilmentWet: string,
            clientMedHBodyPart: string,
            clientMedHHospital: string,
            clientMedHDoctor: string,
            clientMedHMedFreq: string
        }
    ],
    clientFamHistory: [
        {
            clientFamHCode: number,
            clientFamHClientCode: number,
            clientFamHLifeStatus: string,
            clientFamHHealthStatus: string,
            clientFamHAge: number,
            clientFamHSicknessType: string,
            clientFamHSicknessDuration: number,
            clientFamHDeathCause: string
        }
    ],
    clientPhotos: [
        {
            clientPhotoCode: number,
            clientPhotoType: string,
            clientPhotoPath: string,
            clientPhotoDate: string
        }
    ],
    intrProjections: [
        {
            quoteIntrCode: number,
            quoteIntrYr: number,
            quoteIntrOpenBal: number,
            quoteIntrAmount: number,
            quoteIntrLifeCvrAmt: number,
            quoteIntrWithdrawalCharge: number,
            quoteIntrClosingBal: number,
            quoteIntrEarlEcashAmt: number,
            quoteIntrClosingBalLifeCvr: number
        }
    ]
}

export type checkOffInst = {
    checkOffInstCode: string,
    checkOffInstName: string
}

export type payments = {
    quotePayCode: string,
    quotePayRequestDate: string,
    quotePayMerchReqId: string,
    quotePayCheckReqId: string,
    quotePayReqRespDesc: string,
    quotePayReqRespCode: string,
    quotePayReqRespCustMsg: string,
    quotePayResponseCode: string,
    quotePayResponseDescription: string,
    quotePayResultCode: string,
    quotePayResultDescription: string,
    quotePayReceiptNumber: string,
    quotePayTelephone: string,
    quotePayReceiptAmount: string,
    quotePayReceiptDate: string,
    quotePayRequestAmount: string
}
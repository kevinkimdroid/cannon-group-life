export type commission = {
    ltrTransNo: string,
    ltrTransType: string,
    ltrTransDoneBy: string,
    ltrTransDate: string,
    ltrTransDateFrom: string,
    ltrTransDateTo: string
};

export type commInvoice = {
    agnComSummaryCode: string,
    agnComSummaryAgent: {
        agentCode: string,
        agentName: string,
        agentShtDesc: string,
        agentPasswordReset: string,
        agentPasswordResetCode: string,
        agentPasswordResetDate: string,
        agentEmail: string,
        agentPhysicalAddr: string,
        agentPostalAddr: string,
        agentTelephone: string,
        agentPIN: string,
        agentIDNo: string,
        agentStatus: string,
        agentRegNo: string,
        agentAccountType: string,
        agentBranchCode: string
    },
    agnComSummaryTransaction: {
        ltrTransNo: string,
        ltrTransType: string,
        ltrTransDoneBy: string,
        ltrTransDate: string,
        ltrTransDateFrom: string,
        ltrTransDateTo: string,
        ltrTransAuthorised: string,
        ltrClaCode: string
    },
    agnComSummaryTotalCommAmt: string,
    agnComSummaryTotalWtaxAmt: string,
    agnComSummaryTotalNetAmt: string,
    agnComSummaryStatus: string,
    agnComSummaryDecision: string,
    agnComSummaryNarrative: string,
    agnComSummaryDecisionDate: string,
    agnComSummaryPaymentStatus: string,
    agnComSummaryPaymentStatusNarrative: string,
    agnComSummaryPaymentStatusDate: string,
    agnComSummaryFileUploadStatus: string,
    agnComSummaryFileUploadStatusDate: string
}

export type invoice = {
    agnComUploadsCode: string,
    agnComUploadFileName: string,
    agnComUploadFileUri: string,
    agnComUploadFileDownloadUri: string,
    agnComUploadFileSize: string,
    agnComUploadDate: string
};
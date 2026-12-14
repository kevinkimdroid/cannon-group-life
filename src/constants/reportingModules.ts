export type ReportingModule = {
    title: string;
    name: string;
    to: string;
    summary: string;
};

export const reportingModules: ReportingModule[] = [
    {
        title: 'Underwriting Reports',
        name: 'UnderwritingReports',
        to: '/reporting/underwriting',
        summary: 'Reports for quotations, policies and underwriting.'
    },
    {
        title: 'Claims Reports',
        name: 'ClaimsReports',
        to: '/reporting/claims',
        summary: 'Reports for claims.'
    },
    {
        title: 'Accounts Reports',
        name: 'AccountsReports',
        to: '/reporting/accounts',
        summary: 'Reports for accounts and receipts.'
    },
    {
        title: 'Reinsurance Reports',
        name: 'ReinsuranceReports',
        to: '/reporting/reinsurance',
        summary: 'Reports for reinsurance.'
    },
    {
        title: 'Actuarial Reports',
        name: 'ActuarialReports',
        to: '/reporting/actuarial',
        summary: 'Reports for actuarial valuation.'
    }
];

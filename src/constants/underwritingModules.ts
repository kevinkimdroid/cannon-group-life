export type UnderwritingModule = {
    title: string;
    name: string;
    to: string;
    summary: string;
    usesExistingPage?: boolean;
};

export const underwritingModules: UnderwritingModule[] = [
    {
        title: 'Convert Quotation To Policy',
        name: 'ConvertQuotationToPolicy',
        to: '/underwriting/convert-quotation',
        summary: 'Convert an accepted quotation into an in-force policy.'
    },
    {
        title: 'Convert Umbrella Quotation To Policy',
        name: 'ConvertUmbrellaQuotationToPolicy',
        to: '/underwriting/convert-umbrella-quotation',
        summary: 'Convert an umbrella quotation into a group policy.'
    },
    {
        title: 'Policy Transactions',
        name: 'PolicyTransactions',
        to: '/underwriting/policy-transactions',
        summary: 'Review and post transactions against a policy.'
    },
    {
        title: 'Payments Administration',
        name: 'paymentsAdministration',
        to: '/paymentsAdministration',
        summary: 'Record receipts and payments against policies.',
        usesExistingPage: true
    },
    {
        title: 'Policy Medicals',
        name: 'PolicyMedicals',
        to: '/underwriting/policy-medicals',
        summary: 'Track medical requirements raised on a policy.'
    },
    {
        title: 'Medical Payments',
        name: 'MedicalPayments',
        to: '/underwriting/medical-payments',
        summary: 'Record and follow payments for medical requirements.'
    },
    {
        title: 'Renewals Processing',
        name: 'RenewalsProcessing',
        to: '/underwriting/renewals-processing',
        summary: 'Process policies that are due for renewal.'
    },
    {
        title: 'Renewal Working Area',
        name: 'RenewalWorkingArea',
        to: '/underwriting/renewal-working-area',
        summary: 'Work through renewal cases that need action.'
    },
    {
        title: 'Pension Administration',
        name: 'PensionAdministration',
        to: '/underwriting/pension-administration',
        summary: 'Administer pension schemes, members and contributions.'
    },
    {
        title: 'Enmass Valuation',
        name: 'EnmassValuation',
        to: '/underwriting/enmass-valuation',
        summary: 'Run a valuation across a group of members.'
    },
    {
        title: 'Enmass Messaging',
        name: 'EnmassMessaging',
        to: '/underwriting/enmass-messaging',
        summary: 'Send a message to a selected group of members.'
    },
    {
        title: 'Enmass Withdrawals',
        name: 'EnmassWithdrawals',
        to: '/underwriting/enmass-withdrawals',
        summary: 'Process withdrawals for a selected group of members.'
    },
    {
        title: 'Member Balance Enquiry',
        name: 'MemberBalanceEnquiry',
        to: '/underwriting/member-balance-enquiry',
        summary: 'Look up a member balance and contribution position.'
    },
    {
        title: 'Premium Reconciliation',
        name: 'PremiumReconciliation',
        to: '/underwriting/premium-reconciliation',
        summary: 'Match premiums received to the policies they belong to.'
    }
];

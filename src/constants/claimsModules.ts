export type ClaimsModule = {
    title: string;
    name: string;
    to: string;
    summary: string;
    category: 'Claims' | 'Benefits';
};

export const claimsModules: ClaimsModule[] = [
    {
        title: 'Claims Booking',
        name: 'ClaimsBooking',
        to: '/claimsManagement',
        summary: 'Register a new claim against a policy.',
        category: 'Claims'
    },
    {
        title: 'Edit Claims',
        name: 'EditClaims',
        to: '/claims/edit',
        summary: 'Update a claim that is still in progress.',
        category: 'Claims'
    },
    {
        title: 'Claims Enquiry',
        name: 'ClaimsEnquiry',
        to: '/claims/enquiry',
        summary: 'Look up a claim by member, policy or claim number.',
        category: 'Claims'
    },
    {
        title: 'Claims Authorization',
        name: 'ClaimsAuthorization',
        to: '/claims/authorization',
        summary: 'Review and authorize claims waiting for approval.',
        category: 'Claims'
    },
    {
        title: 'Policy Surrender',
        name: 'PolicySurrender',
        to: '/claims/policy-surrender',
        summary: 'Process a surrender on an in-force policy.',
        category: 'Benefits'
    },
    {
        title: 'Scheme Withdrawals',
        name: 'SchemeWithdrawals',
        to: '/claims/scheme-withdrawals',
        summary: 'Handle withdrawals from a group scheme.',
        category: 'Benefits'
    },
    {
        title: 'Loan Administration',
        name: 'LoanAdministration',
        to: '/claims/loan-administration',
        summary: 'Manage policy loans, balances and repayments.',
        category: 'Benefits'
    }
];

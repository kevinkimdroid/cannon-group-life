export type AccountsModule = {
    title: string;
    name: string;
    to: string;
    summary: string;
};

export const accountsModules: AccountsModule[] = [
    {
        title: 'Transactions Allocation',
        name: 'TransactionsAllocation',
        to: '/accounts/transactions-allocation',
        summary: 'Allocate receipts and payments to the policies they belong to.'
    },
    {
        title: 'Emass Transactions Allocation',
        name: 'EmassTransactionsAllocation',
        to: '/accounts/emass-transactions-allocation',
        summary: 'Allocate a batch of transactions across policies.'
    },
    {
        title: 'Opening Balances',
        name: 'OpeningBalances',
        to: '/accounts/opening-balances',
        summary: 'Set the opening balances for accounts.'
    },
    {
        title: 'Commission Payments',
        name: 'CommissionPayments',
        to: '/accounts/commission-payments',
        summary: 'Pay commission that has been authorized.'
    },
    {
        title: 'Load Clients',
        name: 'LoadClients',
        to: '/accounts/load-clients',
        summary: 'Load clients into accounts.'
    },
    {
        title: 'Load Enmass Policies',
        name: 'LoadEnmassPolicies',
        to: '/accounts/load-enmass-policies',
        summary: 'Load a batch of policies into accounts.'
    },
    {
        title: 'Load Policies',
        name: 'LoadPolicies',
        to: '/accounts/load-policies',
        summary: 'Load policies into accounts.'
    },
    {
        title: 'Cheque Tracking',
        name: 'ChequeTracking',
        to: '/accounts/cheque-tracking',
        summary: 'Track cheques received and issued.'
    },
    {
        title: 'Profit Share',
        name: 'ProfitShare',
        to: '/accounts/profit-share',
        summary: 'Work out and post profit share.'
    },
    {
        title: 'UPR Processing',
        name: 'UprProcessing',
        to: '/accounts/upr-processing',
        summary: 'Process unearned premium reserve.'
    },
    {
        title: 'Reinsurance Portfolio',
        name: 'ReinsurancePortfolio',
        to: '/accounts/reinsurance-portfolio',
        summary: 'Review the reinsurance portfolio.'
    },
    {
        title: 'Policy Taxes',
        name: 'PolicyTaxes',
        to: '/accounts/policy-taxes',
        summary: 'Review taxes raised on policies.'
    },
    {
        title: 'Annual Reinsurance',
        name: 'AnnualReinsurance',
        to: '/accounts/annual-reinsurance',
        summary: 'Run the annual reinsurance accounts.'
    }
];

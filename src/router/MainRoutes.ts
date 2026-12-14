import { underwritingModules } from '@/constants/underwritingModules';
import { groupLifeRoutes } from './GroupLifeRoutes';
import { moduleRoutes, hasModule } from '@/modules';

const underwritingPages = import.meta.glob('../views/underwriting/*.vue');

const fallbackUnderwritingPage = () => import('../views/underwriting/Module.vue');

function underwritingPage(name: string) {
    const match = Object.entries(underwritingPages).find(([file]) => file.endsWith(`/${name}.vue`));
    return match?.[1] ?? fallbackUnderwritingPage;
}

const MainRoutes = {
    path: '/main',
    meta: {
        requiresAuth: true
    },
    redirect: '/main',
    component: () => import('@/layouts/full/FullLayout.vue'),
    children: [
        ...groupLifeRoutes,
        // Menu pages drawn from src/modules (claims, underwriting, accounts, reporting, set-ups).
        ...moduleRoutes,
        {
            name: 'Home',
            path: '/',
            component: () => import('@/views/home/dashboard/MyDashboard.vue'),
        },
        {
            name: 'MyDashboard',
            path: '/dashboard',
            component: () => import('@/views/home/dashboard/MyDashboard.vue'),
        },
        {
            name: 'ViewProspect',
            path: '/quotations/prospects/prospectsList/:clientCode',
            component: () => import('@/views/quotations/prospects/ViewProspects.vue'),
        },
        {
            name: 'ProspectsList',
            path: '/quotations/prospects/prospectsList',
            component: () => import('@/views/quotations/prospects/ProspectsList.vue'),
        },
        {
            name: 'PolicyAdministration',
            path: '/policyAdministration',
            component: () => import('@/views/policyAdministration/Index.vue'),
        },
        {
            name: 'CapturePolicy',
            path: '/policyAdministration/:productCode/capture',
            component: () => import('@/views/policyAdministration/policies/capture/PolicyCapture.vue'),
        },
        {
            name: 'PolicyEndorsements',
            path: '/policyAdministration/:productCode/endorsements',
            component: () => import('@/views/policyAdministration/policies/PolicyEndorsement.vue'),
        },
        {
            name: 'PolicyWorkspace',
            path: '/underwriting/policy-workspace',
            component: () => import('@/views/underwriting/PolicyWorkspace.vue'),
        },
        {
            name: 'ClaimsManagement',
            path: '/claimsManagement',
            component: () => import('@/views/claimsManagement/claims/ClaimsList.vue'),
        },
        {
            name: 'ViewClaim',
            path: '/claimsManagement/:claimCode',
            component: () => import('@/views/claimsManagement/claims/ViewClaim.vue'),
        },
        {
            name: 'ClaimTypes',
            path: '/claimsManagement',
            component: () => import('@/views/claimsManagement/Index.vue'),
        },
        {
            name: 'CalculateQuote',
            path: '/quotations/calculate',
            component: () => import('@/views/quotations/quotes/capture/Calculate.vue'),
            props: true
        },
        {
            name: 'QuoteSummary',
            path: '/quotations/quotes/capture/calculate/summary',
            component: () => import('@/views/quotations/quotes/capture/Summary.vue'),
            props: true
        },
        {
            name: 'ViewQuote',
            path: '/quotations/quotes/quotesList/:quoteCode',
            component: () => import('@/views/quotations/quotes/ViewQuote.vue'),
        },
        {
            name: 'QuotesList',
            path: '/quotations',
            component: () => import('@/views/quotations/quotes/QuotesList.vue'),
        },
        {
            name: 'BasicQuotationDetails',
            path: '/quotations/details',
            component: () => import('@/views/quotations/quotes/QuotationDetails.vue'),
        },
        {
            name: 'QuotationEnquiry',
            path: '/quotations/enquiry',
            component: () => import('@/views/quotations/enquiry/QuotationEnquiry.vue'),
        },
        {
            name: 'QuoteStatuses',
            path: '/quotations/statuses',
            component: () => import('@/views/quotations/statuses/QuoteStatuses.vue'),
        },
        {
            name: 'CaptureProposal',
            path: '/quotations/capture',
            component: () => import('@/views/policyAdministration/policies/capture/PolicyCapture.vue'),
        },
        {
            name: 'OtpForm',
            path: '/quotations/proposals/otp',
            component: () => import('@/views/policyAdministration/policies/capture/OtpForm.vue'),
        },
        {
            name: 'PaymentMethod',
            path: '/quotations/proposals/payment',
            component: () => import('@/views/policyAdministration/policies/capture/PaymentMethod.vue'),
        },
        {
            name: 'ViewProposal',
            path: '/quotations/quotes/quotesList/viewProposal',
            component: () => import('@/views/quotations/proposals/ViewProposal.vue'),
        },
        {
            name: 'ProposalsList',
            path: '/quotations/proposals/proposalsList',
            component: () => import('@/views/quotations/proposals/ProposalsList.vue'),
        },
        {
            name: 'ViewClient',
            path: '/policyAdministration/clients/clientsList/:clientCode',
            component: () => import('@/views/policyAdministration/clients/ViewClient.vue'),
        },
        {
            name: 'ClientsList',
            path: '/policyAdministration/clients/clientsList',
            component: () => import('@/views/policyAdministration/clients/ClientsList.vue'),
        },
        {
            name: 'ViewPolicy',
            path: '/policyAdministration/:productCode/policies/:policyCode/:policyMemCode',
            component: () => import('@/views/policyAdministration/policies/ViewPolicy.vue'),
        },
        {
            name: 'PoliciesList',
            path: '/policyAdministration/:productCode/policies',
            component: () => import('@/views/policyAdministration/policies/PoliciesList.vue'),
        },
        {
            name: 'ViewTransaction',
            path: '/agents/commissionStatements/:ltrTransNo',
            component: () => import('@/views/agents/ViewTransaction.vue'),
        },
        {
            name: 'paymentsAdministration',
            path: '/paymentsAdministration',
            component: () => import('@/views/paymentsAdministration/Index.vue'),
        },
        {
            name: 'SetupsIndex',
            path: '/configurations/setups',
            component: () => import('@/views/configurations/SetupsIndex.vue'),
            meta: { requiresAuth: true }
        },
        ...underwritingModules
            .filter((module) => !module.usesExistingPage && !hasModule(module.to))
            .map((module) => ({
            name: module.name,
            path: module.to,
            component: underwritingPage(module.name),
            meta: {
                requiresAuth: true,
                title: module.title,
                summary: module.summary
            }
        })),
        {
            name: 'NewBusinessClient',
            path: '/underwriting/new-business-client',
            component: () => import('@/views/underwriting/NewBusinessClient.vue'),
            meta: { requiresAuth: true }
        },
        {
            name: 'CommissionStatements',
            path: '/agents/commissionStatements',
            component: () => import('@/views/agents/CommissionTransactionsList.vue'),
        },
        {
            name: 'Commissions',
            path: '/agents/commissions',
            component: () => import('@/views/invoices/CommissionsList.vue'),
        },
        {
            name: 'CommissionTransactionss',
            path: '/agents/commissionTransactions',
            component: () => import('@/views/transactions/CommissionsList.vue'),
        },
        {
            name: 'Invoices',
            path: '/agents/commissions/:ltrTransNo',
            component: () => import('@/views/invoices/InvoicesList.vue'),
        },
        {
            name: 'WorkQueue',
            path: '/work-queue',
            component: () => import('@/views/tickets/PendingTickets.vue'),
        },
        {
            name: 'TicketManagement',
            path: '/ticketing/management',
            component: () => import('@/views/tickets/TicketManagement.vue'),
        },
        {
            name: 'ServiceRequest',
            path: '/agents/serviceRequest',
            component: () => import('@/views/agents/ServiceRequest.vue'),
        },
        {
            name: 'ViewOrganization',
            path: '/configurations/organizations/:orgCode',
            component: () => import('@/views/configurations/organizations/ViewOrganization.vue'),
        },
        {
            name: 'OrganizationsList',
            path: '/configurations/organizations',
            component: () => import('@/views/configurations/organizations/OrganizationsList.vue'),
        },
        {
            name: 'AccessGroups',
            path: '/configurations/accessGroups',
            component: () => import('@/views/configurations/accessGroups/AccessGroups.vue'),
        },
        {
            name: 'Branches',
            path: '/configurations/branches',
            component: () => import('@/views/configurations/branches/Branches.vue'),
        },
        {
            name: 'ProductsList',
            path: '/configurations/products',
            component: () => import('@/views/configurations/products/ProductsList.vue'),
        },
        {
            name: 'ViewAgent',
            path: '/agentAdministration/agents/agentsList/view',
            component: () => import('@/views/agentAdministration/agents/ViewAgent.vue'),
        },
        {
            name: 'ReferralsList',
            path: '/userAdministration/referrals/referralsList',
            component: () => import('@/views/policyAdministration/clients/ReferralsList.vue'),
        },
        {
            name: 'AgentsList',
            path: '/agentAdministration/agents/agentsList',
            component: () => import('@/views/agentAdministration/agents/AgentsList.vue'),
        },
        {
            name: 'UserProfile',
            path: '/profile',
            component: () => import('@/views/userProfile/Profile.vue')
        },
        {
            name: 'SystemModules',
            path: '/configurations/systemModules',
            component: () => import('@/views/userAdministration/modules/ModulesList.vue')
        },
        {
            name: 'SystemRoles',
            path: '/configurations/systemRoles',
            component: () => import('@/views/userAdministration/roles/RolesList.vue')
        },
        {
            name: 'SystemUsers',
            path: '/configurations/systemUsers',
            component: () => import('@/views/userAdministration/users/UsersList.vue')
        },
        {
            name: 'SystemClients',
            path: '/configurations/users/clients',
            component: () => import('@/views/userAdministration/users/ClientsList.vue')
        },
        {
            name: 'Notes',
            path: '/notes',
            component: () => import('@/views/notes/Notes.vue')
        },
        {
            name: 'Tasks',
            path: '/tasks',
            component: () => import('@/views/tasks/Task.vue')
        },
        {
            name: 'Calendar',
            path: '/calendar',
            component: () => import('@/views/calendar/Calendar.vue')
        },  
        {
            name: 'Notifications',
            path: '/notifications',
            component: () => import('@/views/notifications/Notification.vue')
        },
        { name: 'OperationalReports', path: '/reporting', redirect: '/reporting/underwriting' }
    ]
};

export default MainRoutes;

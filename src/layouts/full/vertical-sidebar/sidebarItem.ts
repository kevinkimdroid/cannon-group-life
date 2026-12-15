import {
    HomeIcon,
    FilesIcon,
    FileDotsIcon,
    FileAlertIcon,
    UsersGroupIcon,
    FilePencilIcon,
    UserPinIcon,
    UsersIcon,
    CreditCardIcon,
    SettingsIcon,
    DatabaseIcon,
    RefreshIcon,
    ReceiptIcon,
    HeartIcon,
    CashIcon,
    MailIcon,
    SearchIcon,
    ReportMoneyIcon,
    ShieldCheckIcon,
    InboxIcon,
    PackageIcon,
    BuildingIcon,
    StethoscopeIcon,
    AlertTriangleIcon,
    ShareIcon,
    RouteIcon,
    UserSearchIcon,
    LayoutDashboardIcon,
    CoinIcon,
    ListCheckIcon
} from 'vue-tabler-icons';
import { glCounts } from '@/services/grouplife/counts';
import { underwritingModules } from '@/constants/underwritingModules';
import { claimsModules } from '@/constants/claimsModules';
import { accountsModules } from '@/constants/accountsModules';
import { reportingModules } from '@/constants/reportingModules';

export interface menu {
    header?: string;
    title?: string;
    icon?: any;
    to?: string;
    chip?: string;
    chipBgColor?: string;
    chipColor?: string;
    chipVariant?: string;
    chipIcon?: string;
    children?: menu[];
    disabled?: boolean;
    type?: string;
    subCaption?: string;
    sysAreaName?: string;
    sysAreaModule?: string;
    /** A live number shown as an amber badge, e.g. requests waiting. */
    count?: () => number | null;
}

type RoleModuleInput = {
    sysAreaName?: string;
    sysAreaModule?: string;
    systemAreaName?: string;
    systemAreaModule?: string;
    areaName?: string;
    moduleName?: string;
    [key: string]: unknown;
};

const underwritingIcons = [
    FilePencilIcon,
    FilesIcon,
    ReceiptIcon,
    CreditCardIcon,
    HeartIcon,
    CashIcon,
    RefreshIcon,
    FileDotsIcon,
    UsersGroupIcon,
    ReportMoneyIcon,
    MailIcon,
    CreditCardIcon,
    SearchIcon,
    DatabaseIcon
];

const claimsIcons = [FileAlertIcon, FilePencilIcon, SearchIcon, ShieldCheckIcon, ReceiptIcon, UsersGroupIcon, CashIcon];

function claimsMenuItems(): menu[] {
    const items: menu[] = [];
    let lastCategory = '';

    claimsModules.forEach((module, index) => {
        if (module.category !== lastCategory) {
            items.push({ header: module.category });
            lastCategory = module.category;
        }
        items.push({
            title: module.title,
            icon: claimsIcons[index] || FileAlertIcon,
            to: module.to,
            sysAreaModule: '',
            sysAreaName: ''
        });
    });

    return items;
}

function underwritingMenuItems(): menu[] {
    const items = underwritingModules.map((module, index) => ({
        title: module.title,
        icon: underwritingIcons[index] || FileDotsIcon,
        to: module.to,
        sysAreaModule: '',
        sysAreaName: ''
    }));

    return items;
}

export const sidebarItem: menu[] = [
    // Group Life Administration, grouped as in the design: my work, the business, set-up.
    { header: 'My work' },
    { title: 'Home and approvals', icon: HomeIcon, to: '/grouplife', count: () => glCounts.approvals },
    { title: 'Claims queue', icon: FileAlertIcon, to: '/grouplife/claims', count: () => glCounts.claims },
    { header: 'Business' },
    { title: 'Products', icon: PackageIcon, to: '/grouplife/products' },
    { title: 'Schemes and members', icon: FilesIcon, to: '/grouplife/schemes' },
    { title: 'Policyholders', icon: BuildingIcon, to: '/grouplife/policyholders' },
    { title: 'Find a person', icon: UserSearchIcon, to: '/grouplife/person-lookup' },
    { title: 'Medical underwriting', icon: StethoscopeIcon, to: '/grouplife/underwriting/overdue' },
    { title: 'Billing and receipts', icon: CoinIcon, to: '/grouplife/billing' },
    { title: 'Arrears', icon: AlertTriangleIcon, to: '/grouplife/arrears', count: () => glCounts.arrears },
    { title: 'Coinsurance', icon: ShareIcon, to: '/grouplife/coinsurers' },
    { header: 'Set-up' },
    {
        title: 'Registers',
        icon: ListCheckIcon,
        sysAreaModule: '',
        sysAreaName: '',
        children: [
            { title: 'Dependant types', icon: UsersGroupIcon, to: '/grouplife/dependant-types' },
            { title: 'Medical requirements and providers', icon: StethoscopeIcon, to: '/grouplife/underwriting/setup' },
            { title: 'Claim documents and limits', icon: ShieldCheckIcon, to: '/grouplife/claims/setup' }
        ]
    },
    { header: 'Other modules' },
    {
        title: 'Dashboard',
        icon: LayoutDashboardIcon,
        to: '/dashboard',
        sysAreaModule: '',
        sysAreaName: ''
    },
    {
        title: 'Quotations',
        icon: FileDotsIcon,
        sysAreaModule: '',
        sysAreaName: '',
        children: [
            {
                title: 'Quotation Processing',
                icon: FilePencilIcon,
                to: '/quotations'
            },
            {
                title: 'Quotation Enquiry',
                icon: SearchIcon,
                to: '/quotations/enquiry'
            },
            {
                title: 'Manage Quote Statuses',
                icon: SettingsIcon,
                to: '/quotations/statuses'
            }
        ]
    },
    {
        title: 'Underwriting',
        icon: FilesIcon,
        sysAreaModule: '',
        sysAreaName: '',
        children: underwritingMenuItems()
    },
    {
        title: 'Claims',
        icon: FileAlertIcon,
        sysAreaModule: '',
        sysAreaName: '',
        children: claimsMenuItems()
    },
    {
        title: 'Accounts',
        icon: ReportMoneyIcon,
        sysAreaModule: '',
        sysAreaName: '',
        children: accountsModules.map((module) => ({
            title: module.title,
            icon: ReportMoneyIcon,
            to: module.to,
            sysAreaModule: '',
            sysAreaName: ''
        }))
    },
    {
        title: 'Ticketing',
        icon: MailIcon,
        sysAreaModule: '',
        sysAreaName: '',
        children: [
            { title: 'Pending Tickets', icon: FilePencilIcon, to: '/work-queue' },
            { title: 'Ticket Management', icon: FilePencilIcon, to: '/ticketing/management' }
        ]
    },
    {
        title: 'Setups',
        icon: SettingsIcon,
        to: '/configurations/setups',
        sysAreaModule: '',
        sysAreaName: ''
    },
    {
        title: 'Reporting',
        icon: FilesIcon,
        sysAreaModule: '',
        sysAreaName: '',
        children: reportingModules.map((module) => ({
            title: module.title,
            icon: ReportMoneyIcon,
            to: module.to,
            sysAreaModule: '',
            sysAreaName: ''
        }))
    }
];

export function getFilteredMenu(userModules?: RoleModuleInput[]): menu[] {
    const modules = Array.isArray(userModules) ? userModules : [];
    if (!modules.length) {
        return sidebarItem;
    }

    const normalizedModules = modules
        .map(normalizeRoleModule)
        .filter((m): m is { sysAreaName: string; sysAreaModule: string } => !!m);

    if (!normalizedModules.length) {
        return sidebarItem;
    }

    const allowedAreas = normalizedModules.map((m) => m.sysAreaName);
    const allowedModules = normalizedModules.map((m) => m.sysAreaModule);

    return sidebarItem.filter(item => {
        const itemArea = normalizeValue(item.sysAreaName);
        const itemModule = normalizeValue(item.sysAreaModule);

        if (item.header && itemModule) {
            return allowedModules.includes(itemModule);
        }

        if (itemArea) {
            return allowedAreas.includes(itemArea);
        }

        // Keep non-module items like dashboard
        return !item.sysAreaName && !item.sysAreaModule;
    });
}

function normalizeRoleModule(module: RoleModuleInput): { sysAreaName: string; sysAreaModule: string } | null {
    const rawAreaName = pickString(module, ['sysAreaName', 'systemAreaName', 'areaName']);
    const rawModuleName = pickString(module, ['sysAreaModule', 'systemAreaModule', 'moduleName']);

    const sysAreaName = normalizeValue(rawAreaName);
    const sysAreaModule = normalizeValue(rawModuleName);

    if (!sysAreaName || !sysAreaModule) {
        return null;
    }

    return { sysAreaName, sysAreaModule };
}

function pickString(source: Record<string, unknown>, keys: string[]): string | undefined {
    for (const key of keys) {
        const value = source[key];
        if (typeof value === 'string' && value.trim()) {
            return value;
        }
    }

    return undefined;
}

function normalizeValue(value?: string): string {
    return (value || '').trim().toUpperCase();
}
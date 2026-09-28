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
    ShieldCheckIcon
} from 'vue-tabler-icons';
import { underwritingModules } from '@/constants/underwritingModules';
import { claimsModules } from '@/constants/claimsModules';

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
    { header: 'Workspace' },
    {
        title: 'Dashboard',
        icon: HomeIcon,
        to: '/dashboard',
        sysAreaModule: '',
        sysAreaName: ''
    },
    {
        title: 'Ticketing',
        icon: MailIcon,
        sysAreaModule: '',
        sysAreaName: '',
        children: [
            { title: 'Service Requests', icon: FilePencilIcon, to: '/agents/serviceRequest' }
        ]
    },
    { header: 'Business' },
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
        children: [
            { title: 'Payments Administration', icon: CreditCardIcon, to: '/paymentsAdministration' },
            { title: 'Commissions', icon: CashIcon, to: '/agents/commissions' },
            { title: 'Commission Statements', icon: ReceiptIcon, to: '/agents/commissionStatements' }
        ]
    },
    { header: 'Admin' },
    {
        title: 'Setups',
        icon: SettingsIcon,
        sysAreaModule: '',
        sysAreaName: '',
        children: [
            { title: 'Organizations', icon: UsersGroupIcon, to: '/configurations/organizations' },
            { title: 'Products', icon: DatabaseIcon, to: '/configurations/products' },
            { title: 'System Users', icon: UsersIcon, to: '/configurations/systemUsers' },
            { title: 'System Roles', icon: UserPinIcon, to: '/configurations/systemRoles' },
            { title: 'System Modules', icon: DatabaseIcon, to: '/configurations/systemModules' }
        ]
    },
    {
        title: 'Reporting',
        icon: FilesIcon,
        sysAreaModule: '',
        sysAreaName: '',
        children: [
            { title: 'Commission Statements', icon: ReceiptIcon, to: '/agents/commissionStatements' },
            { title: 'Operational Reports', icon: ReportMoneyIcon, to: '/reporting' }
        ]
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
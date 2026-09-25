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
    DatabaseIcon
} from 'vue-tabler-icons';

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

export const sidebarItem: menu[] = [
    {
        header: 'Main'
    },
    {
        title: 'Dashboard',
        icon: HomeIcon,
        to: '/dashboard',
        sysAreaModule: '',
        sysAreaName: ''

    },
    {
        header: 'Underwriting'
    },
    {
        title: 'Quotations',
        icon: FileDotsIcon,
        to: '/quotations',
        sysAreaModule: '',
        sysAreaName: ''
    },
    {
        title: 'Policies',
        icon: FilesIcon,
        to: '/policyAdministration',
        sysAreaModule: '',
        sysAreaName: ''
    },
    {
        title: 'Payments Administration',
        icon: CreditCardIcon,
        to: '/paymentsAdministration',
        sysAreaModule: '',
        sysAreaName: ''
    },
    {
        header: 'Claims'
    },
    {
        title: 'Claims Management',
        icon: FileAlertIcon,
        to: '/claimsManagement',
        sysAreaModule: '',
        sysAreaName: ''
    },
    {
        header: 'Support'
    },
    {
        title: 'Service Request',
        icon: FilePencilIcon,
        to: '/agents/serviceRequest',
        sysAreaModule: '',
        sysAreaName: ''
    },
    {
        title: 'Configurations',
        icon: SettingsIcon,
        to: '/userAdministration/referrals/referralsList',
        sysAreaModule: 'CONFIGURATIONS',
        sysAreaName: 'USER ADMINISTRATION',
        children: [
            {
                title: 'Organizations',
                icon: UsersGroupIcon,
                to: '/configurations/organizations'
            },
            {
                title: 'Products',
                icon: DatabaseIcon,
                to: '/configurations/products'
            },
            {
                title: 'System Users',
                icon: UsersIcon,
                to: '/configurations/systemUsers'
            },
            {
                title: 'System Roles',
                icon: UserPinIcon,
                to: '/configurations/systemRoles'
            },
            {
                title: 'System Modules',
                icon: DatabaseIcon,
                to: '/configurations/systemModules'
            }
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
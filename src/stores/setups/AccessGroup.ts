import { defineStore } from 'pinia';
import type { accessGroup } from '@/types/setups/AccessGroup';

const STORAGE_KEY = 'cannon-access-groups';

const seed: accessGroup[] = [
    { shtDesc: 'DEF', desc: 'DEFAULT GROUP', type: 'D' },
    { shtDesc: 'CONF', desc: 'CONFIDENTIAL', type: 'R' },
    { shtDesc: 'GCR', desc: 'GROUP CREDIT', type: 'R' }
];

function readGroups(): accessGroup[] {
    try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
        if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch {
        /* use the setup seed */
    }
    return seed.map((group) => ({ ...group }));
}

export const useAccessGroupStore = defineStore({
    id: 'access-groups',
    state: () => ({
        groups: readGroups()
    }),
    actions: {
        persist() {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.groups));
        },
        saveGroup(group: accessGroup) {
            const shtDesc = group.shtDesc.trim().toUpperCase();
            const next = { shtDesc, desc: group.desc.trim().toUpperCase(), type: group.type.trim().toUpperCase() };
            const index = this.groups.findIndex((item) => item.shtDesc === shtDesc);
            if (index >= 0) this.groups.splice(index, 1, next);
            else this.groups.push(next);
            this.persist();
        }
    }
});

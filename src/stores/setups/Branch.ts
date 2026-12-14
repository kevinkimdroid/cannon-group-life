import { defineStore } from 'pinia';
import type { branch } from '@/types/setups/Branch';

const STORAGE_KEY = 'cannon-branches';

const seed: branch[] = [
    { shtDesc: '1', name: 'HEAD OFFICE' },
    { shtDesc: '10', name: 'NAKURU' },
    { shtDesc: '11', name: 'THIKA' },
    { shtDesc: '12', name: 'DO NOT USE' },
    { shtDesc: '2', name: 'UPPERHILL' },
    { shtDesc: '3', name: 'MOMBASA' },
    { shtDesc: '4', name: 'KISUMU' },
    { shtDesc: '5', name: 'ELDORET' },
    { shtDesc: '6', name: 'KISII' },
    { shtDesc: '7', name: 'CBD' },
    { shtDesc: '8', name: 'NYERI' },
    { shtDesc: '9', name: 'MERU' }
];

function readBranches(): branch[] {
    try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
        if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch {
        /* use the setup seed */
    }
    return seed.map((item) => ({ ...item }));
}

export const useBranchStore = defineStore({
    id: 'branches',
    state: () => ({
        branches: readBranches()
    }),
    actions: {
        persist() {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.branches));
        },
        saveBranch(item: branch) {
            const next = { shtDesc: item.shtDesc.trim(), name: item.name.trim().toUpperCase() };
            const index = this.branches.findIndex((branch) => branch.shtDesc === next.shtDesc);
            if (index >= 0) this.branches.splice(index, 1, next);
            else this.branches.push(next);
            this.branches.sort((a, b) => a.shtDesc.localeCompare(b.shtDesc));
            this.persist();
        }
    }
});

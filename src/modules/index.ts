// Every menu module, and the routes that draw them with views/modules/ModulePage.vue.
import type { RouteRecordRaw } from 'vue-router';
import type { ModuleSpec } from './types';
import { claimsCatalog } from './catalog/claims';
import { underwritingCatalog } from './catalog/underwriting';
import { accountsCatalog } from './catalog/accounts';
import { reportingCatalog } from './catalog/reporting';
import { setupsCatalog } from './catalog/setups';

export const modules: ModuleSpec[] = [...claimsCatalog, ...underwritingCatalog, ...accountsCatalog, ...reportingCatalog, ...setupsCatalog];

const byPath: Record<string, ModuleSpec> = {};
const keys = new Set<string>();
for (const m of modules) {
    // Each key names a route and a store of records, so two modules must never share one.
    if (keys.has(m.key) || byPath[m.to]) throw new Error(`Module ${m.key} (${m.to}) is defined twice`);
    keys.add(m.key);
    byPath[m.to] = m;
}

export const moduleByPath = (path: string): ModuleSpec | undefined => byPath[path.replace(/\/$/, '')];
export const hasModule = (path: string) => !!byPath[path];

export const moduleRoutes: RouteRecordRaw[] = modules.map((m) => ({
    name: `Module-${m.key}`,
    path: m.to,
    component: () => import('@/views/modules/ModulePage.vue'),
    meta: { requiresAuth: true, title: m.title }
}));

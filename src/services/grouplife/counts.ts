// Numbers shown as badges in the side menu. Page changes refresh them at most once a minute;
// pass force after a change that moves the numbers (a decision, a reload of the inbox).
import { reactive } from 'vue';
import { gl } from './api';
import { glSignedIn } from './oidc';

export const glCounts = reactive<{ approvals: number | null; claims: number | null; arrears: number | null }>({
    approvals: null,
    claims: null,
    arrears: null
});

const OPEN_CLAIM = /^(REGISTERED|REQUIREMENTS|ASSESSING|ASSESSED|PENDING_APPROVAL|ESCALATED)$/;
const MIN_GAP_MS = 60_000;
let running = false;
let lastRun = 0;

export async function refreshGlCounts(force = false) {
    if (running || !glSignedIn.value) return;
    if (!force && Date.now() - lastRun < MIN_GAP_MS) return;
    running = true;
    lastRun = Date.now();
    try {
        const [a, c, r] = await Promise.allSettled([
            gl.get('/approvals', { scope: 'TO_DECIDE', page: 0, size: 1 }),
            gl.get('/claims', { page: 0, size: 500 }),
            gl.get('/arrears', { page: 0, size: 1 })
        ]);
        glCounts.approvals = a.status === 'fulfilled' ? (a.value?.totalElements ?? null) : null;
        if (c.status === 'fulfilled') {
            const rows = Array.isArray(c.value) ? c.value : c.value?.content || [];
            glCounts.claims = rows.filter((x: any) => OPEN_CLAIM.test(x.status)).length;
        } else glCounts.claims = null;
        glCounts.arrears = r.status === 'fulfilled' ? (r.value?.totalElements ?? null) : null;
    } finally {
        running = false;
    }
}

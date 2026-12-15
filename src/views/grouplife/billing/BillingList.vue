<script setup lang="ts">
// Billing and receipts across schemes: what each active scheme has been billed, has paid and owes now.
import { computed, onMounted, ref } from 'vue';
import { gl } from '@/services/grouplife/api';
import { fmtMoney } from '@/services/grouplife/process';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlStatus from '@/components/grouplife/GlStatus.vue';

const rows = ref<any[]>([]);
const loading = ref(false);
const error = ref('');
const query = ref('');

const shown = computed(() => {
    const q = query.value.trim().toLowerCase();
    return q ? rows.value.filter((r) => `${r.schemeNumber} ${r.name} ${r.policyholderName || ''}`.toLowerCase().includes(q)) : rows.value;
});
const totals = computed(() => ({
    billed: rows.value.reduce((s, r) => s + (r.account?.billed || 0), 0),
    received: rows.value.reduce((s, r) => s + (r.account?.received || 0), 0),
    owed: rows.value.reduce((s, r) => s + (r.account?.outstanding || 0), 0),
    overdue: rows.value.filter((r) => r.account?.inArrears).length
}));
const currency = computed(() => rows.value[0]?.currency || '');

onMounted(async () => {
    loading.value = true;
    try {
        const page = await gl.get('/schemes', { page: 0, size: 200 });
        const schemes = (Array.isArray(page) ? page : page?.content || []).filter((s: any) => ['ACTIVE', 'LAPSED'].includes(s.status));
        const accounts = await Promise.allSettled(schemes.map((s: any) => gl.get(`/schemes/${s.id}/billing-account`)));
        rows.value = schemes.map((s: any, i: number) => ({ ...s, account: accounts[i].status === 'fulfilled' ? (accounts[i] as PromiseFulfilledResult<any>).value : null }));
    } catch (e: any) {
        error.value = e?.friendly || String(e);
    } finally {
        loading.value = false;
    }
});
</script>

<template>
    <GlPage
        title="Billing and receipts"
        subtitle="Bills are made automatically before each period. Money received is applied to the oldest bill first. Open a scheme to record a receipt, a credit or a charge."
        :crumbs="[{ title: 'Billing' }]"
        :loading="loading"
        :error="error"
    >
        <div class="gl-stats">
            <div class="gl-stat"><span>Billed to date</span><b>{{ fmtMoney(totals.billed) }}</b><small>{{ currency }} · active schemes</small></div>
            <div class="gl-stat"><span>Received</span><b>{{ fmtMoney(totals.received) }}</b><small>Receipts not reversed</small></div>
            <div class="gl-stat"><span>Owed now</span><b :style="{ color: totals.owed ? '#8A5300' : undefined }">{{ fmtMoney(totals.owed) }}</b><small>Issued and not yet paid</small></div>
            <router-link class="gl-stat" to="/grouplife/arrears"><span>Schemes overdue</span><b>{{ totals.overdue }}</b><small :class="{ late: totals.overdue }">Past due date and grace</small></router-link>
        </div>
        <GlSheet>
            <v-text-field v-model="query" label="Scheme number, name or policyholder" density="compact" variant="outlined" hide-details prepend-inner-icon="mdi-magnify" style="max-width: 420px" />
            <v-table density="comfortable">
                <thead>
                    <tr>
                        <th>Scheme</th>
                        <th>Status</th>
                        <th class="text-end">Billed</th>
                        <th class="text-end">Received</th>
                        <th class="text-end">Owed</th>
                        <th class="text-end">Credit</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="r in shown" :key="r.id">
                        <td>
                            <router-link :to="`/grouplife/schemes/${r.id}?tab=billing`"><b>{{ r.schemeNumber }}</b> {{ r.name }}</router-link>
                            <div class="gl-notice">{{ r.policyholderName }}</div>
                        </td>
                        <td>
                            <GlStatus v-if="!r.account?.inArrears" :status="r.status" />
                            <span v-else class="gl-pill warn">Overdue</span>
                        </td>
                        <td class="gl-num">{{ fmtMoney(r.account?.billed) }}</td>
                        <td class="gl-num">{{ fmtMoney(r.account?.received) }}</td>
                        <td class="gl-num">{{ fmtMoney(r.account?.outstanding) }}</td>
                        <td class="gl-num">{{ fmtMoney(r.account?.credit) }}</td>
                        <td class="text-end"><v-btn size="small" variant="outlined" :to="`/grouplife/schemes/${r.id}?tab=billing`">Open billing</v-btn></td>
                    </tr>
                    <tr v-if="!loading && !shown.length">
                        <td colspan="7" class="text-center gl-notice py-6">No active schemes yet.</td>
                    </tr>
                </tbody>
            </v-table>
        </GlSheet>
    </GlPage>
</template>

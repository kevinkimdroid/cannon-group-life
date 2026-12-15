<script setup lang="ts">
// Scheme workspace: header and status flow, with a tab for each step of the process
// that hangs off the scheme.
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { gl, ApiProblem } from '@/services/grouplife/api';
import { fmtDate, title } from '@/services/grouplife/process';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import SetupTab from '@/components/grouplife/scheme/SchemeSetupTab.vue';
import MembersTab from '@/components/grouplife/scheme/SchemeMembersTab.vue';
import CensusTab from '@/components/grouplife/scheme/SchemeCensusTab.vue';
import MedicalTab from '@/components/grouplife/scheme/SchemeMedicalTab.vue';
import BillingTab from '@/components/grouplife/scheme/SchemeBillingTab.vue';
import CoinsuranceTab from '@/components/grouplife/scheme/SchemeCoinsuranceTab.vue';
import ClaimsTab from '@/components/grouplife/scheme/SchemeClaimsTab.vue';

const route = useRoute();
const router = useRouter();
const id = computed(() => String(route.params.id));
const scheme = ref<any>(null);
const error = ref('');
const loading = ref(true);
const tab = ref<string>((route.query.tab as string) || 'setup');
const version = ref(0);

async function load() {
    loading.value = true;
    try {
        scheme.value = await gl.get(`/schemes/${id.value}`);
        error.value = '';
        version.value++;
    } catch (e) {
        error.value = e instanceof ApiProblem ? e.friendly : String(e);
    } finally {
        loading.value = false;
    }
}
onMounted(load);
watch(tab, (t) => router.replace({ query: { ...route.query, tab: t } }));

const tabs = computed(() => {
    const s = scheme.value;
    const draft = s?.status === 'DRAFT';
    return [
        { value: 'setup', title: 'Set-up' },
        { value: 'members', title: 'Members', disabled: draft },
        { value: 'census', title: 'Census', disabled: draft },
        { value: 'medical', title: 'Underwriting', disabled: draft },
        { value: 'billing', title: 'Billing', disabled: draft },
        { value: 'coinsurance', title: 'Coinsurance' },
        { value: 'claims', title: 'Claims', disabled: draft }
    ];
});
</script>

<template>
    <GlPage
        :title="scheme ? scheme.name : 'Scheme'"
        :subtitle="scheme ? `Scheme ${scheme.schemeNumber}` : ''"
        :crumbs="[{ title: 'Schemes', to: '/grouplife/schemes' }, { title: scheme?.schemeNumber || '…' }]"
        flow="scheme"
        :status="scheme?.status"
        :loading="loading"
        :error="error"
    >
        <template #badges>
            <div v-if="scheme && ((scheme.coinsuranceRole && scheme.coinsuranceRole !== 'NONE') || scheme.memberDataHeld === false)" class="d-flex flex-wrap ga-2">
                <span v-if="scheme.coinsuranceRole && scheme.coinsuranceRole !== 'NONE'" class="gl-pill info">Coinsured · {{ title(scheme.coinsuranceRole) }}</span>
                <span v-if="scheme.memberDataHeld === false" class="gl-pill mute">Leader keeps member data</span>
            </div>
        </template>
        <template v-if="scheme">
            <v-alert v-if="scheme.status === 'PENDING_ACTIVATION'" type="info" variant="tonal" density="compact" class="mb-3">
                Waiting for a second policy administrator to approve activation. Set-up is locked until it is decided.
                <router-link to="/grouplife/approvals">Approvals inbox →</router-link>
            </v-alert>
            <GlSheet>
                <dl class="gl-facts">
                    <div><dt>Policyholder</dt><dd><router-link :to="`/grouplife/policyholders/${scheme.policyholderId}`">{{ scheme.policyholderName || 'Open' }}</router-link></dd></div>
                    <div><dt>Product</dt><dd><router-link :to="`/grouplife/products/${scheme.productId}`">{{ scheme.productName || 'Open' }}</router-link></dd></div>
                    <div><dt>Commencement</dt><dd>{{ fmtDate(scheme.commencementDate) }}</dd></div>
                    <div><dt>Anniversary</dt><dd>{{ fmtDate(scheme.anniversaryDate) || '—' }}</dd></div>
                    <div><dt>Currency</dt><dd>{{ scheme.currency }}</dd></div>
                    <div><dt>Billing</dt><dd>{{ title(scheme.billingFrequency) }}</dd></div>
                    <div><dt>Medical lapse</dt><dd>{{ scheme.medicalLapseDays }} days</dd></div>
                    <div><dt>Grace period</dt><dd>{{ scheme.graceDays }} days</dd></div>
                </dl>
            </GlSheet>
            <v-tabs v-model="tab" color="primary" class="mb-3" show-arrows>
                <v-tab v-for="t in tabs" :key="t.value" :value="t.value" :disabled="t.disabled">{{ t.title }}</v-tab>
            </v-tabs>
            <div :key="version">
                <SetupTab v-if="tab === 'setup'" :scheme="scheme" @changed="load" />
                <MembersTab v-else-if="tab === 'members'" :scheme="scheme" />
                <CensusTab v-else-if="tab === 'census'" :scheme="scheme" />
                <MedicalTab v-else-if="tab === 'medical'" :scheme="scheme" />
                <BillingTab v-else-if="tab === 'billing'" :scheme="scheme" />
                <CoinsuranceTab v-else-if="tab === 'coinsurance'" :scheme="scheme" @changed="load" />
                <ClaimsTab v-else-if="tab === 'claims'" :scheme="scheme" />
            </div>
        </template>
    </GlPage>
</template>

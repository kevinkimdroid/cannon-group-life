<script setup lang="ts">
// Person lookup across schemes. A POST, so the ID number stays out of addresses and logs.
import { ref } from 'vue';
import { gl, ApiProblem } from '@/services/grouplife/api';
import { fmtDate, opts, title } from '@/services/grouplife/process';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlStatus from '@/components/grouplife/GlStatus.vue';

const idType = ref<string | null>('NATIONAL_ID');
const idNumber = ref('');
const result = ref<any>(null);
const error = ref('');
const busy = ref(false);
const searched = ref(false);

async function search() {
    if (!idType.value || !idNumber.value.trim()) return;
    busy.value = true;
    error.value = '';
    result.value = null;
    try {
        result.value = await gl.post('/persons/lookups', { idType: idType.value, idNumber: idNumber.value.trim() });
    } catch (e) {
        if (e instanceof ApiProblem && e.code === 'not-found') result.value = null;
        else error.value = e instanceof ApiProblem ? e.friendly : String(e);
    } finally {
        busy.value = false;
        searched.value = true;
        idNumber.value = '';
    }
}
</script>

<template>
    <GlPage title="Person lookup" subtitle="Find a person and every membership they hold across schemes." :crumbs="[{ title: 'Person lookup' }]" :error="error">
        <GlSheet>
            <v-alert type="info" variant="tonal" density="compact" class="mb-3">Every lookup is recorded in the audit trail.</v-alert>
            <v-form class="d-flex ga-2 flex-wrap align-start" @submit.prevent="search">
                <v-select v-model="idType" :items="opts('NATIONAL_ID', 'PASSPORT', 'ALIEN_ID', 'BIRTH_CERTIFICATE')" label="ID type" density="compact" variant="outlined" style="max-width: 220px" />
                <v-text-field v-model="idNumber" label="ID number" autocomplete="off" density="compact" variant="outlined" style="max-width: 260px" />
                <v-btn type="submit" color="primary" :loading="busy" prepend-icon="mdi-account-search-outline">Look up</v-btn>
            </v-form>
        </GlSheet>
        <GlSheet v-if="result" :title="result.person ? [result.person.otherNames, result.person.surname].filter(Boolean).join(' ') : 'Person'">
            <dl v-if="result.person" class="gl-facts mb-3">
                <div><dt>ID</dt><dd>{{ result.person.idNumberMasked }}</dd></div>
                <div><dt>Date of birth</dt><dd>{{ fmtDate(result.person.dateOfBirth) }}</dd></div>
                <div><dt>Gender</dt><dd>{{ title(result.person.gender) }}</dd></div>
            </dl>
            <v-table density="compact">
                <thead><tr><th>Scheme</th><th>Member number</th><th>Loan number</th><th>Status</th><th>Joined</th><th>Exited</th></tr></thead>
                <tbody>
                    <tr v-for="mm in result.memberships || []" :key="mm.memberId">
                        <td><router-link :to="`/grouplife/schemes/${mm.schemeId}`">{{ mm.schemeNumber || mm.schemeName }}</router-link></td>
                        <td><router-link :to="`/grouplife/members/${mm.memberId}`">{{ mm.memberNumber }}</router-link></td>
                        <td>{{ mm.loanNumber }}</td>
                        <td><GlStatus :status="mm.status" small /></td>
                        <td>{{ fmtDate(mm.joinedOn) }}</td>
                        <td>{{ fmtDate(mm.exitedOn) }}</td>
                    </tr>
                    <tr v-if="!(result.memberships || []).length"><td colspan="6" class="gl-notice">No memberships.</td></tr>
                </tbody>
            </v-table>
        </GlSheet>
        <GlSheet v-else-if="searched && !error"><p class="gl-notice">No person with that ID.</p></GlSheet>
    </GlPage>
</template>

<script setup lang="ts">
// Home and approvals: what needs the user today, the approvals inbox with a decision panel,
// and the Group Life process for reference.
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { gl, ApiProblem } from '@/services/grouplife/api';
import { approvalTarget, fmtTime, processAreas, title } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import { GL_LOCAL } from '@/services/grouplife/mode';
import { glCounts, refreshGlCounts } from '@/services/grouplife/counts';
import { resetSampleData } from '@/services/grouplife/local';
import { toast } from '@/services/grouplife/toast';
import GlAction from '@/components/grouplife/GlAction.vue';
import GlPage from '@/components/grouplife/GlPage.vue';

type Scope = 'TO_DECIDE' | 'MADE_BY_ME' | 'ALL';

const route = useRoute();
const router = useRouter();
const session = useGlSession();

const scope = ref<Scope>((route.query.scope as Scope) || 'TO_DECIDE');
const lists = ref<Record<Scope, any[]>>({ TO_DECIDE: [], MADE_BY_ME: [], ALL: [] });
const loading = ref(false);
const error = ref('');
const typeFilter = ref<string | null>(null);
const pickedId = ref<string | null>(null);
const note = ref('');
const busy = ref(false);
const decided = ref<{ approve: boolean; maker: string } | null>(null);
const noteError = ref('');

const firstName = computed(() => (session.name.value || '').trim().split(/\s+/)[0] || '');
const greeting = computed(() => {
    const h = new Date().getHours();
    const part = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    return firstName.value ? `${part}, ${firstName.value}` : part;
});

const DAY = 86400000;
function ageDays(at?: string) {
    if (!at) return 0;
    return Math.floor((Date.now() - new Date(at).getTime()) / DAY);
}
function ageLabel(at?: string) {
    const d = ageDays(at);
    return d <= 0 ? 'Today' : d === 1 ? '1 day' : `${d} days`;
}

const canAudit = computed(() => session.can('AUDITOR'));
const tabs = computed(() => [
    { value: 'TO_DECIDE' as Scope, label: `For me to decide (${lists.value.TO_DECIDE.length})` },
    { value: 'MADE_BY_ME' as Scope, label: `Sent by me (${lists.value.MADE_BY_ME.length})` },
    ...(canAudit.value ? [{ value: 'ALL' as Scope, label: 'All pending (auditors)' }] : [])
]);

const types = computed(() => [...new Set(lists.value[scope.value].map((r) => r.type))].map((t) => ({ value: t, title: title(t) })));
const rows = computed(() => {
    const all = lists.value[scope.value];
    return (typeFilter.value ? all.filter((r) => r.type === typeFilter.value) : all)
        .slice()
        .sort((a, b) => String(a.submittedAt).localeCompare(String(b.submittedAt)));
});
const selected = computed(() => rows.value.find((r) => r.id === pickedId.value) || rows.value[0] || null);
const selectedIsMine = computed(() => !!selected.value && session.isMe(selected.value.maker));
const canDecide = computed(() => !!selected.value && scope.value !== 'ALL' && (GL_LOCAL || !selectedIsMine.value));

const toDecide = computed(() => lists.value.TO_DECIDE);
const oldToDecide = computed(() => toDecide.value.filter((r) => ageDays(r.submittedAt) > 3).length);
const mine = computed(() => lists.value.MADE_BY_ME);
const oldestMine = computed(() => mine.value.map((r) => r.submittedAt).sort()[0]);

async function fetchScope(s: Scope) {
    const page = await gl.get('/approvals', { scope: s, page: 0, size: 200 });
    return Array.isArray(page) ? page : page?.content || [];
}

async function load() {
    loading.value = true;
    error.value = '';
    try {
        const scopes: Scope[] = canAudit.value ? ['TO_DECIDE', 'MADE_BY_ME', 'ALL'] : ['TO_DECIDE', 'MADE_BY_ME'];
        const got = await Promise.all(scopes.map(fetchScope));
        scopes.forEach((s, i) => (lists.value[s] = got[i]));
    } catch (e) {
        error.value = e instanceof ApiProblem ? e.friendly : String(e);
    } finally {
        loading.value = false;
    }
    refreshGlCounts(true);
}

function setScope(s: Scope) {
    scope.value = s;
    typeFilter.value = null;
    pick(null);
    router.replace({ query: s === 'TO_DECIDE' ? {} : { scope: s } });
}

function pick(id: string | null) {
    pickedId.value = id;
    decided.value = null;
    note.value = '';
    noteError.value = '';
}

function openFull(item: any) {
    const to = item.link || approvalTarget(item.type, item.subjectId);
    if (to) router.push(to);
}

async function decide(approve: boolean) {
    const item = selected.value;
    if (!item) return;
    if (!approve && !note.value.trim()) {
        noteError.value = 'Write a note so the maker knows what to fix.';
        return;
    }
    busy.value = true;
    noteError.value = '';
    try {
        await gl.post(`/approvals/${item.id}/${approve ? 'approve' : 'reject'}`, approve ? { note: note.value || undefined } : { reason: note.value });
        decided.value = { approve, maker: item.maker };
        toast(approve ? 'Approved. The change has been applied.' : 'Rejected. It has gone back to the maker.', approve ? 'success' : 'info');
        pickedId.value = null;
        await load();
    } catch (e) {
        noteError.value = e instanceof ApiProblem ? e.friendly : String(e);
    } finally {
        busy.value = false;
    }
}

function reset() {
    resetSampleData();
    window.location.reload();
}

watch(
    () => route.query.scope,
    (s) => {
        if (s && s !== scope.value) scope.value = s as Scope;
    }
);
onMounted(load);
</script>

<template>
    <GlPage :title="greeting" subtitle="Here is what needs you today. Anything you change goes to a colleague to check before it takes effect." :crumbs="[{ title: 'Home' }]">
        <v-alert v-if="GL_LOCAL" type="info" variant="tonal" density="compact">
            <div class="d-flex align-center justify-space-between flex-wrap ga-2">
                <span>Built-in mode: Group Life data is kept in this browser, and you can approve your own requests so one person can try the whole process. A live server requires a second person.</span>
                <GlAction label="Reset sample data" size="small" variant="outlined" color="primary" confirm="Delete everything entered in Group Life on this browser and start again from the sample data?" :run="reset" />
            </div>
        </v-alert>

        <div class="gl-stats">
            <a href="#inbox" class="gl-stat" @click.prevent="setScope('TO_DECIDE')">
                <span>Waiting for your decision</span>
                <b>{{ loading && !toDecide.length ? '–' : toDecide.length }}</b>
                <small v-if="oldToDecide" class="late">{{ oldToDecide }} older than 3 days</small>
                <small v-else>Oldest first</small>
            </a>
            <a href="#inbox" class="gl-stat" @click.prevent="setScope('MADE_BY_ME')">
                <span>Your requests with others</span>
                <b>{{ loading && !mine.length ? '–' : mine.length }}</b>
                <small>{{ oldestMine ? `Oldest sent ${ageLabel(oldestMine) === 'Today' ? 'today' : ageLabel(oldestMine) + ' ago'}` : 'Nothing waiting' }}</small>
            </a>
            <router-link to="/grouplife/claims" class="gl-stat">
                <span>Claims in progress</span>
                <b>{{ glCounts.claims ?? '–' }}</b>
                <small>Across all schemes</small>
            </router-link>
            <router-link to="/grouplife/arrears" class="gl-stat">
                <span>Schemes behind on premium</span>
                <b>{{ glCounts.arrears ?? '–' }}</b>
                <small :class="{ late: glCounts.arrears }">{{ glCounts.arrears ? 'Past due date and grace' : 'All paid up' }}</small>
            </router-link>
        </div>

        <section id="inbox" class="gl-inbox">
            <div class="gl-inbox-list">
                <div class="gl-inbox-top">
                    <h2>Approvals</h2>
                    <v-select
                        v-model="typeFilter"
                        :items="types"
                        label="Type"
                        placeholder="All types"
                        clearable
                        density="compact"
                        variant="outlined"
                        hide-details
                        persistent-placeholder
                        style="max-width: 240px"
                    />
                </div>
                <div role="tablist" class="gl-inbox-tabs">
                    <button
                        v-for="t in tabs"
                        :key="t.value"
                        role="tab"
                        type="button"
                        :aria-selected="scope === t.value"
                        :class="{ on: scope === t.value }"
                        @click="setScope(t.value)"
                    >
                        {{ t.label }}
                    </button>
                </div>
                <p v-if="scope === 'ALL'" class="gl-inbox-audit">Every pending request in the company. Only auditors see this list; nobody can decide from it.</p>
                <v-progress-linear v-if="loading" indeterminate color="primary" />
                <v-alert v-if="error" type="error" variant="tonal" density="compact" class="ma-4">{{ error }}</v-alert>
                <table class="gl-inbox-table">
                    <thead>
                        <tr>
                            <th style="width: 24%">Request</th>
                            <th style="width: 40%">What changes</th>
                            <th style="width: 18%">Sent by</th>
                            <th style="width: 18%">Waiting</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="r in rows" :key="r.id" :class="{ sel: selected && r.id === selected.id }" @click="pick(r.id)">
                            <td>
                                <button type="button" class="req" @click.stop="pick(r.id)">
                                    <span class="t">{{ title(r.type) }}</span>
                                    <span class="c">Checker: {{ title(r.checkerRole) }}</span>
                                </button>
                            </td>
                            <td>{{ r.summary }}</td>
                            <td>
                                <span class="d-flex flex-column">
                                    <span>{{ session.isMe(r.maker) ? 'You' : r.maker }}</span>
                                    <span class="gl-notice" style="font-size: 12px">{{ fmtTime(r.submittedAt) }}</span>
                                </span>
                            </td>
                            <td><span :class="{ late: ageDays(r.submittedAt) > 3 }">{{ ageLabel(r.submittedAt) }}</span></td>
                        </tr>
                        <tr v-if="!loading && !rows.length">
                            <td colspan="4" class="empty">Nothing waiting. Good work.</td>
                        </tr>
                    </tbody>
                </table>
                <div class="gl-inbox-foot">Oldest first · {{ rows.length }} {{ rows.length === 1 ? 'request' : 'requests' }}</div>
            </div>

            <aside class="gl-inbox-side" aria-label="Request details">
                <template v-if="decided">
                    <span class="gl-pill" :class="decided.approve ? 'ok' : 'mute'" style="align-self: flex-start">{{ decided.approve ? 'Approved' : 'Rejected' }}</span>
                    <p class="ma-0" style="font-size: 14px">
                        {{
                            decided.approve
                                ? `The change has been applied. ${decided.maker} will see it as approved.`
                                : `The request was returned to ${decided.maker} with your note. Nothing changed.`
                        }}
                    </p>
                    <v-btn variant="outlined" @click="pick(null)">{{ rows.length ? 'Next request' : 'Done' }}</v-btn>
                </template>
                <template v-else-if="!selected">
                    <p class="gl-notice ma-0">Pick a request to see what it changes and decide it.</p>
                </template>
                <template v-else>
                    <div class="d-flex flex-column ga-1">
                        <span class="kicker">{{ title(selected.type) }}</span>
                        <h3>{{ selected.summary }}</h3>
                    </div>
                    <dl>
                        <dt>Sent by</dt>
                        <dd>{{ selectedIsMine ? 'You' : selected.maker }}</dd>
                        <dt>Sent</dt>
                        <dd>{{ fmtTime(selected.submittedAt) }}</dd>
                        <dt>Checker role</dt>
                        <dd>{{ title(selected.checkerRole) }}</dd>
                        <dt>Waiting</dt>
                        <dd>{{ ageLabel(selected.submittedAt) }}</dd>
                    </dl>
                    <v-btn variant="outlined" @click="openFull(selected)">Open the full details</v-btn>
                    <p class="gl-notice ma-0">Read the details before you decide. Approving applies the change at once and cannot be undone here.</p>
                    <p v-if="selectedIsMine && !GL_LOCAL" class="gl-mine">You sent this request, so a colleague must decide it.</p>
                    <template v-if="canDecide">
                        <label for="gl-note" class="lbl">Note <span>(optional when approving, required when rejecting)</span></label>
                        <textarea id="gl-note" v-model="note" rows="3" placeholder="For example: checked against the signed form" />
                        <p v-if="noteError" class="gl-err">{{ noteError }}</p>
                        <div class="d-flex flex-wrap ga-2">
                            <v-btn color="primary" variant="flat" :loading="busy" @click="decide(true)">Approve</v-btn>
                            <v-btn color="error" variant="outlined" :disabled="busy" @click="decide(false)">Reject</v-btn>
                        </div>
                    </template>
                </template>
            </aside>
        </section>

        <v-expansion-panels class="gl-guide" variant="accordion">
            <v-expansion-panel>
                <v-expansion-panel-title>How Group Life works: products, then schemes, then members, then everything that hangs off members</v-expansion-panel-title>
                <v-expansion-panel-text>
                    <ol class="gl-process">
                        <li v-for="(area, i) in processAreas" :key="area.key">
                            <span class="num">{{ i + 1 }}</span>
                            <div>
                                <b>{{ area.title }}</b>
                                <span class="who">{{ area.who }}</span>
                                <p>{{ area.text }}</p>
                                <router-link v-for="l in area.links" :key="l.to + l.title" :to="l.to" class="lnk">{{ l.title }}</router-link>
                            </div>
                        </li>
                    </ol>
                </v-expansion-panel-text>
            </v-expansion-panel>
        </v-expansion-panels>
    </GlPage>
</template>

<style scoped>
.gl-inbox {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    align-items: flex-start;
}
.gl-inbox-list {
    flex: 999 1 560px;
    min-width: 0;
    background: #fff;
    border: 1px solid #e1e5eb;
    border-radius: 12px;
    overflow: hidden;
}
.gl-inbox-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 16px 18px 0;
}
.gl-inbox-top h2 {
    margin: 0;
    font-family: 'Space Grotesk', Inter, sans-serif;
    font-size: 20px;
}
.gl-inbox-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    padding: 12px 18px 0;
    border-bottom: 1px solid #e1e5eb;
}
.gl-inbox-tabs button {
    padding: 10px 14px;
    font-size: 14px;
    color: #4f5868;
    font-weight: 500;
    border-bottom: 3px solid transparent;
}
.gl-inbox-tabs button.on {
    color: #1b1f27;
    font-weight: 600;
    border-bottom-color: #2459d6;
}
.gl-inbox-audit {
    margin: 0;
    padding: 10px 18px;
    background: #fff3dc;
    color: #6b4100;
    font-size: 13px;
}
.gl-inbox-table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    font-size: 14px;
}
.gl-inbox-table th {
    text-align: left;
    font-size: 12px;
    font-weight: 600;
    color: #4f5868;
    background: #f7f8fa;
    padding: 10px 12px;
    border-bottom: 1px solid #e1e5eb;
}
.gl-inbox-table td {
    padding: 12px;
    border-bottom: 1px solid #eef0f3;
    vertical-align: top;
    cursor: pointer;
}
.gl-inbox-table tbody tr:last-child td {
    border-bottom: none;
}
.gl-inbox-table tr.sel {
    background: #eef3fe;
}
.gl-inbox-table .req {
    display: flex;
    flex-direction: column;
    gap: 4px;
    text-align: left;
}
.gl-inbox-table .req .t {
    font-weight: 600;
    color: #1f4fc0;
}
.gl-inbox-table .req .c {
    font-size: 12px;
    color: #5b6473;
}
.gl-inbox-table .late {
    color: #8a5300;
    font-weight: 600;
}
.gl-inbox-table .empty {
    text-align: center;
    color: #4f5868;
    padding: 24px;
    cursor: default;
}
.gl-inbox-foot {
    padding: 12px 18px;
    border-top: 1px solid #eef0f3;
    font-size: 13px;
    color: #4f5868;
}
.gl-inbox-side {
    flex: 1 1 340px;
    min-width: 300px;
    background: #fff;
    border: 1px solid #e1e5eb;
    border-radius: 12px;
    padding: 18px;
    display: flex;
    flex-direction: column;
    gap: 14px;
}
.gl-inbox-side .kicker {
    font-size: 12px;
    font-weight: 600;
    color: #4f5868;
    text-transform: uppercase;
    letter-spacing: 0.06em;
}
.gl-inbox-side h3 {
    margin: 0;
    font-family: 'Space Grotesk', Inter, sans-serif;
    font-size: 18px;
    line-height: 1.3;
}
.gl-inbox-side dl {
    margin: 0;
    display: grid;
    grid-template-columns: 120px 1fr;
    gap: 8px 12px;
    font-size: 14px;
}
.gl-inbox-side dt {
    color: #4f5868;
}
.gl-inbox-side dd {
    margin: 0;
}
.gl-inbox-side .lbl {
    font-size: 13px;
    font-weight: 600;
}
.gl-inbox-side .lbl span {
    font-weight: 400;
    color: #4f5868;
}
.gl-inbox-side textarea {
    border: 1px solid #c9d0db;
    border-radius: 8px;
    padding: 10px;
    font: 14px Inter, sans-serif;
    resize: vertical;
    margin-top: -6px;
}
.gl-inbox-side textarea:focus {
    outline: 2px solid #2459d6;
    outline-offset: -1px;
}
.gl-mine {
    margin: 0;
    padding: 10px 12px;
    border-radius: 8px;
    background: #eef0f3;
    font-size: 13px;
}
.gl-err {
    margin: -6px 0 0;
    color: #9b241b;
    font-size: 13px;
}
.gl-guide :deep(.v-expansion-panel) {
    border: 1px solid #e1e5eb;
    border-radius: 12px !important;
}
.gl-guide :deep(.v-expansion-panel::after) {
    display: none;
}
.gl-guide :deep(.v-expansion-panel-title) {
    font-weight: 600;
    font-size: 14px;
}
.gl-process {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 16px;
}
.gl-process li {
    display: flex;
    gap: 10px;
    font-size: 14px;
}
.gl-process .num {
    flex: none;
    width: 26px;
    height: 26px;
    border-radius: 999px;
    background: #eef0f3;
    color: #3d4554;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 700;
}
.gl-process .who {
    display: block;
    font-size: 12px;
    color: #5b6473;
}
.gl-process p {
    margin: 4px 0 6px;
    color: #2e3440;
}
.gl-process .lnk {
    display: block;
    font-size: 13px;
}
</style>

<script setup lang="ts">
// Landing page: the Group Life process in the order a scheme comes to life.
import { onMounted, ref } from 'vue';
import { GL_LOCAL } from '@/services/grouplife/mode';
import { resetSampleData } from '@/services/grouplife/local';
import GlAction from '@/components/grouplife/GlAction.vue';
import { gl } from '@/services/grouplife/api';
import { processAreas } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import GlPage from '@/components/grouplife/GlPage.vue';

const session = useGlSession();
const toDecide = ref<number | null>(null);
const mine = ref<number | null>(null);

function reset() {
    resetSampleData();
    window.location.reload();
}

onMounted(async () => {
    const [a, b] = await Promise.allSettled([gl.get('/approvals', { scope: 'TO_DECIDE', page: 0, size: 1 }), gl.get('/approvals', { scope: 'MADE_BY_ME', page: 0, size: 1 })]);
    if (a.status === 'fulfilled') toDecide.value = a.value?.totalElements ?? null;
    if (b.status === 'fulfilled') mine.value = b.value?.totalElements ?? null;
});
</script>

<template>
    <GlPage title="Group Life Administration" subtitle="Products, then schemes, then members, then everything that hangs off members.">
        <template #actions>
            <v-btn color="primary" to="/grouplife/approvals" prepend-icon="mdi-inbox-arrow-down">
                Approvals inbox
                <v-badge v-if="toDecide" :content="toDecide" color="error" inline />
            </v-btn>
        </template>

        <div class="gl-inbox-strip">
            <router-link to="/grouplife/approvals">
                <strong>{{ toDecide ?? '–' }}</strong><span>waiting for you to decide</span>
            </router-link>
            <router-link to="/grouplife/approvals?scope=MADE_BY_ME">
                <strong>{{ mine ?? '–' }}</strong><span>of yours waiting for others</span>
            </router-link>
            <div>
                <strong>{{ session.userId.value || '—' }}</strong>
                <span>{{ session.rolesKnown.value ? session.roles.value.join(', ') : GL_LOCAL ? 'Every Group Life action is open to you' : 'Roles not in token; the server decides each action' }}</span>
            </div>
        </div>

        <v-alert v-if="GL_LOCAL" type="info" variant="tonal" density="compact" class="mb-4">
            <div class="d-flex align-center justify-space-between flex-wrap ga-2">
                <span>
                    Group Life is running inside this app with your usual login. Its data is kept in this browser and starts with a sample product, scheme and five members.
                </span>
                <GlAction label="Reset sample data" size="small" variant="tonal" color="primary" confirm="Delete everything entered in Group Life on this browser and start again from the sample data?" :run="reset" />
            </div>
        </v-alert>

        <ol class="gl-process">
            <li v-for="(area, i) in processAreas" :key="area.key">
                <div class="num">{{ i + 1 }}</div>
                <div class="card">
                    <h2>{{ area.title }}</h2>
                    <p class="who">{{ area.who }}</p>
                    <p>{{ area.text }}</p>
                    <div class="links">
                        <router-link v-for="l in area.links" :key="l.to + l.title" :to="l.to">{{ l.title }} →</router-link>
                    </div>
                </div>
            </li>
        </ol>

        <p class="gl-notice mt-4">
            Most changes are made by one person and take effect only when a second person with the right role approves them in the approvals inbox.
            While a request is pending the record is locked.
        </p>
    </GlPage>
</template>

<style scoped>
.gl-inbox-strip {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 18px;
}
.gl-inbox-strip > * {
    background: #fff;
    border: 1px solid #d5deea;
    border-radius: 12px;
    padding: 12px 16px;
    display: flex;
    flex-direction: column;
    text-decoration: none;
    color: inherit;
}
.gl-inbox-strip strong {
    font-size: 22px;
    color: #1f4b99;
}
.gl-inbox-strip span {
    font-size: 12.5px;
    color: #5b6b82;
}
.gl-process {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
    counter-reset: step;
}
.gl-process li {
    display: flex;
    gap: 10px;
    position: relative;
}
.num {
    flex: 0 0 30px;
    height: 30px;
    border-radius: 50%;
    background: #1f4b99;
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
}
.card {
    flex: 1;
    background: #fff;
    border: 1px solid #d5deea;
    border-radius: 12px;
    padding: 12px 14px;
}
.card h2 {
    margin: 0;
    font-size: 15px;
    color: #1c2b4a;
}
.card .who {
    color: #8a5a12;
    font-size: 12px;
    font-weight: 700;
    margin: 2px 0 6px;
}
.card p {
    font-size: 13px;
    margin: 0 0 8px;
}
.links a {
    display: block;
    font-size: 13px;
    color: #1f4b99;
    text-decoration: none;
}
@media (max-width: 1200px) {
    .gl-process {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}
@media (max-width: 700px) {
    .gl-process,
    .gl-inbox-strip {
        grid-template-columns: 1fr;
    }
}
</style>

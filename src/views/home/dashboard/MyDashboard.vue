<script setup lang="ts">
import { ref, onMounted, computed } from "vue";

import QuoteCoute from "@/components/home/QuoteCount.vue";
import ConvertedQuoteCount from "@/components/home/ConvertedQuoteCount.vue";
import MonthlyPremiumCount from "@/components/home/MonthlyPremiumCount.vue";
import PremiumOverview from "@/components/home/PremiumOverview.vue";
import { useAuthStore } from '@/stores/auth';
import { usePoliciesStore } from "@/stores/policies/Policy";
import { useServiceRequestStore } from "@/stores/serviceRequests/ServiceRequest";
import { hasAccessToArea } from '@/utils/helpers/has-access';
import type { serviceRequest } from "@/types/serviceRequests/ServiceRequest";

const authStore = useAuthStore();

const userModules = ref(authStore.user?.user.roles[0].roleModules);

const isAgent = computed(() =>
  hasAccessToArea(userModules.value, 'QUOTATIONS')
);

const isAdmin = computed(() =>
  hasAccessToArea(userModules.value, 'USER ADMINISTRATION')
);

// Service desk view for admins and staff; agents get their production view.
const showDesk = computed(() => isAdmin.value || !isAgent.value);

const policiesStore = usePoliciesStore();
const serviceRequestStore = useServiceRequestStore();

const agentCode = authStore.user?.user.agentCode as string;

onMounted(() => {
  if (isAgent.value) {
    policiesStore.fetchAgentDashboardStats(agentCode);
  }
  if (showDesk.value) {
    serviceRequestStore.fetchAllServiceRequest();
  }
});

const currentDate = new Date();
const formattedDate = currentDate.toLocaleDateString('en-US', {
  month: 'long',
  year: 'numeric'
});
const todayLabel = currentDate.toLocaleDateString('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric'
}).replace(',', '');

const displayName = computed(() => authStore.user?.user.userFullName || 'there');
const greeting = computed(() => {
  const hour = currentDate.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
});

const waitingStatuses = ['pending', 'new', 'open', 'assigned', 'in progress'];
const closedStatuses = ['resolved', 'closed', 'completed', 'done'];

const requests = computed<serviceRequest[]>(() => {
  const list = serviceRequestStore.agentServiceRequests;
  return Array.isArray(list) ? list : [];
});

const requestDate = (request: serviceRequest) => {
  const parsed = new Date(request.servReqDate || request.servReqUpdateDate);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const thisMonth = computed(() =>
  requests.value.filter((request) => {
    const date = requestDate(request);
    if (!date) return false;
    return date.getMonth() === currentDate.getMonth() && date.getFullYear() === currentDate.getFullYear();
  })
);

const openedCount = computed(() => thisMonth.value.length);
const waitingCount = computed(() =>
  thisMonth.value.filter((request) => waitingStatuses.includes((request.servReqStatus || '').toLowerCase().trim())).length
);
const closedCount = computed(() =>
  thisMonth.value.filter((request) => closedStatuses.includes((request.servReqStatus || '').toLowerCase().trim())).length
);

const latestRequests = computed(() =>
  [...requests.value]
    .sort((left, right) => {
      const leftTime = requestDate(left)?.getTime() || 0;
      const rightTime = requestDate(right)?.getTime() || 0;
      return rightTime - leftTime;
    })
    .slice(0, 5)
);

const formatWhen = (request: serviceRequest) => {
  const date = requestDate(request);
  if (!date) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const requestTypeLabel = (request: serviceRequest) => {
  const type = request.servReqType as unknown;
  if (type && typeof type === 'object' && 'servReqType' in type) {
    const name = (type as { servReqType?: unknown }).servReqType;
    if (typeof name === 'string' && name.trim()) return name.trim();
  }
  if (typeof type === 'string') {
    const trimmed = type.trim();
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed) as { servReqType?: unknown };
        if (typeof parsed.servReqType === 'string' && parsed.servReqType.trim()) {
          return parsed.servReqType.trim();
        }
      } catch {
        return 'Service request';
      }
    }
    if (trimmed) return trimmed;
  }
  return 'Service request';
};


const docIcon = '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>';

const areas = [
  {
    title: 'Quotations',
    text: 'Build a quote and keep its status moving.',
    to: '/quotations',
    icon: docIcon
  },
  {
    title: 'Underwriting',
    text: 'Convert an accepted quote and run the policy book.',
    to: '/policyAdministration',
    icon: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>'
  },
  {
    title: 'Claims',
    text: 'Book a claim, authorise it, or pay a benefit.',
    to: '/claimsManagement',
    icon: `${docIcon}<path d="M12 11v6M9 14h6"/>`
  },
  {
    title: 'Accounts',
    text: 'Payments, commissions and the statements behind them.',
    to: '/paymentsAdministration',
    icon: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18"/><path d="M16 15h2"/>'
  },
  {
    title: 'Ticketing',
    text: 'Agent service requests, from first contact to closed.',
    to: '/agents/serviceRequest',
    icon: '<path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 5v2M14 11v2"/>'
  },
  {
    title: 'Reporting',
    text: 'Production, claims and commission for any month.',
    to: '/reporting',
    icon: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>'
  }
];

const quickActions = [
  { label: 'New quotation', to: '/quotations' },
  { label: 'Book a claim', to: '/claimsManagement' },
  { label: 'Record a receipt', to: '/paymentsAdministration' }
];
</script>

<template>
  <div class="cannon-home">
    <div>
      <section class="hero" :class="{ solo: !showDesk }">
        <svg class="hero-mark" viewBox="0 0 200 200" aria-hidden="true"><path d="M92 18c44-14 102 6 96 40-5 29-50 100-72 124-12 13-26 4-22-13 7-33 13-68-4-100-8-15-26-43 2-51z" fill="#E87027"/></svg>
        <span class="hero-dot" aria-hidden="true"></span>
        <div class="hero-row">
          <div>
            <span class="eyebrow">{{ todayLabel }}</span>
            <h1>{{ greeting }}, {{ displayName }}</h1>
            <p>{{ showDesk ? 'Here is what needs you today.' : `Your quotes, conversions and premium for ${formattedDate}.` }}</p>
          </div>
          <router-link class="btn orange" :to="showDesk ? '/agents/serviceRequest' : '/quotations'">
            {{ showDesk ? 'Open my work queue' : 'Start a quotation' }}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </router-link>
        </div>
      </section>

      <div v-if="showDesk" class="kpis">
        <div class="kpi">
          <span class="ic" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span>
          <div><div class="k">Opened this month</div><div class="v" :class="{ zero: !openedCount }">{{ openedCount }}</div><div class="s">Logged in {{ formattedDate }}</div></div>
        </div>
        <div class="kpi">
          <span class="ic o" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span>
          <div><div class="k">Still waiting</div><div class="v" :class="{ zero: !waitingCount }">{{ waitingCount }}</div><div class="s">Open, new or assigned</div></div>
        </div>
        <div class="kpi">
          <span class="ic" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg></span>
          <div><div class="k">Closed this month</div><div class="v" :class="{ zero: !closedCount }">{{ closedCount }}</div><div class="s">Resolved and off the desk</div></div>
        </div>
        <div class="kpi">
          <span class="ic" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/></svg></span>
          <div><div class="k">All service requests</div><div class="v" :class="{ zero: !requests.length }">{{ requests.length }}</div><div class="s">Everything on the desk</div></div>
        </div>
      </div>
    </div>

    <v-row v-if="!showDesk" class="agent-grid">
      <v-col cols="12" md="6" lg="4">
        <QuoteCoute :current-month="formattedDate" />
      </v-col>
      <v-col cols="12" md="6" lg="4">
        <ConvertedQuoteCount :current-month="formattedDate" />
      </v-col>
      <v-col cols="12" md="6" lg="4">
        <MonthlyPremiumCount :current-month="formattedDate" />
      </v-col>
      <v-col cols="12">
        <PremiumOverview />
      </v-col>
    </v-row>

    <div v-if="showDesk" class="dash-row">
      <section class="card">
        <div class="card-h">
          <h2>On the desk</h2>
          <router-link to="/agents/serviceRequest">Open ticketing</router-link>
        </div>
        <div v-if="latestRequests.length" class="feed">
          <router-link v-for="request in latestRequests" :key="request.servReqId" to="/agents/serviceRequest">
            <span class="dot"></span>
            <span class="t">
              <b>{{ requestTypeLabel(request) }}</b>
              <span>{{ request.servReqDescription || request.servReqPolicyCode || 'No description' }} · {{ request.servReqStatus || 'Open' }} · {{ formatWhen(request) }}</span>
            </span>
          </router-link>
        </div>
        <div v-else class="empty">
          <span class="art" aria-hidden="true"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/></svg></span>
          <div>
            <h3>The desk is clear</h3>
            <p>New service requests from agents will appear here, oldest first, with how long each has been waiting.</p>
            <div class="acts">
              <router-link class="btn primary sm" to="/agents/serviceRequest">Log a service request</router-link>
              <router-link class="btn sm" to="/agents/serviceRequest">View closed requests</router-link>
            </div>
          </div>
        </div>
      </section>
      <section class="card">
        <div class="card-h"><h2>Quick actions</h2></div>
        <nav class="quick" aria-label="Quick actions">
          <router-link v-for="action in quickActions" :key="action.label" :to="action.to">
            <span class="ic" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span>
            {{ action.label }}
            <svg class="arr" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
          </router-link>
        </nav>
      </section>
    </div>

    <section v-if="showDesk" class="card">
      <div class="card-h"><h2>Where to work</h2></div>
      <div class="mods">
        <router-link v-for="area in areas" :key="area.to" :to="area.to" class="mod">
          <span class="ic" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" v-html="area.icon"></svg></span>
          <span><b>{{ area.title }}</b><span>{{ area.text }}</span></span>
        </router-link>
      </div>
    </section>
  </div>
</template>

<style scoped>
.cannon-home {
  --indigo-800: #241f5a;
  --indigo-700: #2a245e;
  --indigo-600: #352e74;
  --indigo-500: #4a42a8;
  --indigo-100: #eceaf7;
  --indigo-50: #f4f3f9;
  --orange: #e87027;
  --orange-hover: #f58a47;
  --orange-ink: #b4501a;
  --orange-50: #fdebdd;
  --ink: #1b1838;
  --muted: #5c5877;
  --faint: #8c88a6;
  --line: #e2dfee;
  --line-soft: #eceaf4;
  --display: 'Outfit', system-ui, sans-serif;
  --shadow: 0 1px 2px rgba(31, 26, 77, 0.06), 0 12px 32px rgba(31, 26, 77, 0.1);

  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 1320px;
  margin: 0 auto;
  font-family: 'Figtree', system-ui, -apple-system, 'Segoe UI', sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: var(--ink);
}

.cannon-home a:focus-visible {
  outline: 2px solid var(--orange);
  outline-offset: 2px;
}

/* ---------- Hero ---------- */
.hero {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  border-radius: 20px;
  color: #fff;
  padding: 40px 240px 96px 40px;
  background: radial-gradient(80% 160% at 100% 0%, #4a3fa3 0%, rgba(74, 63, 163, 0) 60%), var(--indigo-800);
}

.hero.solo {
  padding-bottom: 40px;
}

.hero-mark {
  position: absolute;
  right: -34px;
  top: -52px;
  width: 220px;
  height: 220px;
  z-index: -1;
}

.hero-dot {
  position: absolute;
  right: 196px;
  top: 30px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
  z-index: -1;
}

.hero-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}

.eyebrow {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #ffc9a6;
}

.hero h1 {
  margin: 8px 0 4px;
  font-family: var(--display);
  font-weight: 600;
  font-size: 36px;
  line-height: 1.15;
  letter-spacing: -0.015em;
  color: #fff;
}

.hero p {
  margin: 0;
  color: #cfcbea;
  font-size: 15px;
}

/* ---------- Buttons ---------- */
.btn {
  height: 44px;
  padding: 0 20px;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: #fff;
  color: var(--ink);
  font-size: 14px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  white-space: nowrap;
  text-decoration: none;
}

.btn:hover {
  border-color: var(--faint);
  color: var(--ink);
}

.btn.orange {
  background: var(--orange);
  border-color: var(--orange);
  color: #1b1638;
}

.btn.orange:hover {
  background: var(--orange-hover);
  color: #1b1638;
}

.btn.primary {
  background: var(--indigo-600);
  border-color: var(--indigo-600);
  color: #fff;
}

.btn.primary:hover {
  background: var(--indigo-700);
  color: #fff;
}

.btn.sm {
  height: 36px;
  padding: 0 16px;
  font-size: 13px;
}

/* ---------- KPI strip overlapping the hero ---------- */
.kpis {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: -72px 24px 0;
  background: #fff;
  border-radius: 16px;
  box-shadow: var(--shadow);
}

.kpi {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  padding: 20px 24px;
  border-right: 1px solid var(--line-soft);
}

.kpi:last-child {
  border-right: 0;
}

.kpi .ic {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  background: var(--indigo-100);
  color: var(--indigo-600);
}

.kpi .ic.o {
  background: var(--orange-50);
  color: var(--orange-ink);
}

.kpi .k {
  font-size: 13px;
  color: var(--muted);
}

.kpi .v {
  margin: 2px 0;
  font-family: var(--display);
  font-size: 30px;
  font-weight: 600;
  line-height: 1.1;
}

.kpi .v.zero {
  color: var(--faint);
}

.kpi .s {
  font-size: 12px;
  color: var(--muted);
}

/* ---------- Cards ---------- */
.dash-row {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: 24px;
  align-items: stretch;
}

.card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 16px;
  display: flex;
  flex-direction: column;
}

.card-h {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 20px 24px;
  border-bottom: 1px solid var(--line-soft);
}

.card-h h2 {
  margin: 0;
  font-family: var(--display);
  font-size: 18px;
  font-weight: 600;
  line-height: 1.5;
}

.card-h a {
  font-size: 14px;
  font-weight: 500;
  color: var(--indigo-500);
  text-decoration: none;
}

.card-h a:hover {
  color: var(--indigo-700);
  text-decoration: underline;
}

.empty {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 32px 24px;
}

.empty .art {
  width: 88px;
  height: 88px;
  border-radius: 24px;
  background: var(--indigo-50);
  display: grid;
  place-items: center;
  color: var(--indigo-500);
  flex-shrink: 0;
}

.empty h3 {
  margin: 0 0 4px;
  font-family: var(--display);
  font-size: 18px;
  font-weight: 600;
}

.empty p {
  margin: 0 0 16px;
  color: var(--muted);
  max-width: 52ch;
}

.acts {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.quick {
  display: flex;
  flex-direction: column;
}

.quick a {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid var(--line-soft);
  color: var(--ink);
  font-weight: 500;
  text-decoration: none;
}

.quick a:first-child {
  border-top: 0;
}

.quick a:hover {
  background: var(--indigo-50);
}

.quick .ic {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: var(--orange-50);
  color: var(--orange-ink);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.quick .arr {
  margin-left: auto;
  color: var(--faint);
}

.feed a {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 16px 24px;
  border-top: 1px solid var(--line-soft);
  color: var(--ink);
  text-decoration: none;
}

.feed a:first-child {
  border-top: 0;
}

.feed a:hover {
  background: var(--indigo-50);
}

.feed .dot {
  width: 8px;
  height: 8px;
  margin-top: 7px;
  border-radius: 999px;
  background: var(--orange);
  flex-shrink: 0;
}

.feed .t {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.feed .t b {
  font-size: 14px;
  font-weight: 600;
}

.feed .t span {
  font-size: 12px;
  color: var(--muted);
}

/* ---------- Module grid ---------- */
.mods {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  padding: 24px;
}

.mod {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: 14px;
  color: var(--ink);
  text-decoration: none;
  transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s;
}

.mod:hover {
  border-color: #b9b3e0;
  box-shadow: 0 8px 24px rgba(31, 26, 77, 0.08);
  transform: translateY(-1px);
  color: var(--ink);
}

.mod .ic {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: var(--indigo-100);
  color: var(--indigo-600);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.mod b {
  display: block;
  margin-bottom: 2px;
  font-family: var(--display);
  font-size: 16px;
  font-weight: 600;
}

.mod span span {
  font-size: 13px;
  color: var(--muted);
  line-height: 1.45;
}

.agent-grid {
  margin-top: 0;
}

@media (prefers-reduced-motion: reduce) {
  .mod {
    transition: none;
  }

  .mod:hover {
    transform: none;
  }
}

@media (max-width: 1200px) {
  .kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .kpi:nth-child(2) {
    border-right: 0;
  }

  .kpi:nth-child(-n + 2) {
    border-bottom: 1px solid var(--line-soft);
  }

  .mods {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 960px) {
  .dash-row {
    grid-template-columns: minmax(0, 1fr);
  }

  .hero {
    padding: 32px 24px 96px;
  }

  .hero.solo {
    padding-bottom: 32px;
  }

  .hero-mark {
    width: 150px;
    height: 150px;
    right: -44px;
    top: -40px;
  }

  .hero-dot {
    display: none;
  }

  .kpis {
    margin: -72px 12px 0;
  }
}

@media (max-width: 560px) {
  .kpis,
  .mods {
    grid-template-columns: minmax(0, 1fr);
  }

  .kpi {
    border-right: 0;
    border-bottom: 1px solid var(--line-soft);
  }

  .kpi:last-child {
    border-bottom: 0;
  }

  .empty {
    flex-direction: column;
    align-items: flex-start;
  }

  .hero h1 {
    font-size: 28px;
  }
}
</style>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";

import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import UiTittleSubtitleCard from "@/components/shared/UiTittleSubtitleCard.vue";
import ServiceCount from "@/components/home/ServiceCount.vue";
import ServicePendingCount from "@/components/home/ServicePendingCount.vue";
import ServiceResolvedCount from "@/components/home/ServiceResolvedCount.vue";
import QuoteCoute from "@/components/home/QuoteCount.vue";
import ConvertedQuoteCount from "@/components/home/ConvertedQuoteCount.vue";
import MonthlyPremiumCount from "@/components/home/MonthlyPremiumCount.vue";
import PremiumOverview from "@/components/home/PremiumOverview.vue";
import ServiceRequestOverview from "@/components/home/ServiceRequestOverview.vue";
import TopPolicies from "@/components/home/TopPolicies.vue";
import SnackBar from '@/components/home/snackbar.vue';
import { useAuthStore } from '@/stores/auth';
import { usePoliciesStore } from "@/stores/policies/Policy";
import { useServiceRequestStore } from "@/stores/serviceRequests/ServiceRequest";
import { hasAccessToArea } from '@/utils/helpers/has-access';

const authStore = useAuthStore();

const userModules = ref(authStore.user?.user.roles[0].roleModules);

const isAgent = computed(() =>
  hasAccessToArea(userModules.value, 'QUOTATIONS')
);

const isAdmin = computed(() =>
  hasAccessToArea(userModules.value, 'USER ADMINISTRATION')
);

const policiesStore = usePoliciesStore();
const serviceRequestStore = useServiceRequestStore();

const agentCode = authStore.user?.user.agentCode as string;

onMounted(() => {
  if(isAgent.value) {
    policiesStore.fetchAgentDashboardStats(agentCode);
  }
  if (isAdmin.value) {
    serviceRequestStore.fetchAllServiceRequest();
  }
});

const currentDate = new Date();
const formattedDate = currentDate.toLocaleDateString('en-US', {
  month: 'long',
  year: 'numeric'
});
const todayLabel = currentDate.toLocaleDateString('en-US', {
  weekday: 'long',
  month: 'short',
  day: 'numeric'
});

const page = ref({ title: "Home" });
const breadcrumbs = ref([
  {
    text: "Dashboard",
    disabled: false,
    to: "#",
  },
  {
    text: "Home",
    disabled: true,
    to: "#",
  },
]);
</script>

<template>
  <!-- Loader -->
  <SnackBar />
  <!-- Loader -->

  <div class="dashboard-page">
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
  <v-card elevation="0" class="overview-banner mb-3">
    <v-card-text class="overview-banner-inner d-flex flex-wrap align-center justify-space-between">
      <div>
        <p class="overview-kicker mb-1">Operations Dashboard</p>
        <h2 class="text-h5 font-weight-bold mb-1">Dashboard Overview</h2>
        <p class="text-subtitle-1 overview-subtext mb-0">
          Monitor pension operations, service delivery and policy performance in one place.
        </p>
      </div>
      <div class="overview-date mt-3 mt-md-0">
        <p class="text-caption text-uppercase mb-1">Today</p>
        <h3 class="text-h6 font-weight-bold mb-0">{{ todayLabel }}</h3>
      </div>
    </v-card-text>
  </v-card>

  <v-row class="dashboard-grid">
    <!---Quotes count--->
    <v-col cols="12" md="6" lg="4">
      <QuoteCoute :current-month="formattedDate" v-if="isAgent" />
      <ServiceCount v-if="isAdmin" :service-requests="serviceRequestStore.agentServiceRequests" />
    </v-col>
    <!---Converted Quotes count--->
    <v-col cols="12" md="6" lg="4">
      <ConvertedQuoteCount :current-month="formattedDate" v-if="isAgent" />
      <ServicePendingCount v-if="isAdmin" :service-requests="serviceRequestStore.agentServiceRequests" />
    </v-col>
    <!---Monthly Premium count--->
    <v-col cols="12" md="6" lg="4">
      <MonthlyPremiumCount :current-month="formattedDate" v-if="isAgent" />
      <ServiceResolvedCount v-if="isAdmin" :service-requests="serviceRequestStore.agentServiceRequests" />
    </v-col>
    <!---Top selling policies per product--->
    <v-col cols="12" md="6" lg="4" class="order-5 order-lg-4">
      <UiTittleSubtitleCard
        title="Top policies"
        subtitle="Top selling policies per product"
        class="dashboard-surface"
      >
        <TopPolicies />
      </UiTittleSubtitleCard>
    </v-col>
    <!---Premium overview--->
    <v-col cols="12" lg="8" class="order-4 order-lg-5">
      <PremiumOverview v-if="isAgent" />
      <ServiceRequestOverview v-if="isAdmin" class="dashboard-surface" :service-requests="serviceRequestStore.agentServiceRequests" />
    </v-col>
  </v-row>
  </div>
</template>

<style scoped>
.dashboard-page {
  background: linear-gradient(180deg, #f7fbff 0%, #f3f8ff 100%);
  border: 1px solid #e7effa;
  border-radius: 14px;
  padding: 6px 6px 8px;
}

.dashboard-grid {
  row-gap: 10px;
  column-gap: 0;
}

.dashboard-surface {
  border-radius: 14px;
}

.overview-banner {
  border-radius: 12px;
  background: #ffffff;
  color: #0f172a;
  border: 1px solid #e4ecf8;
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.06);
}

.overview-banner-inner {
  padding: 14px 16px;
}

.overview-kicker {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #3b82f6;
  font-weight: 700;
}

.overview-subtext {
  color: #667085;
  max-width: 720px;
  font-size: 0.88rem;
}

.overview-date {
  background: #f5f9ff;
  border: 1px solid #dde8f8;
  border-radius: 10px;
  padding: 8px 12px;
  min-width: 165px;
}

@media (max-width: 960px) {
  .dashboard-page {
    border-radius: 10px;
    padding: 0 0 4px;
    background: transparent;
  }

  .overview-banner-inner {
    padding: 16px;
  }
}
</style>

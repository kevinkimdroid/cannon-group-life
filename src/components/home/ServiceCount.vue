<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import type { serviceRequest } from "@/types/serviceRequests/ServiceRequest";

const props = defineProps<{
  serviceRequests?: serviceRequest[];
}>();

const parseRequestDate = (request: serviceRequest) => {
  const value = request.servReqDate || request.servReqUpdateDate;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const monthlyBuckets = computed(() => {
  const now = new Date();
  const buckets = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (11 - index), 1);
    return { year: date.getFullYear(), month: date.getMonth(), count: 0 };
  });

  (props.serviceRequests || []).forEach((request) => {
    const requestDate = parseRequestDate(request);
    if (!requestDate) return;
    const bucket = buckets.find((item) => item.year === requestDate.getFullYear() && item.month === requestDate.getMonth());
    if (bucket) bucket.count += 1;
  });

  return buckets;
});

const monthlyTotal = computed(() => {
  const current = monthlyBuckets.value[monthlyBuckets.value.length - 1];
  return current?.count || 0;
});

const currentMonthLabel = computed(() =>
  new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })
);

const chartSeries = computed(() => [
  {
    name: "Requests",
    data: monthlyBuckets.value.map((item) => item.count),
  },
]);

const chartOptions = computed(() => {
  return {
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "20%",
      },
    },
    grid: {
      show: false,
      padding: {
        left: 0,
        right: 0,
      },
    },
    colors: "#1d63c7",
    chart: {
      toolbar: {
        show: false,
      },
      sparkline: {
        enabled: true,
      },
    },
    dataLabels: {
      enabled: false,
    },
    tooltip: {
      theme: "dark",
    },
  };
});
const elementVisible = ref(false);
onMounted(() => {
  setTimeout(() => (elementVisible.value = true), 10);
});
</script>
<template>
  <VCard elevation="0" class="overflow-hidden stat-card stat-card--requests">
    <v-card-text>
      <div class="d-flex align-center">
        <v-icon size="28" class="stat-icon">mdi-chart-donut</v-icon>
        <div class="mx-4">
          <h3 class="text-h6 font-weight-bold">Total service requests in the month</h3>
          <div class="text-body-2 stat-month">{{ currentMonthLabel }}</div>
        </div>
      </div>
      <v-row class="mt-2">
        <v-col cols="4" class="d-flex align-center">
          <h2 class="font-weight-bold stat-value text-nowrap">{{ monthlyTotal.toLocaleString() }}</h2>
        </v-col>
        <v-col cols="8">
          <div v-show="elementVisible" class="ml-auto">
            <apexchart
              type="bar"
              height="70px"
              :options="chartOptions"
              :series="chartSeries"
            ></apexchart>
          </div>
        </v-col>
      </v-row>
    </v-card-text>
  </VCard>
</template>

<style scoped>
.stat-card {
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.1);
}

.stat-card--requests {
  background: #ffffff;
  color: #0f172a;
  border: 1px solid #e3ecf9;
}

.stat-icon {
  opacity: 1;
  color: #1d63c7;
  background: #eaf3ff;
  border: 1px solid #d5e6ff;
  border-radius: 50%;
  padding: 6px;
}

.stat-month {
  color: #667085;
  font-size: 12px;
}

.stat-value {
  color: #0f172a;
  letter-spacing: 0.02em;
  font-size: 1.35rem;
}
</style>

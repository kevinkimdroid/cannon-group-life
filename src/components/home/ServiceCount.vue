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
    colors: "#ffd3b0",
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
        <v-icon size="22" class="stat-icon">mdi-inbox-outline</v-icon>
        <div class="mx-4">
          <h3 class="text-h6 font-weight-bold">Service requests</h3>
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
  border-radius: 16px;
  border: 1px solid #ece7f4;
  box-shadow: 0 8px 20px rgba(44, 38, 104, 0.05);
}

.stat-card--requests {
  background: linear-gradient(155deg, #4a418c 0%, #241f58 100%);
  color: #ffffff;
  border: 0;
}

.stat-card--requests h3,
.stat-card--requests .stat-month,
.stat-card--requests .stat-value {
  color: #ffffff;
}

.stat-icon {
  opacity: 1;
  color: #ffffff;
  background: rgba(255, 255, 255, 0.16);
  border-radius: 10px;
  padding: 8px;
}

.stat-month {
  color: rgba(255, 255, 255, 0.72);
  font-size: 12px;
}

.stat-value {
  color: #ffffff;
  letter-spacing: -0.03em;
  font-size: 2rem;
}
</style>

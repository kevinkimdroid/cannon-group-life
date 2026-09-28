<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { getPrimary, getSecondary } from '@/utils/UpdateColors';
import type { serviceRequest } from "@/types/serviceRequests/ServiceRequest";

const props = defineProps<{
  serviceRequests?: serviceRequest[];
}>();

const parseRequestDate = (request: serviceRequest) => {
  const value = request.servReqDate || request.servReqUpdateDate;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const monthlyData = computed(() => {
  const now = new Date();
  const buckets = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    return {
      year: date.getFullYear(),
      month: date.getMonth(),
      label: date.toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
      count: 0,
    };
  });

  (props.serviceRequests || []).forEach((request) => {
    const requestDate = parseRequestDate(request);
    if (!requestDate) return;
    const bucket = buckets.find((item) => item.year === requestDate.getFullYear() && item.month === requestDate.getMonth());
    if (bucket) bucket.count += 1;
  });

  return buckets;
});

const chartSeries = computed(() => [
  { name: "Service Requests", data: monthlyData.value.map((item) => item.count) },
]);

/*Chart*/
const chartOptions = computed(() => {
  const peakValue = Math.max(...monthlyData.value.map((item) => item.count), 0);
  return {
    grid: {
      show: false,
      borderColor: "transparent",
      padding: { left: 0, right: 0, bottom: 0 },
    },
    plotOptions: {
      bar: { horizontal: false, columnWidth: "42%", borderRadius: 6 },
    },
    colors: [getPrimary.value, getSecondary.value],
    fill: { type: "solid", opacity: 1 },
    chart: {
      type: "bar",
      height: 320,
      offsetX: -15,
      toolbar: { show: false },
      foreColor: "#98a2b3",
      fontFamily: "Poppins",
      sparkline: { enabled: false },
    },
    dataLabels: { enabled: false },
    markers: { size: 0 },
    legend: { show: false },
    xaxis: {
      type: "category",
      categories: monthlyData.value.map((item) => item.label),
      labels: {
        style: { cssClass: "grey--text lighten-2--text fill-color" },
      },
      axisBorder: {
        show: false,
      },
    },
    yaxis: {
      show: true,
      min: 0,
      max: peakValue > 0 ? Math.ceil(peakValue * 1.2) : 5,
      tickAmount: 4,
      labels: {
        style: {
          cssClass: "grey--text lighten-2--text fill-color",
        },
      },

     
    },
    stroke: {
      show: true,
      width: 0,
      lineCap: "butt",
      colors: ["transparent"],
    },
    tooltip: { theme: "dark" },
  };
});

const elementVisible = ref(false);
onMounted(() => {
  setTimeout(() => (elementVisible.value = true), 10);
});
</script>

<template>
  <!-- ------------------------------------ -->
  <!-- html -->
  <!-- ------------------------------------ -->
  <VCard elevation="0" class="overview-card">
    <v-card-text>
      <div class="d-sm-flex align-center">
        <div>
          <h3 class="text-h5 title mb-1 font-weight-bold">Service Requests Overview</h3>
          <h5 class="text-subtitle-1 overview-subtitle">Total service requests from agents for the last 6 months</h5>
        </div>
        <div class="ml-auto">
          <div class="d-flex align-center">
            <div class="d-flex align-center px-2">
              <span class="text-primary">
                <span class="text-overline">
                  <i class="mdi mdi-brightness-1 mx-1"></i>
                </span>
                <span class="font-weight-regular">Service Requests</span>
              </span>
            </div>
          </div>
        </div>
      </div>
      <div v-show="elementVisible" class="mt-5">
        <apexchart type="bar" height="320" :options="chartOptions" :series="chartSeries"></apexchart>
      </div>
    </v-card-text>
  </VCard>
</template>

<style scoped>
.overview-card {
  border-radius: 16px;
  border: 1px solid #e3eaf3;
  background: linear-gradient(180deg, #fffdfb 0%, #f7f1ea 100%);
  box-shadow: 0 12px 26px rgba(44, 38, 104, 0.08);
}

.overview-subtitle {
  color: #667085;
  font-size: 0.96rem;
}
</style>

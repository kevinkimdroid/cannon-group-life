<script setup lang="ts">
import { ref, computed } from "vue";
import { getPrimary, getSecondary } from '@/utils/UpdateColors';
/*Chart*/
const chartOptions = computed(() => {
  return {
    series: [25, 35, 35, 15],
    labels: ["Education Endowment Plan", "Endowment Assurance Plan", "Anticipated Endowment Plan", "TwinSave Cohort"],
    chart: {
      height: 265,
      type: "donut",
      foreColor: "#adb0bb",
      fontFamily: `inherit`,
    },
    colors: [getPrimary.value,getSecondary.value, '#ecf0f2', '#6352ce'],
    dataLabels: { enabled: false },
    legend: { show: false },
    grid: {
      show: false,
      borderColor: "transparent",
      padding: { top: 0, right: 0 },
    },
    stroke: { colors: ["transparent"] },
    plotOptions: {
      pie: {
        donut: {
          size: "85%",
          background: "transparent",
          labels: {
            show: false,
            name: {
              show: true,
              fontSize: "18px",
              color: undefined,
              offsetY: -10,
            },
            value: { show: false, color: "#98aab4" },
            total: { show: false, label: "Our Visitors", color: "#98aab4" },
          },
        },
      },
    },
    tooltip: { theme: "dark", fillSeriesColor: false },
    responsive: [{ breakpoint: 480, options: { chart: { height: 230 } } }],
  }
});

const select = ref("March");
const items = ref(["March", "April", "May", "June"]);
</script>

<template>
  <!-- ------------------------------------ -->
  <!-- html -->
  <!-- ------------------------------------ -->
  <div class="chart-wrap mt-2 pt-2 position-relative">
    <apexchart type="donut" height="265" :options="chartOptions" :series="chartOptions.series"></apexchart>
  </div>
  <div class="legend-wrap mt-6">
    <div class="legend-row d-flex align-center justify-space-between">
      <div class="d-flex align-center px-1">
        <span class="text-overline">
          <i class="mdi mdi-brightness-1 text-secondary mx-1"></i>
        </span>
        <span class="textSecondary text-subtitle mr-1">Education Endowment</span>
      </div>
      <div class="d-flex align-center px-1">
        <span class="text-overline">
          <i class="mdi mdi-brightness-1 text-primary mx-1"></i>
        </span>
        <span class="textSecondary text-subtitle mr-1">Endowment Assurance</span>
      </div>
    </div>
    <div class="legend-row d-flex align-center justify-start mt-2">
      <span class="text-overline">
        <i class="mdi mdi-brightness-1 mx-1"></i>
      </span>
      <span class="textSecondary text-subtitle mr-1">Anticipated Endowment</span>
    </div>
  </div>
</template>

<style scoped>
.chart-wrap {
  min-height: 265px;
}

.legend-wrap {
  border-top: 1px solid #e6edf7;
  padding-top: 12px;
}

:deep(.apexcharts-canvas) {
  margin: 0 auto;
}

.legend-row {
  gap: 8px;
}

.total-sales-icon {
  position: absolute;
  left: 46%;
  top: 45%;
}
</style>

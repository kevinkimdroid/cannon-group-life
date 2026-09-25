<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { getPrimary, getSecondary } from '@/utils/UpdateColors';
import { useAuthStore } from '@/stores/auth';
import { useAgentStore } from "@/stores/agents/Agent";

const authStore = useAuthStore();

const agentCode = authStore.user?.user.agentCode as string;

const store = useAgentStore();

onMounted(() => {
    store.fetchAgencyMngrProductionStats(agentCode);
});

const getQuotesStats = computed(() => {
    return store.agentAgentStats;
});

/*Chart 1*/
const Chart1 = computed(() => {
    return {
        series: [5, 15],
            labels: ["New", "Old"],
            dataLabels: {
                enabled: false,
            },
            grid: {
                padding: {
                    left: 0,
                    right: 0,
                },
            },
            chart: {},
            plotOptions: {
                pie: {
                    donut: {
                        size: "85px",
                    },
                },
            },
            stroke: {
                width: 0,
            },
            legend: {
                show: false,
            },
            colors: [getPrimary.value, "rgba(0, 0, 0, 0.1)"],
            tooltip: {
                enabled: true,
                theme: "dark",
                fillSeriesColor: false,
            },
    }
});

/*Chart 2*/
const Chart2 = computed(() => {
    return {
        series: [4, 15],
            labels: ["Mobile", "Desktop"],
            dataLabels: {
                enabled: false,
            },
            grid: {
                padding: {
                    left: 0,
                    right: 0,
                },
            },
            chart: {},
            plotOptions: {
                pie: {
                    donut: {
                        size: "85px",
                    },
                },
            },
            stroke: {
                width: 0,
            },
            legend: {
                show: false,
            },
            colors: [getSecondary.value, "rgba(0, 0, 0, 0.1)"],
            tooltip: {
                enabled: true,
                theme: "dark",
                fillSeriesColor: false,
            },
    }
});

/*Chart 3*/
const Chart3 = computed(() => {
    return {
        series: [11, 15],
            labels: ["Social", "Organic"],
            dataLabels: {
                enabled: false,
            },
            grid: {
                padding: {
                    left: 0,
                    right: 0,
                },
            },
            chart: {},
            plotOptions: {
                pie: {
                    donut: {
                        size: "85px",
                    },
                },
            },
            stroke: {
                width: 0,
            },
            legend: {
                show: false,
            },
            colors: ["rgb(116, 96, 238)", "rgba(0, 0, 0, 0.1)"],
            tooltip: {
                enabled: true,
                theme: "dark",
                fillSeriesColor: false,
            },
    }
});

/*Chart 4*/
const Chart4 = computed(() => {
    return {
        series: [20, 15],
    labels: ["Home", "Detail"],
    dataLabels: {
      enabled: false,
    },
    grid: {
      padding: {
        left: 0,
        right: 0,
      },
    },
    chart: {},
    plotOptions: {
      pie: {
        donut: {
          size: "85px",
        },
      },
    },
    stroke: {
      width: 0,
    },
    legend: {
      show: false,
    },
    colors: [getPrimary.value, "rgba(0, 0, 0, 0.1)"],
    tooltip: {
      enabled: true,
      theme: "dark",
      fillSeriesColor: false,
    },
    }
});

</script>
<template>
    <v-row>
        <!-- First Card -->
        <v-col cols="12" sm="6" lg="3">
            <v-card elevation="10">
                <v-card-text>
                    <v-row class="d-flex align-center">
                        <v-col cols="8">
                            <h2 class="text-h4">{{ $formatCurrency(getQuotesStats?.[0]?.agentStatValue ?? 0) }}</h2>
                            <VSpacer></VSpacer>
                            <h5 class="text-subtitle-1">
                                GWP YTD
                            </h5>
                        </v-col>
                        <v-col cols="4" class="pa-0">
                            <div class="d-flex justify-end pt-3">
                                <apexchart type="donut" width="80" :options="Chart1" :series="Chart1.series">
                                </apexchart>
                            </div>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
        <!-- Second Card -->
        <v-col cols="12" sm="6" lg="3">
            <v-card elevation="10">
                <v-card-text>
                    <v-row class="d-flex align-center">
                        <v-col cols="8">
                            <h2 class="text-h4">{{ $formatCurrency(getQuotesStats?.[1]?.agentStatValue ?? 0) }}</h2>
                            <h5 class="text-subtitle-1">
                                Commission YTD
                            </h5>
                        </v-col>
                        <v-col cols="4" class="pa-0">
                            <div class="d-flex justify-end pt-3">
                                <apexchart type="donut" width="80" :options="Chart2" :series="Chart2.series"></apexchart>
                            </div>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
        <!-- Third Card -->
        <v-col cols="12" sm="6" lg="3">
            <v-card elevation="10">
                <v-card-text>
                    <v-row class="d-flex align-center">
                        <v-col cols="8">
                            <h2 class="text-h4">{{ $formatCurrency(getQuotesStats?.[2]?.agentStatValue ?? 0) }}</h2>
                            <h5 class="text-subtitle-1">
                                GWP This Month
                            </h5>
                        </v-col>
                        <v-col cols="4" class="pa-0">
                            <div class="d-flex justify-end pt-3">
                                <apexchart type="donut" width="80" :options="Chart3"
                                    :series="Chart3.series"></apexchart>
                            </div>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
        <!-- Fourth Card -->
        <v-col cols="12" sm="6" lg="3">
            <v-card elevation="10">
                <v-card-text>
                    <v-row class="d-flex align-center">
                        <v-col cols="8">
                            <h2 class="text-h4">{{ $formatCurrency(getQuotesStats?.[3]?.agentStatValue ?? 0) }}</h2>
                            <h5 class="text-subtitle-1">
                                Commission This Month
                            </h5>
                        </v-col>
                        <v-col cols="4" class="pa-0">
                            <div class="d-flex justify-end pt-3">
                                <apexchart type="donut" width="80" :options="Chart4"
                                    :series="Chart4.series"></apexchart>
                            </div>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
    </v-row>
</template>
 
  
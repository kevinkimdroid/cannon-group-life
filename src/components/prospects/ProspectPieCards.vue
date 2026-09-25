<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { getPrimary, getSecondary } from '@/utils/UpdateColors';
import { useQuotesStore } from '@/stores/quotes/Quote';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

const agentCode = authStore.user?.user.agentCode as string;

const store = useQuotesStore();

onMounted(() => {
    store.fetchAgentQuotesStats(agentCode);
});

const getQuotesStats = computed(() => {
    //store.fetchAgentQuotesStats('2022201236938');
    return store.selectedAgentQuotesStats;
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
                        <v-col cols="6">
                            <h2 class="text-h4">
                                {{getQuotesStats[0]?.agentStatValue ?? 0}}
                            </h2>
                            <VSpacer></VSpacer>
                            <h5 class="text-subtitle-1">
                                Total Prospects for all time
                            </h5>
                        </v-col>
                        <v-col cols="6" class="pa-0">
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
                        <v-col cols="6">
                            <h2 class="text-h4">
                                {{getQuotesStats[1]?.agentStatValue ?? 0}}
                            </h2>
                            <h5 class="text-subtitle-1">
                                Total Prospects for the Day
                            </h5>
                        </v-col>
                        <v-col cols="6" class="pa-0">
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
                        <v-col cols="6">
                            <h2 class="text-h4">
                                {{getQuotesStats[2]?.agentStatValue ?? 0}}
                            </h2>
                            <h5 class="text-subtitle-1">
                                Total Prospects for the Week
                            </h5>
                        </v-col>
                        <v-col cols="6" class="pa-0">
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
                        <v-col cols="6">
                            <h2 class="text-h4">
                                {{getQuotesStats[3]?.agentStatValue ?? 0}}
                            </h2>
                            <h5 class="text-subtitle-1">
                                Total Prospects for the Month
                            </h5>
                        </v-col>
                        <v-col cols="6" class="pa-0">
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
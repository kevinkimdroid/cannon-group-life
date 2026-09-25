<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { FileAnalyticsIcon, CalendarIcon, ChartBarIcon, ReportIcon } from "vue-tabler-icons";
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
<style>
    .menu-card-link {
        text-decoration: none;
        color: inherit;
    }

    .menu-card {
        border-radius: 16px;
        transition: all 0.25s ease;
        padding: 4px;
    }

    .menu-card:hover {
        cursor: pointer;
        transform: translateY(-4px);
        box-shadow: 0 6px 20px rgba(0,0,0,0.12);
    }
</style>
<template>
    <v-row>
        <!-- Menu Card 1 -->
        <v-col cols="12" sm="6" lg="6">
            <router-link :to="{ name: 'MyDashboard' }" class="menu-card-link">
                <v-card elevation="6" class="menu-card">
                    <v-card-text>
                        <v-row class="d-flex align-center">
                            <v-col cols="8">
                                <h2 class="text-h6 font-weight-bold">New Policy</h2>
                                <h5 class="text-subtitle-2">New Policy Description Here</h5>
                            </v-col>
                            <v-col cols="4" class="pa-0">
                                <div class="d-flex justify-end pt-3">
                                    <FileAnalyticsIcon size="78" class="menu-icon" />
                                </div>
                            </v-col>
                        </v-row>
                    </v-card-text>
                </v-card>
            </router-link>
        </v-col>

        <!-- Menu Card 2 -->
        <v-col cols="12" sm="6" lg="6">
            <router-link :to="{ name: 'MyDashboard' }" class="menu-card-link">
                <v-card elevation="6" class="menu-card">
                    <v-card-text>
                        <v-row class="d-flex align-center">
                            <v-col cols="8">
                                <h2 class="text-h6 font-weight-bold">New Endorsement</h2>
                                <h5 class="text-subtitle-2">New Endorsement Description Here</h5>
                            </v-col>
                            <v-col cols="4" class="pa-0">
                                <div class="d-flex justify-end pt-3">
                                    <FileAnalyticsIcon size="78" class="menu-icon" />
                                </div>
                            </v-col>
                        </v-row>
                    </v-card-text>
                </v-card>
            </router-link>
        </v-col>

        <!-- Menu Card 3 -->
        <v-col cols="12" sm="6" lg="6">
            <router-link :to="{ name: 'MyDashboard' }" class="menu-card-link">
                <v-card elevation="6" class="menu-card">
                    <v-card-text>
                        <v-row class="d-flex align-center">
                            <v-col cols="8">
                                <h2 class="text-h6 font-weight-bold">Policy Enquiry</h2>
                                <h5 class="text-subtitle-2">Policy Enquiry Description Here</h5>
                            </v-col>
                            <v-col cols="4" class="pa-0">
                                <div class="d-flex justify-end pt-3">
                                    <FileAnalyticsIcon size="78" class="menu-icon" />
                                </div>
                            </v-col>
                        </v-row>
                    </v-card-text>
                </v-card>
            </router-link>
        </v-col>

        <!-- Menu Card 4 -->
        <v-col cols="12" sm="6" lg="6">
            <router-link :to="{ name: 'MyDashboard' }" class="menu-card-link">
                <v-card elevation="6" class="menu-card">
                    <v-card-text>
                        <v-row class="d-flex align-center">
                            <v-col cols="8">
                                <h2 class="text-h6 font-weight-bold">Policy Transfer</h2>
                                <h5 class="text-subtitle-2">Policy Transfer Description Here</h5>
                            </v-col>
                            <v-col cols="4" class="pa-0">
                                <div class="d-flex justify-end pt-3">
                                    <FileAnalyticsIcon size="78" class="menu-icon" />
                                </div>
                            </v-col>
                        </v-row>
                    </v-card-text>
                </v-card>
            </router-link>
        </v-col>
    </v-row>
</template>
 
  
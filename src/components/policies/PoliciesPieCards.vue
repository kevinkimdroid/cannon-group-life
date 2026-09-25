<script setup lang="ts">
import { computed } from "vue";
import { getPrimary, getSecondary } from '@/utils/UpdateColors';
import { usePoliciesStore } from "@/stores/policies/Policy";
const props = defineProps<{
    policies: any[];
}>();
const policiesStore = usePoliciesStore();

function toDate(value: unknown): Date | null {
    if (!value) return null;
    const parsed = new Date(String(value));
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function normalizeStatus(value: unknown): string {
    return String(value ?? '').trim().toLowerCase();
}

const policyStats = computed(() => {
    const propPolicies = (props.policies as any)?.value ?? props.policies;
    const allPolicies = Array.isArray(propPolicies) && propPolicies.length > 0
        ? propPolicies
        : (Array.isArray(policiesStore.policies) ? policiesStore.policies : []);
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const total = allPolicies.length;
    const active = allPolicies.filter((policy) => {
        const status = normalizeStatus(policy?.policyStatus);
        return status === 'a' || status === 'active';
    }).length;
    const inactive = allPolicies.filter((policy) => {
        const status = normalizeStatus(policy?.policyStatus);
        return status === 'i' || status === 'inactive';
    }).length;
    const newlyAdded = allPolicies.filter((policy) => {
        const effectiveDate = toDate(policy?.policyEffectiveDate);
        if (!effectiveDate) return false;
        return effectiveDate.getMonth() === currentMonth && effectiveDate.getFullYear() === currentYear;
    }).length;

    return { total, active, inactive, newlyAdded };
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
    <v-row class="policy-stats-row">
        <!-- First Card -->
        <v-col cols="12" sm="6" lg="3">
            <v-card elevation="0" class="policy-stat-card">
                <v-card-text>
                    <v-row class="d-flex align-center">
                        <v-col cols="8">
                            <h2 class="text-h5 font-weight-bold"> {{ policyStats.total }}</h2>
                            <VSpacer></VSpacer>
                            <h5 class="text-caption stat-label">
                                Total Policies
                            </h5>
                        </v-col>
                        <v-col cols="4" class="pa-0">
                            <div class="d-flex justify-end pt-3">
                                <apexchart type="donut" width="74" :options="Chart1" :series="Chart1.series">
                                </apexchart>
                            </div>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
        <!-- Second Card -->
        <v-col cols="12" sm="6" lg="3">
            <v-card elevation="0" class="policy-stat-card">
                <v-card-text>
                    <v-row class="d-flex align-center">
                        <v-col cols="8">
                            <h2 class="text-h5 font-weight-bold"> {{ policyStats.active }}</h2>
                            <h5 class="text-caption stat-label">
                                Active Policies
                            </h5>
                        </v-col>
                        <v-col cols="4" class="pa-0">
                            <div class="d-flex justify-end pt-3">
                                <apexchart type="donut" width="74" :options="Chart2" :series="Chart2.series"></apexchart>
                            </div>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
        <!-- Third Card -->
        <v-col cols="12" sm="6" lg="3">
            <v-card elevation="0" class="policy-stat-card">
                <v-card-text>
                    <v-row class="d-flex align-center">
                        <v-col cols="8">
                            <h2 class="text-h5 font-weight-bold"> {{ policyStats.inactive }}</h2>
                            <h5 class="text-caption stat-label">
                                Inactive Policies
                            </h5>
                        </v-col>
                        <v-col cols="4" class="pa-0">
                            <div class="d-flex justify-end pt-3">
                                <apexchart type="donut" width="74" :options="Chart3"
                                    :series="Chart3.series"></apexchart>
                            </div>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
        <!-- Fourth Card -->
        <v-col cols="12" sm="6" lg="3">
            <v-card elevation="0" class="policy-stat-card">
                <v-card-text>
                    <v-row class="d-flex align-center">
                        <v-col cols="8">
                            <h2 class="text-h5 font-weight-bold"> {{ policyStats.newlyAdded }}</h2>
                            <h5 class="text-caption stat-label">
                                New Policies
                            </h5>
                        </v-col>
                        <v-col cols="4" class="pa-0">
                            <div class="d-flex justify-end pt-3">
                                <apexchart type="donut" width="74" :options="Chart4"
                                    :series="Chart4.series"></apexchart>
                            </div>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
    </v-row>
</template>

<style scoped>
.policy-stat-card {
    position: relative;
    overflow: hidden;
    border-radius: 16px;
    border: 1px solid #e2e8f0;
    background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.06);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.policy-stat-card::before {
    content: '';
    position: absolute;
    inset: 0 auto auto 0;
    width: 100%;
    height: 4px;
    background: linear-gradient(90deg, #0ea5e9 0%, #6366f1 100%);
}

.policy-stats-row {
    row-gap: 10px;
}

.stat-label {
    letter-spacing: 0.01em;
    color: #667085;
    font-weight: 500;
    margin-top: 4px;
}

.policy-stat-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 14px 30px rgba(15, 23, 42, 0.11);
}

.policy-stat-card :deep(.v-card-text) {
    padding: 16px 16px 14px;
}
</style>
<script setup lang="ts">
import { ref, computed } from "vue";
import { getPrimary, getSecondary } from '@/utils/UpdateColors';
import { useRouter } from 'vue-router';

const router = useRouter();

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

function captureQuote(item: any) {
    if(item == "") {
        alert("Select a product before you can proceed!");
    }
    router.push({ name: 'CalculateQuote'}); //, params: { productCode: item } });
}

</script>
<template>
    <v-row>
        <!-- First Card -->
        <v-col cols="12" sm="6" lg="4">
            <v-card elevation="10">
                <v-card-text>
                    <v-row class="d-flex align-center">
                        <v-col cols="9">
                            <h2 class="text-h5">Education Endowment Plan</h2>
                            <VSpacer></VSpacer>
                            <h5 class="text-subtitle-1">
                                This is the best product "describes the content"
                            </h5>
                            <div class="mt-3">
                                <v-btn color="primary" flat class="ml-auto" @click="captureQuote(2018530)">
                                    <v-icon class="mr-2">mdi-account-box-outline</v-icon>Get Quote
                                </v-btn>
                            </div>
                        </v-col>
                        <v-col cols="3" class="pa-0">
                            <div class="d-flex justify-end pt-3">
                                <i class="mr-2 mdi text-h1 mdi-account-plus"></i>
                            </div>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
        <!-- Second Card -->
        <v-col cols="12" sm="6" lg="4">
            <v-card elevation="10">
                <v-card-text>
                    <v-row class="d-flex align-center">
                        <v-col cols="9">
                            <h2 class="text-h5">Endowment Assurance Plan</h2>
                            <h5 class="text-subtitle-1">
                                This is the best product "describes the content"
                            </h5>
                            <div class="mt-3">
                                <v-btn color="primary" flat class="ml-auto" @click="captureQuote(2018502)">
                                    <v-icon class="mr-2">mdi-account-box-outline</v-icon>Get Quote
                                </v-btn>
                            </div>
                        </v-col>
                        <v-col cols="3" class="pa-0">
                            <div class="d-flex justify-end pt-3">
                                <i class="mr-2 mdi text-h1 mdi-account-plus"></i>
                            </div>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
        <!-- Third Card -->
        <v-col cols="12" sm="6" lg="4">
            <v-card elevation="10">
                <v-card-text>
                    <v-row class="d-flex align-center">
                        <v-col cols="9">
                            <h2 class="text-h5">Anticipated Endowment Plan</h2>
                            <h5 class="text-subtitle-1">
                                This is the best product "describes the content"
                            </h5>
                            <div class="mt-3">
                                <v-btn color="primary" flat class="ml-auto" @click="captureQuote(2018519)">
                                    <v-icon class="mr-2">mdi-account-box-outline</v-icon>Get Quote
                                </v-btn>
                            </div>
                        </v-col>
                        <v-col cols="3" class="pa-0">
                            <div class="d-flex justify-end pt-3">
                                <i class="mr-2 mdi text-h1 mdi-account-plus"></i>
                            </div>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
        <!-- Fourth Card -->
        <v-col cols="12" sm="6" lg="4">
            <v-card elevation="10">
                <v-card-text>
                    <v-row class="d-flex align-center">
                        <v-col cols="9">
                            <h2 class="text-h5">TwinSave Cohort</h2>
                            <h5 class="text-subtitle-1">
                                This is the best product "describes the content"
                            </h5>
                            <div class="mt-3">
                                <v-btn color="primary" flat class="ml-auto" @click="captureQuote(2024608)">
                                    <v-icon class="mr-2">mdi-account-box-outline</v-icon>Get Quote
                                </v-btn>
                            </div>
                        </v-col>
                        <v-col cols="3" class="pa-0">
                            <div class="d-flex justify-end pt-3">
                                <i class="mr-2 mdi text-h1 mdi-account-plus"></i>
                            </div>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
    </v-row>
</template>
 
  
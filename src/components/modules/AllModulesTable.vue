<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { useRolesStore } from '@/stores/roles/Role';

const store = useRolesStore();

onMounted(() => {
    store.fetchSystemModules();
});

const getModules = computed(() => {
    return store.modules;
});

/*Header Data*/
const moduleHeaders : any = ref([
    { title: "#", align: 'start', sortable: false, key: 'sysAreaId' },
    { title: 'System Area', align: 'start', key: 'sysAreaName' },
    { title: 'System Module', align: 'start', key: 'sysAreaModule' },
])

const filtrable = ref('');

</script>
<style>
    tbody tr:hover{
        background-color: #fbf7f7; /* Highlight color on hover */
    }
</style>
<template>
    <v-row>
        <v-col cols="12">
            <UiParentCard title="System Modules" class="mt-6">
                <!--<v-text-field v-model="customsearch" append-inner-icon="mdi-magnify" label="Search (UPPER CASE ONLY)"
                    single-line hide-details class="mb-5" />-->
                <v-card-title class="d-flex align-center"> 
                    <v-text-field v-model="filtrable" prepend-inner-icon="mdi-magnify" density="compact" label="Search Modules"
                        single-line flat hide-details variant="solo-filled">
                    </v-text-field>

                    <v-spacer></v-spacer>
                </v-card-title>
                <v-data-table items-per-page="10" :headers="moduleHeaders" :items="getModules" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md">
                </v-data-table>
            </UiParentCard>
        </v-col>
    </v-row>
</template>
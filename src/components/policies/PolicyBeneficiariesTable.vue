<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { usePoliciesStore } from '@/stores/policies/Policy';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();

const store = usePoliciesStore();

const props = defineProps<{
    polMemCode?: any,
}>();

const policyMemCode = props.polMemCode || route.params.policyMemCode as string;

onMounted(() => {
    store.fetchPolicyMemberBeneficiaries(policyMemCode);
});

const getPolicyBeneficiaries = computed(() => {
    return store.policyBeneficiaries;
});

/*Header Data*/
const policyHeaders : any = ref([
    { title: 'Name', align: 'start', key: 'polMemBenName' },
    { title: 'Relationship', align: 'start', key: 'polMemBenRelType' },
    { title: 'Date of Birth', align: 'start', key: 'polMemBenDateOfBirth' },
    { title: 'Telephone', align: 'start', key: 'polMemBenTel' },
    { title: 'Percentage', align: 'start', key: 'polMemBenPerc' },
    { title: 'Guardian Name', align: 'start', key: 'polMemBenGuardianName' },
    { title: 'Guardian Telephone', align: 'start', key: 'polMemBenGuardianTel' },
    { title: 'Guardian ID Number', align: 'start', key: 'polMemBenGuardianIdNo' },
    { title: 'Guardian Relationship', align: 'start', key: 'polMemBenGuardianRelType' }
])

const filtrable = ref('');

</script>
<style>
    tbody tr:hover{
        background-color: #fbf7f7;
    }
</style>
<template>
    <v-row>
        <v-col cols="12">
                <v-data-table items-per-page="10" :headers="policyHeaders" :items="getPolicyBeneficiaries" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md">
                        <template #item.polMemBenDateOfBirth="{ item }">
                            {{ $formatDate((item as any).polMemBenDateOfBirth) }}
                        </template>
                        <template #item.polMemBenPerc="{ item }">
                            {{ (item as any).polMemBenPerc+'%' }}
                        </template>
                </v-data-table>
        </v-col>
    </v-row>
</template>
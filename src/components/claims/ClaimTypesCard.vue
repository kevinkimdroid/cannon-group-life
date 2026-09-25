<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useRouter } from 'vue-router';
import { useClaimsStore } from '@/stores/claims/Claim';

const router = useRouter();
const claimsStore = useClaimsStore();

onMounted(() => {
    claimsStore.fetchClaimTypes();
});

const getClaimTypes: any = computed(() => {
    return claimsStore.claimsTypes;
});

function captureClaim(row: any) {
    
}

</script>
<template>
    <v-row v-if="getClaimTypes.length">
        <template v-for="claimType in getClaimTypes" :key="claimType.claimTypeCode">
            <v-col cols="12" md="6" lg="4">
            <!-- <v-col v-if="productArray.includes(product?.productCode)" cols="12" md="6" lg="4"> -->
                <v-card elevation="10" class="d-flex flex-column fill-height">
                    <v-card-text>
                        <v-row class="d-flex align-center">
                            <v-col cols="10" class="pa-1">
                                <h2 class="text-h5 text-primary">{{ claimType.claimTypeName }}</h2>
                                <h5 class="text-subtitle-1">{{ claimType.claimTypeDescription }}</h5>
                                <div class="mt-4">
                                    <v-btn color="primary" flat class="ml-auto mr-2" @click="captureClaim(claimType)">
                                        Start Claim
                                    </v-btn>
                                </div>
                            </v-col>
                            <v-col cols="2" class="pa-0 d-flex justify-end pt-3">
                                <i class="mr-2 mdi text-h1 mdi-file-alert text-primary"></i>
                            </v-col>
                        </v-row>
                    </v-card-text>
                </v-card>
            </v-col>
        </template>
    </v-row>
</template>
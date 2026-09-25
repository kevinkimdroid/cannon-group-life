<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useStore } from 'vuex';
import { useRouter } from 'vue-router';
import { useProductsStore } from '@/stores/products/Product';

const router = useRouter();
const storeProduct = useProductsStore();

const productArray = ref([2018530, 2018502, 2018519, 2023593, 2018532, 2018536]);

onMounted(() => {
    storeProduct.fetchAllProducts();
});

const getProductDetails: any = computed(() => {
    return storeProduct.products;
});

function capturePolicy(row: any) {
    storeProduct.setProductData(row);

    router.push({ name: 'CapturePolicy', params: { productCode: row.productCode } });
}

function viewPolicy(row: any) {
    storeProduct.setProductData(row);

    router.push({ name: 'PoliciesList', params: { productCode: row.productCode } });
}

function modifyPolicy(row: any) {
    storeProduct.setProductData(row);

    router.push({ name: 'PolicyEndorsements', params: { productCode: row.productCode } });
}

</script>
<template>
    <v-row v-if="getProductDetails.length">
        <template v-for="product in getProductDetails" :key="product.productCode">
            <v-col cols="12" md="6" lg="4">
            <!-- <v-col v-if="productArray.includes(product?.productCode)" cols="12" md="6" lg="4"> -->
                <v-card elevation="10" class="d-flex flex-column fill-height">
                    <v-card-text>
                        <v-row class="d-flex align-center">
                            <v-col cols="10">
                                <h2 class="text-h5 text-primary">{{ product.productDesc }}</h2>
                                <h5 class="text-subtitle-1">This is the best product "describes the content"</h5>
                                <div class="mt-4">
                                    <v-btn color="primary" flat class="ml-auto mr-2" @click="capturePolicy(product)">
                                        Create
                                    </v-btn>
                                    <v-btn color="secondary" flat class="ml-auto mr-2" @click="viewPolicy(product)">
                                        View
                                    </v-btn>
                                    <v-btn color="primary" flat class="ml-auto" @click="modifyPolicy(product)">
                                        Modify
                                    </v-btn>
                                </div>
                            </v-col>
                            <v-col cols="2" class="pa-0 d-flex justify-end pt-3">
                                <i class="mr-2 mdi text-h1 mdi-shield-outline text-primary"></i>
                            </v-col>
                        </v-row>
                    </v-card-text>
                </v-card>
            </v-col>
        </template>
    </v-row>
</template>
 
  
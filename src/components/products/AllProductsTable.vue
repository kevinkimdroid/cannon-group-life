<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { useProductsStore } from '@/stores/products/Product';
import ProductForm from './ProductForm.vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const dialog = ref(false);

let store = useProductsStore();
const showSnackbar = ref(false);

onMounted(() => {
    store.fetchAllProducts();
});

let getProducts = computed(() => {
    return store.products;
});


/*Header Data*/
const productHeaders : any = ref([
    { title: "", align: 'start', sortable: false, key: 'productIDImage' },
    { title: 'Product', align: 'start', key: 'productDesc' },
    { title: 'Short Desc', align: 'start', key: 'productShtDesc' },
    { title: 'Product Type', align: 'start', key: 'productUmbrellaType' },
    { title: 'Max Age', align: 'start', key: 'productMaxAge'},
    { title: 'W.E.F', align: 'start', key: 'productStartDate' },
    { title: 'Actions', align: 'end', key: 'actions', sortable: false },
])

const filtrable = ref('') 

function createProduct() {
    dialog.value = true;
}

function viewSelectedProduct(row: any) {
    if(row.item.orgName == "") {
        alert("An product must have a name!");
    }
    router.push({ name: 'ViewProduct', params: { productName: row.item.orgName } });
}

function deleteSelectedProduct(row: any) {
    alert("Are you sure you want to delete product: "+row.item.orgName+"?")
}

function closeDialog(){
    //console.log('close dialog 2');
    dialog.value = false;
}

function closeDialogSuccess(){
    showSnackbar.value = true
    dialog.value = false;
}


</script>
<style>
    tbody tr:hover{
        background-color: #fbf7f7; /* Highlight color on hover */
    }
</style>
<template>
    <v-dialog
      v-model="dialog"
      fullscreen
      :scrim="false"
      transition="dialog-bottom-transition"
    >
        <ProductForm v-on:close-dialog="closeDialog"></ProductForm>
    </v-dialog>
    <v-row>
        <v-col cols="12">
            <UiParentCard title="Products" class="mt-6">
                <!--<v-text-field v-model="customsearch" append-inner-icon="mdi-magnify" label="Search (UPPER CASE ONLY)"
                    single-line hide-details class="mb-5" />-->
                <v-card-title class="d-flex align-center"> 
                    <v-text-field v-model="filtrable" prepend-inner-icon="mdi-magnify" density="compact" label="Search Products"
                        single-line flat hide-details variant="solo-filled">
                    </v-text-field>

                    <v-spacer></v-spacer>

                    <v-btn color="primary" flat class="ml-auto" @click="createProduct()">
                        <v-icon class="mr-2">mdi-account-multiple-plus</v-icon>New Product
                    </v-btn>
                </v-card-title>
                <v-data-table items-per-page="10" :headers="productHeaders" :items="getProducts" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md" @row:click="viewSelectedProduct">
                    <template v-slot:item.productIDImage="{ item }">
                        <div class="p-2">
                            <!--<v-img src="@/assets/images/profile/avatar.jpg" height="100px"></v-img>-->
                            <img src="@/assets/images/profile/user-7.jpg" width="45px" class="rounded-circle img-fluid" alt="Julia" />
                        </div>
                    </template>
                    <template #item.productStartDate="{ item }">
                        {{ $formatDate(item.productStartDate) }}
                    </template>
                    <template #item.productUmbrellaType="{ item }">
                        {{ item.productType || $formatProductType(item.productUmbrellaType) }}
                    </template>
                    <template v-slot:item.actions="{ item }">
                        <v-tooltip text="View">
                            <template v-slot:activator="{ props }">
                                <v-btn icon flat v-bind="props"
                                    ><EyeIcon stroke-width="1.5" size="20" class="text-primary"
                                /></v-btn>
                            </template>
                        </v-tooltip>
                        <!-- <v-tooltip text="Delete">
                            <template v-slot:activator="{ props }">
                                <v-btn icon flat @click="deleteSelectedProduct(item)" v-bind="props"
                                    ><TrashIcon stroke-width="1.5" size="20" class="text-error"
                                /></v-btn>
                            </template>
                        </v-tooltip> -->
                    </template>
                </v-data-table>
            </UiParentCard>
        </v-col>
    </v-row>
    <v-snackbar :timeout="2000" rounded="md" color="success" class="mt-n3" v-model="showSnackbar" elevation="0">
        <div class="d-flex gap-2">
            <CircleCheckIcon size="22" />
            <div class="">
                <h5 class="text-body-1">Product Saved Successfully.</h5>
            </div>
        </div>
        <template v-slot:actions>
            <v-btn variant="text" @click="showSnackbar = false"> <XIcon /> </v-btn>
        </template>
    </v-snackbar>
</template>
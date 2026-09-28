<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useProductsStore } from '@/stores/products/Product';
import { useClientStore } from '@/stores/clients/Client';
import { useOrganizationsStore } from '@/stores/organizations/Organization';
import type { product } from '@/types/products/Product';
import type { client } from '@/types/clients/Client';
import type { organization } from '@/types/organizations/Organization';

const router = useRouter();
const productStore = useProductsStore();
const clientStore = useClientStore();
const organizationStore = useOrganizationsStore();

const product = ref<product | null>(null);
const operation = ref<string | null>(null);
const effectiveDate = ref('');
const client = ref<client | null>(null);
const accessGroup = ref<organization | null>(null);
const formError = ref('');

const operations = [
    { title: 'New quotation', value: 'new' }
];

const products = computed(() => productStore.products || []);
const clients = computed(() => clientStore.clients || []);
const accessGroups = computed(() => organizationStore.organizations || []);

function clientLabel(item: client) {
    return [item.clientOtherNames, item.clientName].filter(Boolean).join(' ').trim() || item.clientCode;
}

onMounted(() => {
    productStore.fetchAllProducts();
    clientStore.fetchAllClients('P');
    organizationStore.fetchAllOrganizations();
});

function clearForm() {
    product.value = null;
    operation.value = null;
    effectiveDate.value = '';
    client.value = null;
    accessGroup.value = null;
    formError.value = '';
}

function next() {
    if (!product.value || !operation.value || !effectiveDate.value || !client.value || !accessGroup.value) {
        formError.value = 'Choose a product, operation, date, client and access group.';
        return;
    }
    formError.value = '';
    router.push({
        name: 'CalculateQuote',
        query: {
            productCode: product.value.productCode,
            operation: operation.value,
            effectiveDate: effectiveDate.value,
            clientCode: client.value.clientCode,
            surname: client.value.clientName || '',
            otherNames: client.value.clientOtherNames || '',
            email: client.value.clientEmail || '',
            accessGroup: accessGroup.value.orgCode
        }
    });
}
</script>

<template>
    <div class="page">
        <header class="intro">
            <p class="eyebrow">Quotations</p>
            <h1>Select a quotation transaction</h1>
            <p>Choose the product, client and date, then continue.</p>
        </header>

        <section class="txn">
            <p v-if="formError" class="form-error">{{ formError }}</p>
            <div class="fields">
                <label>
                    <span>Product</span>
                    <v-autocomplete
                        v-model="product"
                        :items="products"
                        item-title="productDesc"
                        item-value="productCode"
                        return-object
                        variant="outlined"
                        density="compact"
                        hide-details
                        placeholder="Select product"
                    />
                </label>
                <label>
                    <span>Operation type</span>
                    <v-select
                        v-model="operation"
                        :items="operations"
                        item-title="title"
                        item-value="value"
                        variant="outlined"
                        density="compact"
                        hide-details
                        placeholder="Select operation"
                    />
                </label>
                <label>
                    <span>Effective date</span>
                    <v-text-field
                        v-model="effectiveDate"
                        type="date"
                        variant="outlined"
                        density="compact"
                        hide-details
                    />
                </label>
                <label>
                    <span>Client</span>
                    <v-autocomplete
                        v-model="client"
                        :items="clients"
                        :item-title="clientLabel"
                        item-value="clientCode"
                        return-object
                        variant="outlined"
                        density="compact"
                        hide-details
                        placeholder="Select client"
                    />
                </label>
                <label>
                    <span>Access group</span>
                    <v-autocomplete
                        v-model="accessGroup"
                        :items="accessGroups"
                        item-title="orgName"
                        item-value="orgCode"
                        return-object
                        variant="outlined"
                        density="compact"
                        hide-details
                        placeholder="Select access group"
                    />
                </label>
            </div>
            <div class="actions">
                <v-btn class="next" flat @click="next">Next</v-btn>
                <v-btn class="cancel" variant="outlined" @click="clearForm">Cancel</v-btn>
            </div>
        </section>
    </div>
</template>

<style scoped>
.page {
    max-width: 760px;
    margin: 4px 0 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.eyebrow {
    margin: 0 0 4px;
    color: #b4501a;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
}

.intro h1 {
    margin: 0;
    color: #1b1838;
    font-family: Outfit, Figtree, sans-serif;
    font-size: 24px;
    font-weight: 600;
    letter-spacing: -0.02em;
}

.intro p:last-child {
    margin: 4px 0 0;
    color: #5c5877;
    font-size: 14px;
}

.txn {
    padding: 18px 20px 16px;
    border: 1px solid #e2dfee;
    border-radius: 14px;
    background: #fff;
    box-shadow: 0 1px 2px rgba(31, 26, 77, 0.04), 0 8px 20px rgba(31, 26, 77, 0.05);
}

.form-error {
    margin: 0 0 12px;
    color: #b4501a;
    font-size: 13px;
}

.fields {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px 16px;
}

.fields label:first-child {
    grid-column: auto;
}

.fields label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
}

.fields span {
    color: #1b1838;
    font-size: 13px;
    font-weight: 600;
}

.actions {
    display: flex;
    gap: 10px;
    margin-top: 16px;
}

.next {
    background: #e87027 !important;
    color: #1b1638 !important;
    min-width: 92px;
    height: 36px;
    font-weight: 700;
    border-radius: 8px;
}

.cancel {
    border-color: #e2dfee !important;
    color: #1b1838 !important;
    min-width: 92px;
    height: 36px;
    font-weight: 600;
    border-radius: 8px;
}

@media (max-width: 800px) {
    .fields {
        grid-template-columns: 1fr;
    }

    .fields label:first-child {
        grid-column: auto;
    }

    .txn {
        padding: 22px 18px;
    }
}
</style>

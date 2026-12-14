import { defineStore } from 'pinia';
// project imports
import axios from '@/utils/axios';
import type { product, productTerm, productOption, productBenefitScheme, productPayout } from '@/types/products/Product.ts';
import { mergeProductCatalog } from '@/stores/products/productCatalog';

interface productType {
    products: product[];
    selectedProduct: product[];
    selectedProductTerms: productTerm[];
    selectedProductBenefits: productBenefitScheme[];
    selectedProductOptions: productOption[];
    selectedProductPayouts: productPayout[];
}

const baseUrl = `${import.meta.env.VITE_API_URL}/products`;

function productList(result: PromiseSettledResult<{ data?: { data?: product[] } | product[] }>) {
    if (result.status !== 'fulfilled') return [];
    const body = result.value?.data;
    if (Array.isArray(body)) return body;
    if (Array.isArray(body?.data)) return body.data;
    return [];
}

export const useProductsStore = defineStore({
    id: 'product',

    state: (): productType => ({
        products: mergeProductCatalog([], []),
        selectedProduct: [],
        selectedProductTerms: [],
        selectedProductBenefits: [],
        selectedProductOptions: [],
        selectedProductPayouts: []
    }),
    getters: {
        // Get Post from Getters
        getProducts(state) {
            return state.products;
        }
    },
    actions: {
        // Fetch Quotes from action
        async fetchAllProducts() {
            if (!this.products.length) {
                this.products = mergeProductCatalog([], []);
            }

            const [pensResult, allResult] = await Promise.allSettled([
                axios.get(`${baseUrl}/findPensAnnProducts`),
                axios.get(`${baseUrl}/findAllProducts`)
            ]);

            const pens = productList(pensResult);
            const all = productList(allResult);
            if (!pens.length && !all.length) return;

            this.products = mergeProductCatalog(pens, all);
        },
        async fetchProductDetails(productCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findProductDetails?productCode=${productCode}`);
                this.selectedProduct = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchProductTerms(productCode: string, optionCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findProductTerms?productCode=${productCode}&optionCode=${optionCode}`);
                this.selectedProductTerms = response.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchProductPayouts(productCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findProductPayouts?productCode=${productCode}`);
                this.selectedProductPayouts = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchProductBenefits(productCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findProductBenefits?productCode=${productCode}`);
                this.selectedProductBenefits = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchProductOptions(productCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findProductOptions?productCode=${productCode}`);
                this.selectedProductOptions = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        setProductData(data: any) {
            this.selectedProduct = data;  // Update the data in the store
        }
    }
});

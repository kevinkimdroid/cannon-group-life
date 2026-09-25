import { defineStore } from 'pinia';
// project imports
import axios from '@/utils/axios';
import type { product, productTerm, productOption, productBenefitScheme, productPayout } from '@/types/products/Product.ts';

interface productType {
    products: product[];
    selectedProduct: product[];
    selectedProductTerms: productTerm[];
    selectedProductBenefits: productBenefitScheme[];
    selectedProductOptions: productOption[];
    selectedProductPayouts: productPayout[];
}

const baseUrl = `${import.meta.env.VITE_API_URL}/products`;

export const useProductsStore = defineStore({
    id: 'product',

    state: (): productType => ({
        products: [],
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
            try {
                const data = await axios.get(`${baseUrl}/findPensAnnProducts`);
                this.products = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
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

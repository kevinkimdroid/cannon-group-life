<script setup lang="ts">
import { ref } from 'vue';
import { useAuthStore } from '@/stores/sys-auth/authenticate';
import { Form } from 'vee-validate';

const valid = ref(false);
const agentShtDesc = ref('');

function validate(values: any, { setErrors }: any) {
    const authStore = useAuthStore();

    // Manual validation check before proceeding
    // if (!email.value || !/.+@.+\..+/.test(email.value)) {
    //     setErrors({ email: 'E-mail is invalid or empty' });
    //     return Promise.reject(); // prevent the call
    // }

    return authStore.forgotPassword(agentShtDesc.value).catch((error) => setErrors({ apiError: error }));
}
</script>
<template>
    <Form @submit="validate" v-slot="{ errors, isSubmitting }" class="mt-3 forgot-form">
        <div v-if="errors.apiError" class="mt-2">
            <v-alert color="error" variant="tonal" class="mb-4">
                <template v-slot:prepend>
                    <v-icon class="text-24">mdi-alert-circle-outline</v-icon>
                </template>
                <div>{{ errors.apiError }}</div>
            </v-alert>
        </div>
        <v-label class="text-subtitle-2 font-weight-medium pb-2 label-text">Username</v-label>
        <VTextField
            v-model="agentShtDesc"
            required
            hide-details="auto"
            variant="outlined"
            density="comfortable"
            prepend-inner-icon="mdi-account-outline"
            placeholder="Enter username"
            class="mb-4"
        />
        <v-btn size="large" :loading="isSubmitting" color="primary" :disabled="valid" block type="submit" flat class="reset-btn">Send Reset Link</v-btn>
    </Form>
</template>

<style scoped>
.label-text {
    color: #203457;
    font-size: 12.5px;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    font-weight: 600;
}

.forgot-form :deep(.v-field) {
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.92);
    min-height: 58px;
}

.forgot-form :deep(.v-field--variant-outlined .v-field__outline) {
    color: #c3d3ee;
}

.forgot-form :deep(.v-field--focused .v-field__outline) {
    color: #2563eb;
}

.forgot-form :deep(.v-field input) {
    color: #0f172a;
    font-size: 1.04rem;
    font-weight: 500;
}

.forgot-form :deep(.v-field input::placeholder) {
    color: #64748b;
    opacity: 1;
}

.forgot-form :deep(.v-field__prepend-inner .v-icon) {
    color: #6a86b8;
}

.reset-btn {
    min-height: 56px;
    letter-spacing: 0.02em;
    font-weight: 700;
    border-radius: 10px;
    font-size: 1.05rem;
    background: linear-gradient(90deg, #0f4fb2 0%, #3b82f6 100%) !important;
    box-shadow: 0 10px 20px rgba(37, 99, 235, 0.28);
}
</style>

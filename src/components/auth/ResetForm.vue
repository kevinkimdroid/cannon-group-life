<script setup lang="ts">
import { ref } from 'vue';
import Logo from '@/layouts/full/logo/Logo.vue';
import { useAuthStore } from '@/stores/sys-auth/authenticate';
import { Form } from 'vee-validate';

const valid = ref(false);
const agentCode = ref('');
const resetCode = ref('');
const password = ref('');
const showPassword = ref(false);
const confirmPassword = ref('');
const agentCodeRules = ref([(v: string) => !!v || 'Username is required']);

function validate(values: any, { setErrors }: any) {
    const authStore = useAuthStore();

    return authStore.resetPassword(agentCode.value, resetCode.value, password.value).catch((error) => setErrors({ apiError: error }));
}
</script>
<template>
    <Form @submit="validate" v-slot="{ errors, isSubmitting }" class="mt-5">
        <div v-if="errors.apiError" class="mt-2">
            <v-alert color="error" variant="tonal" class="mb-4">
                <template v-slot:prepend>
                    <v-icon class="text-24">mdi-alert-circle-outline</v-icon>
                </template>
                <div>{{ errors.apiError }}</div>
            </v-alert>
        </div>
        <v-label class="text-subtitle-1 font-weight-medium pb-2 text-lightText">Username</v-label>
        <VTextField
            v-model="agentCode"
            :rules="agentCodeRules"
            class="mb-5"
            required
            hide-details="auto"
            placeholder="Enter Username"
        ></VTextField>
        <v-label class="text-subtitle-1 font-weight-medium pb-2 text-lightText">Reset Code</v-label>
        <VTextField 
            v-model="resetCode" 
            class="mb-5"
            hide-details="auto" 
            required 
        ></VTextField>
        <v-label class="text-subtitle-1 font-weight-medium pb-2 text-lightText">Password</v-label>
        <VTextField 
            v-model="password" 
            class="mb-5"
            :type="showPassword ? 'text' : 'password'"
            :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
            @click:append-inner="showPassword = !showPassword" 
            hide-details="auto"
            required 
        ></VTextField>
        <v-label class="text-subtitle-1 font-weight-medium pb-2 text-lightText">Confirm Password</v-label>
        <VTextField
            v-model="confirmPassword" 
            class="mb-5"
            :type="showPassword ? 'text' : 'password'"
            :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
            @click:append-inner="showPassword = !showPassword" 
            hide-details="auto"
            required
        ></VTextField>
        <v-btn size="large" :loading="isSubmitting" color="primary" :disabled="valid" block type="submit" flat>Reset Password</v-btn>
    </Form>
</template>

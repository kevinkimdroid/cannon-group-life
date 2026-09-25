<script setup lang="ts">
import { ref } from 'vue';
//import { useAuthStore } from '@/stores/auth';
import { useAuthStore } from '@/stores/sys-auth/authenticate';
import { Form } from 'vee-validate';

const valid = ref(false);
const password = ref('');
const showPassword = ref(false);
const username = ref('');
const rememberMe = ref(true);

function validate(_values: any, { setErrors }: any) {
    if (!username.value || !password.value) {
        setErrors({
            username: !username.value ? 'Username is required' : undefined,
            password: !password.value ? 'Password is required' : undefined
        });
        return;
    }

    const authStore = useAuthStore();
    return authStore.login(username.value, password.value).catch((error) => setErrors({ apiError: error }));
}
</script>

<template>
    <Form @submit="validate" v-slot="{ errors, isSubmitting }" class="mt-3 login-form">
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
            v-model="username"
            :error-messages="errors.username"
            class="mb-4"
            hide-details="auto"
            variant="outlined"
            density="comfortable"
            prepend-inner-icon="mdi-account-outline"
            placeholder="Enter username"
        ></VTextField>
        <v-label class="text-subtitle-2 font-weight-medium pb-2 label-text">Password</v-label>
        <VTextField
            v-model="password"
            :error-messages="errors.password"
            hide-details="auto"
            variant="outlined"
            density="comfortable"
            :type="showPassword ? 'text' : 'password'"
            :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
            prepend-inner-icon="mdi-lock-outline"
            @click:append-inner="showPassword = !showPassword" 
            class="pwdInput"
            placeholder="Enter password"
        ></VTextField>
        <div class="form-meta-row d-flex flex-wrap align-center my-4">
            <v-checkbox v-model="rememberMe" hide-details density="compact" color="primary" class="remember-box">
                <template v-slot:label>
                    <span class="remember-label">Remember me</span>
                </template>
            </v-checkbox>
            <div class="ml-sm-auto">
                <RouterLink to="/auth/forgot-password" class="text-primary text-decoration-none text-body-2 opacity-1 font-weight-medium forgot-link"
                    >Forgot Password ?</RouterLink
                >
            </div>
        </div>
        <v-btn class="login-btn" size="large" :loading="isSubmitting" color="primary" :disabled="valid" block type="submit" flat>
            Sign In
        </v-btn>
    </Form>
</template>

<style scoped>
.label-text {
    color: #203457;
    font-size: clamp(11px, 0.8vw, 12.5px);
    letter-spacing: 0.03em;
    text-transform: uppercase;
    font-weight: 600;
}

.login-form {
    background: transparent;
    border: 0;
    border-radius: 0;
    padding: 0;
}

.login-form :deep(.v-field) {
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.92);
    min-height: clamp(48px, 3.8vw, 58px);
}

.login-form :deep(.v-field--variant-outlined .v-field__outline) {
    color: #c3d3ee;
}

.login-form :deep(.v-field--focused .v-field__outline) {
    color: #2563eb;
}

.login-form :deep(.v-field input) {
    color: #0f172a;
    font-size: clamp(0.92rem, 1.1vw, 1.04rem);
    font-weight: 500;
}

.login-form :deep(.v-field input::placeholder) {
    color: #64748b;
    opacity: 1;
}

.login-form :deep(.v-field__prepend-inner .v-icon),
.login-form :deep(.v-field__append-inner .v-icon) {
    color: #6a86b8;
}

.login-btn {
    min-height: clamp(48px, 3.6vw, 56px);
    letter-spacing: 0.02em;
    font-weight: 700;
    border-radius: 8px;
    font-size: clamp(0.98rem, 1.25vw, 1.1rem);
    background: linear-gradient(90deg, #0f4fb2 0%, #3b82f6 100%) !important;
    box-shadow: 0 10px 20px rgba(37, 99, 235, 0.28);
}

.forgot-link {
    color: #2563eb !important;
    font-size: clamp(0.82rem, 0.95vw, 0.9rem);
}

.remember-label {
    color: #334155;
    font-size: clamp(0.8rem, 0.95vw, 0.88rem);
}

.remember-box {
    margin-left: -8px;
}

.login-form :deep(.v-selection-control__input > .v-icon) {
    color: #2563eb;
}

@media (max-width: 599px) {
    .form-meta-row {
        row-gap: 8px;
    }

    .remember-box {
        margin-left: -4px;
    }

    .form-meta-row > .ml-sm-auto {
        margin-left: 0 !important;
        width: 100%;
    }
}
</style>

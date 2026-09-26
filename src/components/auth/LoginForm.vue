<script setup lang="ts">
import { ref } from 'vue';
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
    <Form @submit="validate" v-slot="{ errors, isSubmitting }" class="login-form">
        <div v-if="errors.apiError" class="mt-2">
            <v-alert color="error" variant="tonal" class="mb-4">
                <template v-slot:prepend>
                    <v-icon class="text-24">mdi-alert-circle-outline</v-icon>
                </template>
                <div>{{ errors.apiError }}</div>
            </v-alert>
        </div>
        <v-label class="field-label">Username</v-label>
        <VTextField
            v-model="username"
            :error-messages="errors.username"
            class="mb-4"
            hide-details="auto"
            variant="outlined"
            density="comfortable"
            prepend-inner-icon="mdi-account-outline"
            placeholder="Enter your username"
        ></VTextField>
        <v-label class="field-label">Password</v-label>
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
            placeholder="Enter your password"
        ></VTextField>
        <div class="form-meta d-flex align-center">
            <v-checkbox v-model="rememberMe" hide-details density="compact" color="primary" class="remember-box">
                <template v-slot:label>
                    <span class="remember-label">Keep me signed in</span>
                </template>
            </v-checkbox>
            <RouterLink to="/auth/forgot-password" class="forgot-link">Forgot password?</RouterLink>
        </div>
        <v-btn class="login-btn" size="large" :loading="isSubmitting" color="primary" :disabled="valid" block type="submit" flat>
            Sign in
        </v-btn>
    </Form>
</template>

<style scoped>
.field-label {
    display: block;
    color: #4a4560;
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 6px;
}

.login-form :deep(.v-field) {
    border-radius: 10px;
    background: #f8f7fc;
    min-height: 48px;
}

.login-form :deep(.v-field--variant-outlined .v-field__outline) {
    color: #d5d5d5;
}

.login-form :deep(.v-field--focused .v-field__outline) {
    color: #352e74;
}

.login-form :deep(.v-field input) {
    color: #2a2448;
    font-size: 15px;
}

.login-form :deep(.v-field input::placeholder) {
    color: #9a95a8;
    opacity: 1;
}

.login-form :deep(.v-field__prepend-inner .v-icon),
.login-form :deep(.v-field__append-inner .v-icon) {
    color: #8d879c;
    opacity: 1;
}

.form-meta {
    margin: 8px 0 18px;
}

.remember-box {
    margin-left: -6px;
}

.remember-label {
    color: #4a4560;
    font-size: 13px;
}

.forgot-link {
    margin-left: auto;
    color: #352e74;
    font-size: 13px;
    font-weight: 600;
    text-decoration: none;
}

.forgot-link:hover {
    text-decoration: underline;
}

.login-btn {
    min-height: 48px;
    border-radius: 10px;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.01em;
    text-transform: none;
    background: linear-gradient(90deg, #352e74 0%, #4a3f92 100%) !important;
    color: #ffffff !important;
    box-shadow: 0 10px 18px rgba(53, 46, 116, 0.28);
}

.login-btn:hover {
    background: #2a2460 !important;
}

.login-form :deep(.v-selection-control__input > .v-icon) {
    color: #352e74;
}

@media (max-width: 599px) {
    .form-meta {
        flex-wrap: wrap;
        row-gap: 4px;
    }

    .forgot-link {
        margin-left: 0;
        width: 100%;
        padding-left: 8px;
    }
}
</style>

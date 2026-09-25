<script setup lang="ts">
import ResetPassword from '@/components/auth/ForgotForm.vue';
import geminialogo from '@/assets/images/logos/geminia-logo.png';
</script>

<template>
    <div class="auth-page pa-0">
        <v-row class="h-100vh mh-100 auth ma-0 auth-shell">
            <v-col cols="12" lg="6" xl="7" class="hero-panel d-none d-lg-flex">
                <div class="hero-content">
                    <p class="hero-tag">Geminia Pension Portal</p>
                    <h1 class="hero-title">Reset access, continue operations.</h1>
                    <p class="hero-subtitle">Recover your account securely and get back to managing pension members, contributions and benefits.</p>
                </div>
            </v-col>
            <v-col cols="12" lg="6" xl="5" class="signin-panel d-flex align-center justify-center">
                <div class="signin-card w-100">
                    <div class="panel-top-link">Account Recovery</div>
                    <div class="img-responsive d-flex justify-content-center mb-4">
                        <img :src="geminialogo" alt="geminia life" height="58" class="d-block mx-auto" />
                    </div>
                    <h2 class="signin-title text-h5 font-weight-bold mb-1">Forgot your password?</h2>
                    <p class="signin-helper text-body-2 mb-6">Enter your username and we will help you reset your access.</p>
                    <ResetPassword />
                    <v-btn size="large" variant="tonal" color="primary" to="/auth/login" block class="mt-4 back-btn">Back to Login</v-btn>
                    <div class="powered-text text-caption mt-8">
                        Powered by <a href="https://agilecraft.co.ke" target="_blank" rel="noopener">AgileCraft Technologies</a> © 2015 - {{ new Date().getFullYear() }}.
                    </div>
                </div>
            </v-col>
        </v-row>
    </div>
</template>

<style scoped>
.auth-page {
    background:
        radial-gradient(1200px 640px at 12% -8%, rgba(37, 99, 235, 0.08), transparent 58%),
        linear-gradient(135deg, #eef3fb 0%, #ebf1fb 44%, #f8fafe 100%);
    font-family: "Futura", "Trebuchet MS", Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
    text-rendering: geometricPrecision;
}

.auth-shell {
    overflow: hidden;
}

.hero-panel {
    background-image: url('/assets/images/auth-bg.jpg');
    background-size: cover;
    background-position: center;
    position: relative;
    align-items: flex-end;
    padding: 56px;
    color: #ffffff;
}

.hero-content {
    position: relative;
    z-index: 1;
    max-width: 580px;
    background: rgba(7, 20, 58, 0.58);
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 14px;
    padding: 18px 20px;
    backdrop-filter: blur(1px);
}

.hero-tag {
    font-size: 12px;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    margin-bottom: 10px;
    opacity: 0.94;
    font-weight: 700;
}

.hero-title {
    font-size: 44px;
    line-height: 1.08;
    margin-bottom: 12px;
    text-wrap: balance;
    max-width: 560px;
}

.hero-subtitle {
    font-size: 18px;
    line-height: 1.45;
    margin-bottom: 0;
    max-width: 560px;
    opacity: 0.93;
    font-weight: 500;
}

.signin-panel {
    background:
        radial-gradient(560px 340px at 20% 10%, rgba(66, 153, 225, 0.2), transparent 65%),
        radial-gradient(420px 300px at 90% 85%, rgba(79, 70, 229, 0.16), transparent 70%),
        linear-gradient(145deg, #eef4ff 0%, #e4edfb 100%);
    padding: 52px 44px;
    position: relative;
    overflow: hidden;
}

.signin-card {
    max-width: 500px;
    background: rgba(255, 255, 255, 0.78);
    backdrop-filter: blur(6px);
    border-radius: 20px;
    padding: 34px 30px 26px;
    border: 1px solid rgba(186, 206, 238, 0.8);
    box-shadow: 0 18px 34px rgba(15, 23, 42, 0.12);
    position: relative;
    z-index: 2;
}

.panel-top-link {
    color: #2f4f84;
    text-align: right;
    font-size: 0.82rem;
    font-weight: 600;
    letter-spacing: 0.02em;
    margin-bottom: 22px;
}

.signin-title {
    line-height: 1.2;
    color: #0f1b34;
    font-size: 2.1rem !important;
    letter-spacing: -0.02em;
    text-align: center;
}

.signin-helper {
    color: #475569;
    font-size: 1.02rem;
    line-height: 1.35;
    font-weight: 500;
    text-align: center;
}

.back-btn {
    min-height: 52px;
    font-weight: 600;
    border-radius: 10px;
}

.powered-text a {
    color: #2156b7;
    font-weight: 500;
    text-decoration: none;
}

.powered-text {
    color: #5b6f92;
    margin-top: 34px !important;
    text-align: center;
}

.powered-text a:hover {
    text-decoration: underline;
}

@media (max-width: 1264px) {
    .signin-panel {
        min-height: 100vh;
        padding: 28px 20px;
        background:
            radial-gradient(500px 320px at 20% 10%, rgba(66, 153, 225, 0.2), transparent 65%),
            linear-gradient(145deg, #eef4ff 0%, #e4edfb 100%);
    }

    .signin-card {
        max-width: 520px;
        width: 100%;
        padding: 28px 22px 22px;
    }
}
</style>

<script setup lang="ts">
import LoginForm from '@/components/auth/LoginForm.vue';
import geminialogo from '@/assets/images/logos/geminia-logo.png';
</script>

<template>
    <div class="auth-page pa-0">
        <v-row class="auth ma-0 auth-shell">
            <v-col cols="12" lg="6" xl="7" class="hero-panel d-none d-lg-flex">
                <div class="hero-overlay"></div>
                <div class="hero-content">
                    <p class="hero-tag">Geminia Pension Portal</p>
                    <h1 class="hero-title">Pension operations made simple.</h1>
                    <p class="hero-subtitle">Manage members, contributions, benefits and claims in one secure portal.</p>
                </div>
            </v-col>
            <v-col cols="12" lg="6" xl="5" class="signin-panel d-flex justify-center">
                <div class="signin-card w-100">
                    <div class="panel-top-link">Secure Staff Access</div>
                    <div class="img-responsive d-flex justify-content-center mb-4">
                        <img :src="geminialogo" alt="geminia life" height="58" class="d-block mx-auto" />
                    </div>
                    <h2 class="signin-title text-h5 font-weight-bold mb-1">Geminia Pension Portal</h2>
                    <div class="signin-helper text-body-2 mb-6">Sign in to continue to your workspace</div>
                    <LoginForm />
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
    min-height: 100vh;
    overflow-x: hidden;
    background:
        radial-gradient(1200px 640px at 12% -8%, rgba(37, 99, 235, 0.08), transparent 58%),
        linear-gradient(135deg, #eef3fb 0%, #ebf1fb 44%, #f8fafe 100%);
    font-family: "Futura", "Trebuchet MS", Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
}

.auth-shell {
    min-height: 100vh;
    align-items: stretch;
}

.hero-panel {
    background-image:
        url('/assets/images/auth-bg.jpg');
    background-size: cover;
    background-position: center;
    position: relative;
    align-items: flex-end;
    padding: clamp(24px, 5vw, 56px);
    color: #ffffff;
}

.hero-overlay {
    position: absolute;
    inset: 0;
    background: none;
}

.hero-content {
    position: relative;
    z-index: 1;
    max-width: min(580px, 100%);
    background: rgba(7, 20, 58, 0.58);
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 14px;
    padding: clamp(14px, 2vw, 20px);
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
    font-size: clamp(2rem, 3.2vw, 2.75rem);
    line-height: 1.08;
    margin-bottom: 12px;
    text-wrap: balance;
    max-width: 560px;
    text-shadow: 0 6px 20px rgba(1, 8, 27, 0.45);
}

.hero-subtitle {
    font-size: clamp(1rem, 1.45vw, 1.125rem);
    line-height: 1.45;
    margin-bottom: 0;
    max-width: 560px;
    opacity: 0.93;
    font-weight: 500;
    text-shadow: 0 4px 14px rgba(1, 8, 27, 0.35);
}

.signin-panel {
    background:
        radial-gradient(560px 340px at 20% 10%, rgba(66, 153, 225, 0.2), transparent 65%),
        radial-gradient(420px 300px at 90% 85%, rgba(79, 70, 229, 0.16), transparent 70%),
        linear-gradient(145deg, #eef4ff 0%, #e4edfb 100%);
    padding: 32px 24px;
    position: relative;
    overflow: visible;
    align-items: center;
}

.signin-card {
    width: 100%;
    max-width: 520px;
    background: rgba(255, 255, 255, 0.92);
    border-radius: 20px;
    padding: 30px 28px 24px;
    border: 1px solid rgba(186, 206, 238, 0.8);
    box-shadow: 0 18px 34px rgba(15, 23, 42, 0.12);
    position: relative;
    z-index: 2;
    margin: 0;
}

.img-responsive img {
    max-width: min(190px, 62%);
    height: auto;
}

.panel-top-link {
    color: #2f4f84;
    text-align: right;
    font-size: 0.82rem;
    font-weight: 600;
    letter-spacing: 0.02em;
    margin-bottom: clamp(12px, 2vw, 22px);
}

.signin-title {
    line-height: 1.2;
    color: #0f1b34;
    font-size: clamp(1.65rem, 2.5vw, 2.1rem) !important;
    letter-spacing: -0.02em;
    text-align: center;
}

.signin-subtitle {
    color: #1f2937;
    font-weight: 600;
    font-size: 1.1rem;
}

.signin-helper {
    color: #475569;
    font-size: clamp(0.95rem, 1.2vw, 1.02rem);
    line-height: 1.35;
    font-weight: 500;
    text-align: center;
}

.auth-page :deep(.v-btn),
.auth-page :deep(.v-field__input),
.auth-page :deep(.v-label),
.auth-page :deep(.v-card),
.auth-page :deep(.v-alert) {
    font-family: "Futura", "Trebuchet MS", Arial, sans-serif;
}

.powered-text a {
    color: #2156b7;
    font-weight: 500;
    text-decoration: none;
}

.powered-text {
    color: #5b6f92;
    margin-top: clamp(20px, 3vw, 34px) !important;
    text-align: center;
}

.powered-text a:hover {
    text-decoration: underline;
}

@media (min-width: 1265px) {
    .hero-panel,
    .signin-panel {
        min-height: 100vh;
    }
}

@media (max-width: 1264px) {
    .signin-panel {
        padding: 24px 16px 28px;
        background:
            radial-gradient(500px 320px at 20% 10%, rgba(66, 153, 225, 0.2), transparent 65%),
            linear-gradient(145deg, #eef4ff 0%, #e4edfb 100%);
        align-items: flex-start;
    }

    .signin-card {
        max-width: 520px;
        width: 100%;
        padding: 28px 22px 22px;
    }
}

@media (min-width: 1265px) and (max-height: 840px) {
    .signin-panel {
        align-items: flex-start;
        padding-top: 24px;
        padding-bottom: 24px;
    }
}

@media (max-width: 599px) {
    .signin-card {
        border-radius: 14px;
        box-shadow: 0 12px 24px rgba(15, 23, 42, 0.1);
    }

    .signin-title {
        letter-spacing: -0.01em;
    }

    .panel-top-link {
        text-align: center;
    }
}
</style>

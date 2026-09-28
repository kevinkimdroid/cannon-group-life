<script setup lang="ts">
import ResetPassword from '@/components/auth/ForgotForm.vue';
import cannonLogo from '@/assets/images/logos/cannon-logo.png';
</script>

<template>
    <div class="agile-login">
        <section class="agile-visual">
            <img src="/assets/images/cannon-login.jpg" alt="" class="agile-visual-image" />
            <div class="agile-visual-shade"></div>
            <div class="agile-visual-copy">
                <p class="agile-kicker">Account recovery</p>
                <h2>Cannon Group Life and Pension</h2>
                <ul>
                    <li>Enter the username on your staff account</li>
                    <li>We send a reset link to your email</li>
                    <li>Choose a new password and sign in</li>
                </ul>
            </div>
        </section>

        <section class="agile-panel">
            <span class="orb orb-navy"></span>
            <span class="orb orb-orange"></span>
            <div class="agile-card">
                <div class="brand-stripe"></div>
                <img :src="cannonLogo" alt="Cannon Group Life and Pension" class="agile-logo" />
                <h1 class="agile-title">Forgot password?</h1>
                <p class="agile-subtitle">Enter your username and we will send a reset link.</p>
                <ResetPassword />
                <v-btn size="large" variant="outlined" color="primary" to="/auth/login" block class="mt-4 back-btn">Back to sign in</v-btn>
                <p class="agile-powered">
                    Powered by
                    <a href="https://agilecraft.co.ke" target="_blank" rel="noopener">AgileCraft Technologies</a>
                    © 2015 - {{ new Date().getFullYear() }}.
                </p>
            </div>
        </section>
    </div>
</template>

<style scoped>
.agile-login {
    min-height: 100vh;
    display: flex;
    background: #f6f4fb;
    font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}

.agile-visual {
    position: relative;
    flex: 1.2 1 0;
    min-height: 100vh;
    overflow: hidden;
    display: none;
}

.agile-visual-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 18%;
    display: block;
}

.agile-visual-shade {
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(44, 38, 104, 0.18) 0%, rgba(44, 38, 104, 0.28) 42%, rgba(28, 22, 72, 0.88) 100%);
}

.agile-visual-copy {
    position: absolute;
    left: 40px;
    right: 48px;
    bottom: 44px;
    color: #ffffff;
    max-width: 520px;
}

.agile-kicker {
    margin: 0 0 10px;
    color: #ff3b3b;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
}

.agile-visual-copy h2 {
    margin: 0 0 18px;
    font-size: clamp(32px, 3vw, 46px);
    line-height: 1.08;
    font-weight: 700;
    letter-spacing: -0.03em;
}

.agile-visual-copy ul {
    margin: 0;
    padding: 0;
    list-style: none;
}

.agile-visual-copy li {
    position: relative;
    margin: 0 0 8px;
    padding-left: 18px;
    font-size: 15px;
}

.agile-visual-copy li::before {
    content: "";
    position: absolute;
    left: 0;
    top: 8px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #e87027;
}

.agile-panel {
    position: relative;
    flex: 0.9 1 460px;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    overflow: hidden;
    background:
        radial-gradient(420px 280px at 0% 0%, rgba(53, 46, 116, 0.16), transparent 70%),
        radial-gradient(380px 260px at 100% 100%, rgba(232, 112, 39, 0.2), transparent 72%),
        linear-gradient(165deg, #f7f5fc 0%, #fff8f3 100%);
    padding: 28px 20px;
}

.orb {
    position: absolute;
    pointer-events: none;
}

.orb-navy {
    width: 180px;
    height: 180px;
    border-radius: 50%;
    background: #352e74;
    top: -50px;
    right: -40px;
}

.orb-orange {
    width: 220px;
    height: 140px;
    border-radius: 80px 80px 24px 80px;
    background: #e87027;
    right: -30px;
    top: 48px;
    transform: rotate(18deg);
}

.agile-card {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 440px;
    background: rgba(255, 255, 255, 0.96);
    border-radius: 18px;
    padding: 28px 28px 22px;
    box-shadow: 0 24px 50px rgba(42, 36, 72, 0.14);
    overflow: hidden;
}

.brand-stripe {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    height: 6px;
    background: linear-gradient(90deg, #352e74 0 46%, #e87027 46% 78%, #fc0000 78% 100%);
}

.agile-logo {
    display: block;
    height: 84px;
    width: auto;
    margin: 8px auto 18px;
}

.agile-title {
    margin: 0;
    text-align: center;
    font-size: 30px;
    font-weight: 700;
    color: #2a2448;
}

.agile-subtitle {
    margin: 6px 0 18px;
    text-align: center;
    color: #6b657f;
    font-size: 14px;
}

.back-btn {
    min-height: 46px;
    border-radius: 10px;
    text-transform: none;
    font-weight: 600;
}

.agile-powered {
    margin: 16px 0 0;
    text-align: center;
    color: #8a849c;
    font-size: 12px;
}

.agile-powered a {
    color: #352e74;
    text-decoration: none;
    font-weight: 600;
}

@media (min-width: 960px) {
    .agile-visual {
        display: block;
    }
}

@media (max-width: 959px) {
    .agile-panel {
        background:
            linear-gradient(180deg, rgba(28, 22, 72, 0.55), rgba(28, 22, 72, 0.72)),
            url('/assets/images/cannon-login.jpg') center 18% / cover no-repeat;
    }

    .orb {
        display: none;
    }
}
</style>

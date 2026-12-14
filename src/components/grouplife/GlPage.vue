<script setup lang="ts">
// Page frame for every Group Life screen: breadcrumb trail, title, status flow and a toast host.
import GlFlow from './GlFlow.vue';
import { toastState } from '@/services/grouplife/toast';
import { audienceOk, glAuth, glSignedIn, OIDC_AUDIENCE, OIDC_ISSUER, signIn, signOut } from '@/services/grouplife/oidc';
import { useGlSession } from '@/services/grouplife/session';
import { GL_KEYCLOAK } from '@/services/grouplife/mode';

const session = useGlSession();
const providerHost = OIDC_ISSUER ? new URL(OIDC_ISSUER).host : '';

defineProps<{
    title: string;
    subtitle?: string;
    crumbs?: { title: string; to?: string }[];
    flow?: string;
    status?: string | null;
    loading?: boolean;
    error?: string | null;
}>();
</script>

<template>
    <div class="gl-page">
        <nav class="gl-crumbs">
            <router-link to="/grouplife">Group Life</router-link>
            <template v-for="c in crumbs || []" :key="c.title">
                <span>›</span>
                <router-link v-if="c.to" :to="c.to">{{ c.title }}</router-link>
                <strong v-else>{{ c.title }}</strong>
            </template>
        </nav>
        <header class="gl-page-h">
            <div>
                <h1>{{ title }}</h1>
                <p v-if="subtitle" class="gl-sub">{{ subtitle }}</p>
            </div>
            <div v-if="glSignedIn" class="gl-page-actions"><slot name="actions" /></div>
        </header>
        <!-- The Group Life API takes only tokens from its own identity provider, so each tab signs in to it. -->
        <div v-if="!glSignedIn" class="gl-signin">
            <v-icon icon="mdi-shield-account-outline" size="36" color="primary" />
            <div>
                <h2>Sign in to Group Life</h2>
                <p>
                    Group Life uses its own sign-in, separate from this app's login. You will be sent to the Group Life sign-in page ({{ providerHost }}) and brought back here.
                </p>
                <v-alert v-if="glAuth.error" type="warning" variant="tonal" density="compact" class="mb-3">{{ glAuth.error }}</v-alert>
                <v-btn color="primary" prepend-icon="mdi-login" @click="signIn()">Sign in to Group Life</v-btn>
            </div>
        </div>
        <template v-else>
            <div v-if="GL_KEYCLOAK" class="gl-who">
                <v-icon icon="mdi-account-circle-outline" size="16" />
                Signed in to Group Life as <strong>{{ session.name.value }}</strong>
                <span v-if="session.rolesKnown.value" class="gl-who-roles">· {{ session.roles.value.join(', ') }}</span>
                <a href="#" @click.prevent="signOut()">Sign out</a>
            </div>
            <v-alert v-if="!audienceOk" type="warning" variant="tonal" density="compact" class="mb-3">
                This sign-in's token is not issued for {{ OIDC_AUDIENCE }}, so the API will refuse it. Ask for the Group Life client's audience mapper to be set up in Keycloak.
            </v-alert>
            <GlFlow v-if="flow && status" :flow="flow" :status="status" class="mb-4" />
            <slot name="badges" />
            <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-3" />
            <v-alert v-if="error" type="error" variant="tonal" density="compact" class="mb-3">{{ error }}</v-alert>
            <slot />
        </template>
        <v-snackbar v-model="toastState.show" :color="toastState.color" timeout="5000" location="top right">{{ toastState.text }}</v-snackbar>
    </div>
</template>

<style>
.gl-signin {
    display: flex;
    gap: 16px;
    align-items: flex-start;
    border: 1px solid #d5deea;
    border-radius: 12px;
    background: #fff;
    padding: 24px;
    max-width: 640px;
}
.gl-signin h2 {
    margin: 0 0 6px;
    color: #1c2b4a;
    font-size: 17px;
}
.gl-signin p {
    margin: 0 0 14px;
    color: #5b6b82;
    font-size: 13.5px;
}
.gl-who {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12.5px;
    color: #5b6b82;
    margin-bottom: 12px;
}
.gl-who a {
    color: #1f4b99;
    margin-left: 6px;
}
.gl-who-roles {
    color: #8a96a8;
}
.gl-page {
    color: #1a2740;
    font-family: Figtree, Poppins, system-ui, sans-serif;
}
.gl-crumbs {
    display: flex;
    gap: 6px;
    font-size: 12.5px;
    color: #6b7a90;
    margin-bottom: 6px;
}
.gl-crumbs a {
    color: #1f4b99;
    text-decoration: none;
}
.gl-page-h {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    margin-bottom: 14px;
}
.gl-page-h h1 {
    margin: 0;
    color: #1c2b4a;
    font-size: 20px;
    font-weight: 700;
}
.gl-sub {
    margin: 2px 0 0;
    color: #5b6b82;
    font-size: 13px;
}
.gl-page-actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
}
.gl-sheet {
    background: #fff;
    border: 1px solid #d5deea;
    border-radius: 12px;
    padding: 16px 18px 18px;
    margin-bottom: 16px;
}
.gl-sheet-h {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-bottom: 10px;
    padding-bottom: 6px;
    border-bottom: 1px solid #e6ebf2;
}
.gl-sheet-h h2 {
    margin: 0;
    color: #8a5a12;
    font-size: 14px;
    font-weight: 700;
}
.gl-sheet-h .gl-hint {
    color: #6b7a90;
    font-size: 12px;
    font-weight: 400;
    margin-left: 8px;
}
.gl-facts {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 10px 18px;
    margin: 0;
}
.gl-facts div {
    display: flex;
    flex-direction: column;
}
.gl-facts dt {
    color: #6b7a90;
    font-size: 12px;
}
.gl-facts dd {
    margin: 0;
    font-weight: 600;
    font-size: 14px;
}
.gl-notice {
    font-size: 12px;
    color: #6b7a90;
}
.gl-num {
    text-align: right;
    font-variant-numeric: tabular-nums;
}
</style>

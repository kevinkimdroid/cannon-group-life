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
        <nav class="gl-crumbs" aria-label="Breadcrumb">
            <router-link to="/grouplife">Group Life</router-link>
            <template v-for="c in crumbs || []" :key="c.title">
                <span aria-hidden="true">/</span>
                <router-link v-if="c.to" :to="c.to">{{ c.title }}</router-link>
                <span v-else class="here">{{ c.title }}</span>
            </template>
            <span v-if="glSignedIn && GL_KEYCLOAK" class="gl-who">
                Signed in as <strong>{{ session.name.value }}</strong>
                <span v-if="session.rolesKnown.value" class="gl-who-roles">· {{ session.roles.value.join(', ') }}</span>
                <a href="#" @click.prevent="signOut()">Sign out</a>
            </span>
        </nav>
        <div class="gl-body">
            <header class="gl-page-h">
                <div>
                    <slot name="kicker" />
                    <h1>{{ title }}</h1>
                    <p v-if="subtitle" class="gl-sub">{{ subtitle }}</p>
                </div>
                <div v-if="glSignedIn" class="gl-page-actions"><slot name="actions" /></div>
            </header>
            <!-- The Group Life API takes only tokens from its own identity provider, so each tab signs in to it. -->
            <div v-if="!glSignedIn" class="gl-signin">
                <v-icon icon="mdi-shield-account-outline" size="32" color="primary" />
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
                <v-alert v-if="!audienceOk" type="warning" variant="tonal" density="compact">
                    This sign-in's token is not issued for {{ OIDC_AUDIENCE }}, so the API will refuse it. Ask for the Group Life client's audience mapper to be set up in Keycloak.
                </v-alert>
                <GlFlow v-if="flow && status" :flow="flow" :status="status" />
                <slot name="badges" />
                <v-progress-linear v-if="loading" indeterminate color="primary" />
                <v-alert v-if="error" type="error" variant="tonal" density="compact">{{ error }}</v-alert>
                <slot />
            </template>
        </div>
        <v-snackbar v-model="toastState.show" :color="toastState.color" timeout="5000" location="top right">{{ toastState.text }}</v-snackbar>
    </div>
</template>

<style>
/* Page frame from the design: white breadcrumb bar across the top, then a 1240px column. */
.gl-page {
    margin: -18px -18px 0;
}
@media (max-width: 767px) {
    .gl-page {
        margin: -12px -8px 0;
    }
}
.gl-crumbs {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    padding: 14px 32px;
    background: #fff;
    border-bottom: 1px solid #e1e5eb;
    font-size: 13px;
    color: #5b6473;
}
.gl-crumbs a {
    text-decoration: none;
}
.gl-crumbs a:hover {
    text-decoration: underline;
}
.gl-who {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 6px;
}
.gl-who a {
    margin-left: 6px;
}
.gl-who-roles {
    color: #8a93a3;
}
.gl-body {
    padding: 24px 32px 16px;
    max-width: 1240px;
    display: flex;
    flex-direction: column;
    gap: 18px;
}
@media (max-width: 767px) {
    .gl-crumbs,
    .gl-body {
        padding-left: 16px;
        padding-right: 16px;
    }
}
/* The column's gap spaces its blocks; drop per-block margins so gaps stay even. */
.gl-body > * {
    margin-top: 0 !important;
    margin-bottom: 0 !important;
}
.gl-page-h {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-end;
    gap: 12px;
}
.gl-page-h h1 {
    margin: 0;
    font-family: 'Space Grotesk', Inter, sans-serif;
    font-size: 28px;
    font-weight: 700;
    line-height: 1.2;
    color: #1b1f27;
}
.gl-kicker {
    display: block;
    font-size: 13px;
    color: #5b6473;
    margin-bottom: 6px;
}
.gl-sub {
    margin: 4px 0 0;
    color: #4f5868;
    font-size: 14px;
    max-width: 760px;
}
.gl-page-actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
}
.gl-signin {
    display: flex;
    gap: 16px;
    align-items: flex-start;
    border: 1px solid #e1e5eb;
    border-radius: 12px;
    background: #fff;
    padding: 20px;
    max-width: 640px;
}
.gl-signin h2 {
    margin: 0 0 6px;
    font-family: 'Space Grotesk', Inter, sans-serif;
    font-size: 20px;
}
.gl-signin p {
    margin: 0 0 14px;
    color: #4f5868;
    font-size: 14px;
}
/* Cards (the design's .card) */
.gl-sheet {
    background: #fff;
    border: 1px solid #e1e5eb;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
}
.gl-sheet-h {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
}
.gl-sheet-h h2 {
    margin: 0;
    font-family: 'Space Grotesk', Inter, sans-serif;
    font-size: 20px;
    font-weight: 700;
    color: #1b1f27;
}
.gl-sheet-h .gl-hint {
    display: block;
    margin-top: 2px;
    font-family: Inter, sans-serif;
    color: #4f5868;
    font-size: 13px;
    font-weight: 400;
}
/* Sub-panel inside a card (the design's .sub), e.g. an "Add a ..." form. */
.gl-subpanel {
    border: 1px solid #e1e5eb;
    border-radius: 10px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    background: #fafbfc;
}
/* Key facts (label above value) */
.gl-facts {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
    gap: 14px;
    margin: 0;
}
.gl-facts div {
    display: flex;
    flex-direction: column;
    gap: 2px;
}
.gl-facts dt {
    color: #5b6473;
    font-size: 12px;
}
.gl-facts dd {
    margin: 0;
    font-size: 14px;
}
.gl-notice {
    font-size: 13px;
    color: #4f5868;
}
.gl-num {
    text-align: right;
    font-variant-numeric: tabular-nums;
}
</style>
<style>
.gl-sheet + .gl-sheet:not(.gl-body > .gl-sheet) {
    margin-top: 18px;
}
</style>

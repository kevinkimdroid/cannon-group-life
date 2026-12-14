<script setup lang="ts">
// Where the Group Life identity provider sends the browser back after sign-in: swap the code for
// tokens, then return to the page the user started from.
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { completeSignIn, signIn } from '@/services/grouplife/oidc';

const route = useRoute();
const router = useRouter();
const error = ref('');

onMounted(async () => {
    try {
        const returnTo = await completeSignIn(route.query);
        router.replace(returnTo.startsWith('/') ? returnTo : '/grouplife');
    } catch (e) {
        error.value = e instanceof Error ? e.message : String(e);
    }
});
</script>

<template>
    <div class="gl-page pa-6">
        <template v-if="!error">
            <v-progress-circular indeterminate color="primary" size="28" class="mr-3" />
            Finishing Group Life sign-in…
        </template>
        <div v-else class="gl-signin">
            <v-icon icon="mdi-alert-circle-outline" size="36" color="error" />
            <div>
                <h2>Group Life sign-in did not finish</h2>
                <p>{{ error }}</p>
                <v-btn color="primary" prepend-icon="mdi-login" @click="signIn('/grouplife')">Try again</v-btn>
            </div>
        </div>
    </div>
</template>

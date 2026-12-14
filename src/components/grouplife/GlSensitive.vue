<script setup lang="ts">
// Medical and other audited data. Loaded only when the user asks, kept only in this component's
// memory (no cache, storage, URL or console), and dropped when hidden.
import { ref } from 'vue';
import { gl, ApiProblem } from '@/services/grouplife/api';

const props = defineProps<{ path: string; label?: string }>();

const data = ref<any>(null);
const loading = ref(false);
const error = ref('');

async function show() {
    loading.value = true;
    error.value = '';
    try {
        data.value = await gl.get(props.path);
    } catch (e) {
        error.value = e instanceof ApiProblem ? e.friendly : String(e);
    } finally {
        loading.value = false;
    }
}

function hide() {
    data.value = null;
}

function label(key: string) {
    return key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
}
</script>

<template>
    <div class="gl-sensitive">
        <div class="d-flex align-center ga-3 flex-wrap">
            <v-btn v-if="!data" color="secondary" variant="tonal" size="small" prepend-icon="mdi-shield-lock-outline" :loading="loading" @click="show">
                {{ label || 'Show medical details' }}
            </v-btn>
            <v-btn v-else variant="text" size="small" prepend-icon="mdi-eye-off-outline" @click="hide">Hide</v-btn>
            <span class="gl-notice">Viewing is recorded in the audit trail.</span>
        </div>
        <v-alert v-if="error" type="error" variant="tonal" density="compact" class="mt-2">{{ error }}</v-alert>
        <div v-if="data" class="gl-sensitive-body mt-3">
            <slot :data="data">
                <template v-if="typeof data === 'object' && !Array.isArray(data)">
                    <dl class="gl-facts">
                        <div v-for="(v, k) in data" :key="k">
                            <dt>{{ label(String(k)) }}</dt>
                            <dd>
                                <pre v-if="typeof v === 'object' && v !== null" class="gl-pre">{{ JSON.stringify(v, null, 2) }}</pre>
                                <template v-else>{{ v }}</template>
                            </dd>
                        </div>
                    </dl>
                </template>
                <pre v-else class="gl-pre">{{ JSON.stringify(data, null, 2) }}</pre>
            </slot>
        </div>
    </div>
</template>

<style>
.gl-sensitive-body {
    border: 1px dashed #c98a2b;
    background: #fffaf2;
    border-radius: 8px;
    padding: 12px;
}
.gl-pre {
    white-space: pre-wrap;
    font-size: 12px;
    font-weight: 400;
    margin: 0;
}
</style>

<script setup lang="ts">
// A list backed by the API. Paged lists take page (from 0) and size; short lists are plain arrays.
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ApiProblem, type Paged } from '@/services/grouplife/api';

const props = withDefaults(
    defineProps<{
        headers: { title: string; key: string; align?: 'start' | 'end' | 'center'; sortable?: boolean }[];
        load: (page: number, size: number) => Promise<any[] | Paged<any> | null>;
        filters?: Record<string, any>;
        rowTo?: (item: any) => string | null;
        size?: number;
        empty?: string;
    }>(),
    { size: 20, empty: 'Nothing to show yet.' }
);
const emit = defineEmits<{ row: [item: any] }>();

const router = useRouter();
const items = ref<any[]>([]);
const total = ref(0);
const page = ref(1);
const perPage = ref(props.size);
const loading = ref(false);
const error = ref('');

async function fetchPage() {
    loading.value = true;
    error.value = '';
    try {
        const data = await props.load(page.value - 1, perPage.value);
        if (Array.isArray(data)) {
            items.value = data;
            total.value = data.length;
        } else {
            items.value = data?.content || [];
            total.value = data?.totalElements ?? items.value.length;
        }
    } catch (e) {
        items.value = [];
        total.value = 0;
        error.value = e instanceof ApiProblem ? e.friendly : String(e);
    } finally {
        loading.value = false;
    }
}

function onOptions(o: { page: number; itemsPerPage: number }) {
    page.value = o.page;
    perPage.value = o.itemsPerPage;
    fetchPage();
}

watch(
    () => JSON.stringify(props.filters || {}),
    () => {
        page.value = 1;
        fetchPage();
    }
);

function clickRow(_e: Event, row: { item: any }) {
    emit('row', row.item);
    const to = props.rowTo?.(row.item);
    if (to) router.push(to);
}

defineExpose({ reload: fetchPage });
</script>

<template>
    <v-alert v-if="error" type="error" variant="tonal" density="compact" class="mb-2">{{ error }}</v-alert>
    <v-data-table-server
        v-model:page="page"
        v-model:items-per-page="perPage"
        :headers="headers"
        :items="items"
        :items-length="total"
        :loading="loading"
        :items-per-page-options="[10, 20, 50, 100]"
        density="compact"
        hover
        :class="{ 'gl-clickable': !!rowTo }"
        :no-data-text="empty"
        @update:options="onOptions"
        @click:row="clickRow"
    >
        <template v-for="(_, name) in $slots" #[name]="slotProps">
            <slot :name="name" v-bind="slotProps || {}" />
        </template>
    </v-data-table-server>
</template>

<style>
.gl-clickable tbody tr {
    cursor: pointer;
}
</style>

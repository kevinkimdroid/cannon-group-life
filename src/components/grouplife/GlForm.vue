<script setup lang="ts">
// One dialog for every form in the Group Life screens. A view sets `spec` to open it.
// Field errors from a 400 (errors: [{field, message}]) are marked on their fields;
// any other problem's detail is shown above the fields.
import { computed, ref, watch } from 'vue';
import { ApiProblem } from '@/services/grouplife/api';
import { toastError } from '@/services/grouplife/toast';
import type { FormSpec, GlField } from '@/services/grouplife/forms';

const props = defineProps<{ spec: FormSpec | null }>();
const emit = defineEmits<{ close: [] }>();

const model = ref<Record<string, any>>({});
const fieldErrors = ref<Record<string, string>>({});
const problem = ref('');
const busy = ref(false);

const open = computed({
    get: () => !!props.spec,
    set: (v) => {
        if (!v) emit('close');
    }
});

function blankRow(columns: GlField[]) {
    return Object.fromEntries(columns.map((c) => [c.key, c.default ?? (c.type === 'checkbox' ? false : null)]));
}

watch(
    () => props.spec,
    (spec) => {
        problem.value = '';
        fieldErrors.value = {};
        if (!spec) return;
        const m: Record<string, any> = {};
        spec.fields.forEach((f) => {
            const init = spec.initial?.[f.key];
            if (init !== undefined) m[f.key] = JSON.parse(JSON.stringify(init));
            else if (f.type === 'rows') m[f.key] = f.minRows ? Array.from({ length: f.minRows }, () => blankRow(f.columns || [])) : [];
            else if (f.type === 'checkbox') m[f.key] = f.default ?? false;
            else if (f.type === 'multiselect') m[f.key] = f.default ?? [];
            else m[f.key] = f.default ?? null;
        });
        model.value = m;
    },
    { immediate: true }
);

const visible = computed(() => (props.spec?.fields || []).filter((f) => !f.show || f.show(model.value)));

function itemsOf(f: GlField, row?: Record<string, any>) {
    return typeof f.items === 'function' ? f.items(row || model.value, model.value) : f.items || [];
}

function rules(f: GlField) {
    const out: ((v: any) => true | string)[] = [];
    if (f.required) out.push((v) => (v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)) || `${f.label} is required`);
    if (f.type === 'number' && f.min !== undefined) out.push((v) => v === null || v === '' || Number(v) >= f.min! || `At least ${f.min}`);
    if (f.type === 'number' && f.max !== undefined) out.push((v) => v === null || v === '' || Number(v) <= f.max! || `At most ${f.max}`);
    if (f.maxLength) out.push((v) => !v || String(v).length <= f.maxLength! || `At most ${f.maxLength} characters`);
    return out;
}

function clean(fields: GlField[], source: Record<string, any>, row?: Record<string, any>, root?: Record<string, any>) {
    const out: Record<string, any> = {};
    fields.forEach((f) => {
        if (f.show && !f.show(row || source, root || source)) return;
        let v = source[f.key];
        if (f.type === 'rows') v = (v || []).map((r: any) => clean(f.columns || [], r, r, source));
        else if (f.type === 'number') v = v === null || v === '' || v === undefined ? undefined : Number(v);
        else if (typeof v === 'string') v = v.trim() === '' ? undefined : v.trim();
        if (v !== undefined && v !== null) out[f.key] = v;
    });
    return out;
}

const formRef = ref();

async function submit() {
    const { valid } = await formRef.value.validate();
    if (!valid || !props.spec) return;
    busy.value = true;
    problem.value = '';
    fieldErrors.value = {};
    try {
        const values = clean(props.spec.fields, model.value);
        const result = await props.spec.submit(values);
        const done = props.spec.done;
        emit('close');
        done?.(result);
    } catch (e) {
        if (e instanceof ApiProblem) {
            e.errors.forEach((fe) => {
                const key = fe.field.split(/[.[]/)[0];
                fieldErrors.value[key] = fieldErrors.value[key] ? `${fieldErrors.value[key]}; ${fe.message}` : fe.message;
            });
            const unplaced = e.errors.filter((fe) => !visible.value.some((f) => f.key === fe.field.split(/[.[]/)[0]));
            problem.value = !e.errors.length || unplaced.length ? e.friendly : '';
        } else toastError(e);
    } finally {
        busy.value = false;
    }
}

const total = (f: GlField) =>
    f.totalOf ? (model.value[f.key] || []).reduce((s: number, r: any) => s + Number(r[f.totalOf!] || 0), 0) + Number((f.totalExtra && model.value[f.totalExtra]) || 0) : 0;

const found = ref<Record<string, { title: string; value: any }[]>>({});
let searchTimer: ReturnType<typeof setTimeout> | undefined;
function lookup(f: GlField, q: string) {
    clearTimeout(searchTimer);
    if (!f.search || !q || q.length < 2) return;
    searchTimer = setTimeout(async () => {
        try {
            found.value[f.key] = await f.search!(q);
        } catch {
            found.value[f.key] = [];
        }
    }, 300);
}
</script>

<template>
    <v-dialog v-model="open" :max-width="spec?.wide ? 980 : 640" scrollable persistent>
        <v-card v-if="spec">
            <v-card-title class="d-flex justify-space-between align-center">
                <span class="text-h6">{{ spec.title }}</span>
                <v-btn icon="mdi-close" variant="text" size="small" aria-label="Close" @click="open = false" />
            </v-card-title>
            <v-card-text>
                <v-alert v-if="spec.notice" type="info" variant="tonal" density="compact" class="mb-3">{{ spec.notice }}</v-alert>
                <v-alert v-if="problem" type="error" variant="tonal" density="compact" class="mb-3">{{ problem }}</v-alert>
                <v-form ref="formRef" @submit.prevent="submit">
                    <v-row dense>
                        <v-col v-for="f in visible" :key="f.key" :cols="12" :md="f.type === 'rows' || f.type === 'textarea' ? 12 : f.cols || 6">
                            <template v-if="f.type === 'rows'">
                                <div class="d-flex justify-space-between align-center mb-1">
                                    <strong class="text-body-2">{{ f.label }}</strong>
                                    <span v-if="f.totalOf" class="text-caption" :class="f.totalTarget && total(f) !== f.totalTarget ? 'text-error' : 'text-success'">
                                        Total {{ total(f) }}{{ f.totalTarget ? ` of ${f.totalTarget}` : '' }}
                                    </span>
                                </div>
                                <p v-if="f.hint" class="gl-notice mb-1">{{ f.hint }}</p>
                                <div v-for="(row, ri) in model[f.key]" :key="ri" class="d-flex ga-2 align-start">
                                    <template v-for="c in f.columns" :key="c.key">
                                        <v-select
                                            v-if="(c.type === 'select') && (!c.show || c.show(row, model))"
                                            v-model="row[c.key]"
                                            :items="itemsOf(c, row)"
                                            :label="c.label"
                                            :rules="rules(c)"
                                            density="compact"
                                            variant="outlined"
                                        />
                                        <v-checkbox
                                            v-else-if="c.type === 'checkbox'"
                                            v-model="row[c.key]"
                                            :label="c.label"
                                            density="compact"
                                            hide-details
                                        />
                                        <v-text-field
                                            v-else-if="!c.show || c.show(row, model)"
                                            v-model="row[c.key]"
                                            :type="c.type === 'number' ? 'number' : c.type === 'date' ? 'date' : 'text'"
                                            :label="c.label"
                                            :rules="rules(c)"
                                            density="compact"
                                            variant="outlined"
                                        />
                                    </template>
                                    <v-btn icon="mdi-delete-outline" size="small" variant="text" :aria-label="`Remove row ${ri + 1}`" @click="model[f.key].splice(ri, 1)" />
                                </div>
                                <v-btn
                                    v-if="!f.maxRows || model[f.key].length < f.maxRows"
                                    size="small"
                                    variant="tonal"
                                    prepend-icon="mdi-plus"
                                    @click="model[f.key].push(blankRow(f.columns || []))"
                                >
                                    Add row
                                </v-btn>
                                <div v-if="fieldErrors[f.key]" class="text-error text-caption mt-1">{{ fieldErrors[f.key] }}</div>
                            </template>
                            <v-select
                                v-else-if="f.type === 'select' || f.type === 'multiselect'"
                                v-model="model[f.key]"
                                :items="itemsOf(f)"
                                :label="f.label + (f.required ? ' *' : '')"
                                :multiple="f.type === 'multiselect'"
                                :chips="f.type === 'multiselect'"
                                :hint="f.hint"
                                persistent-hint
                                :rules="rules(f)"
                                :error-messages="fieldErrors[f.key]"
                                density="compact"
                                variant="outlined"
                            />
                            <v-autocomplete
                                v-else-if="f.type === 'lookup'"
                                v-model="model[f.key]"
                                :items="found[f.key] || []"
                                :label="f.label + (f.required ? ' *' : '')"
                                :hint="f.hint || 'Type at least 2 characters to search'"
                                persistent-hint
                                no-filter
                                :rules="rules(f)"
                                :error-messages="fieldErrors[f.key]"
                                density="compact"
                                variant="outlined"
                                @update:search="(q: string) => lookup(f, q)"
                            />
                            <v-textarea
                                v-else-if="f.type === 'textarea'"
                                v-model="model[f.key]"
                                :label="f.label + (f.required ? ' *' : '')"
                                :hint="f.hint"
                                persistent-hint
                                :rules="rules(f)"
                                :error-messages="fieldErrors[f.key]"
                                rows="2"
                                auto-grow
                                density="compact"
                                variant="outlined"
                            />
                            <v-checkbox
                                v-else-if="f.type === 'checkbox'"
                                v-model="model[f.key]"
                                :label="f.label"
                                :hint="f.hint"
                                :persistent-hint="!!f.hint"
                                :error-messages="fieldErrors[f.key]"
                                density="compact"
                            />
                            <v-file-input
                                v-else-if="f.type === 'file'"
                                v-model="model[f.key]"
                                :label="f.label + (f.required ? ' *' : '')"
                                :accept="f.accept"
                                :hint="f.hint"
                                persistent-hint
                                :rules="rules(f)"
                                :error-messages="fieldErrors[f.key]"
                                density="compact"
                                variant="outlined"
                            />
                            <v-text-field
                                v-else
                                v-model="model[f.key]"
                                :type="f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'"
                                :label="f.label + (f.required ? ' *' : '')"
                                :hint="f.hint"
                                persistent-hint
                                :autocomplete="f.sensitive ? 'off' : undefined"
                                :rules="rules(f)"
                                :error-messages="fieldErrors[f.key]"
                                density="compact"
                                variant="outlined"
                            />
                        </v-col>
                    </v-row>
                </v-form>
            </v-card-text>
            <v-card-actions class="px-6 pb-4">
                <v-spacer />
                <v-btn variant="text" @click="open = false">Cancel</v-btn>
                <v-btn :color="spec.danger ? 'error' : 'primary'" variant="flat" :loading="busy" @click="submit">{{ spec.submitLabel || 'Save' }}</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

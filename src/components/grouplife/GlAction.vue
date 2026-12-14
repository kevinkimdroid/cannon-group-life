<script setup lang="ts">
// A button for an API action. When the role allows the action in general but the record's state
// or segregation of duties forbids it, it is disabled with the reason as a tooltip.
import { ref } from 'vue';
import { toastError } from '@/services/grouplife/toast';

const props = defineProps<{
    label: string;
    run?: () => Promise<any> | void;
    blocked?: string | false | null;
    confirm?: string;
    color?: string;
    variant?: 'flat' | 'tonal' | 'outlined' | 'text';
    icon?: string;
    size?: 'x-small' | 'small' | 'default';
}>();
const emit = defineEmits<{ done: [result: any] }>();

const busy = ref(false);
const asking = ref(false);

async function go() {
    if (props.confirm && !asking.value) {
        asking.value = true;
        return;
    }
    asking.value = false;
    if (!props.run) return;
    busy.value = true;
    try {
        emit('done', await props.run());
    } catch (e) {
        toastError(e);
    } finally {
        busy.value = false;
    }
}
</script>

<template>
    <v-tooltip :text="blocked || ''" :disabled="!blocked" location="top">
        <template #activator="{ props: tip }">
            <span v-bind="tip" class="d-inline-block">
                <v-btn
                    :color="color || 'primary'"
                    :variant="variant || 'flat'"
                    :size="size || 'small'"
                    :prepend-icon="icon"
                    :disabled="!!blocked"
                    :loading="busy"
                    @click="go"
                >
                    {{ label }}
                </v-btn>
            </span>
        </template>
    </v-tooltip>
    <v-dialog v-model="asking" max-width="420">
        <v-card :title="label" :text="confirm">
            <v-card-actions>
                <v-spacer />
                <v-btn variant="text" @click="asking = false">Cancel</v-btn>
                <v-btn :color="color || 'primary'" variant="flat" @click="go">Confirm</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

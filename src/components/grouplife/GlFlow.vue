<script setup lang="ts">
// Shows a record's status flow from the guide, with the current status highlighted.
import { computed } from 'vue';
import { flows, title } from '@/services/grouplife/process';

const props = defineProps<{ flow: string; status: string }>();

const def = computed(() => flows[props.flow]);
const sideFrom = computed(() => def.value?.side?.[props.status]);
const index = computed(() => {
    const steps = def.value?.steps || [];
    const at = steps.findIndex((s) => s.status === (sideFrom.value || props.status));
    return at;
});
</script>

<template>
    <div v-if="def" class="gl-flow" role="list" :aria-label="`Status: ${title(status)}`">
        <template v-for="(step, i) in def.steps" :key="step.status">
            <div
                role="listitem"
                class="gl-step"
                :class="{ done: i < index || (i === index && !!sideFrom), now: i === index && !sideFrom }"
            >
                <span class="dot">{{ i < index || (i === index && !!sideFrom) ? '✓' : i + 1 }}</span>
                <span class="lbl">{{ step.label }}</span>
            </div>
            <span v-if="i < def.steps.length - 1" class="bar" :class="{ done: i < index }" />
        </template>
        <div v-if="sideFrom" class="gl-step off" role="listitem">
            <span class="dot">!</span><span class="lbl">{{ title(status) }}</span>
        </div>
    </div>
</template>

<style scoped>
.gl-flow {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    background: #f6f8fc;
    border: 1px solid #e1e8f2;
    border-radius: 10px;
    padding: 10px 14px;
}
.gl-step {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #8090a6;
    font-size: 12.5px;
    font-weight: 600;
}
.dot {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 2px solid #c5d0df;
    background: #fff;
    font-size: 11px;
}
.done {
    color: #2e7d4f;
}
.done .dot {
    border-color: #2e7d4f;
    background: #2e7d4f;
    color: #fff;
}
.now {
    color: #1f4b99;
}
.now .dot {
    border-color: #1f4b99;
    background: #1f4b99;
    color: #fff;
    box-shadow: 0 0 0 4px #1f4b9922;
}
.off {
    color: #b3261e;
    margin-left: 10px;
}
.off .dot {
    border-color: #b3261e;
    background: #b3261e;
    color: #fff;
}
.bar {
    width: 28px;
    height: 2px;
    background: #c5d0df;
}
.bar.done {
    background: #2e7d4f;
}
</style>

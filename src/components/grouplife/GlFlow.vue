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
    <ol v-if="def" class="gl-flow" :aria-label="`Status: ${title(status)}`" :style="{ '--n': def.steps.length + (sideFrom ? 1 : 0) }">
        <li
            v-for="(step, i) in def.steps"
            :key="step.status"
            class="gl-step"
            :class="{ done: i < index || (i === index && !!sideFrom), now: i === index && !sideFrom }"
            :aria-current="i === index && !sideFrom ? 'step' : undefined"
        >
            <span class="dot">{{ i < index || (i === index && !!sideFrom) ? '✓' : i + 1 }}</span>
            <span class="lbl">{{ step.label }}</span>
        </li>
        <li v-if="sideFrom" class="gl-step off">
            <span class="dot">!</span><span class="lbl">{{ title(status) }}</span>
        </li>
    </ol>
</template>

<style scoped>
/* The design's step boxes: one white box per step, current one outlined in blue. */
.gl-flow {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(var(--n), minmax(0, 1fr));
    gap: 8px;
}
.gl-step {
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 10px;
    border-radius: 10px;
    min-height: 48px;
    background: #fff;
    border: 1px solid #e1e5eb;
    font-size: 13px;
    font-weight: 600;
    color: #1b1f27;
}
.dot {
    flex: none;
    width: 26px;
    height: 26px;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 700;
    background: #eef0f3;
    color: #3d4554;
}
.lbl {
    min-width: 0;
}
.done .dot {
    background: #e6f4ec;
    color: #11603a;
}
.now {
    border: 1.5px solid #2459d6;
}
.now .dot {
    background: #2459d6;
    color: #fff;
}
.off {
    border-color: #e8a59e;
    color: #9b241b;
}
.off .dot {
    background: #fdecea;
    color: #9b241b;
}
@media (max-width: 900px) {
    .gl-flow {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}
</style>

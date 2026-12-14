<script setup lang="ts">
import { ref } from 'vue';
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import { useAccessGroupStore } from '@/stores/setups/AccessGroup';

const store = useAccessGroupStore();
const page = ref({ title: 'Access Groups' });
const breadcrumbs = ref([
    { text: 'Dashboard', disabled: false, to: '/dashboard' },
    { text: 'Setups', disabled: false, to: '#' },
    { text: 'Access Groups', disabled: true, to: '#' }
]);

const shtDesc = ref('');
const desc = ref('');
const type = ref('D');
const message = ref('');

function save() {
    if (!shtDesc.value.trim() || !desc.value.trim() || !type.value.trim()) {
        message.value = 'Short description, description and type are required.';
        return;
    }
    store.saveGroup({ shtDesc: shtDesc.value, desc: desc.value, type: type.value });
    shtDesc.value = '';
    desc.value = '';
    type.value = 'D';
    message.value = 'Access group saved.';
}
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <section class="panel">
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>Sht Desc</th>
                        <th>Desc</th>
                        <th>Type</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="group in store.groups" :key="group.shtDesc">
                        <td>{{ group.shtDesc }}</td>
                        <td>{{ group.desc }}</td>
                        <td>{{ group.type }}</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <form class="add" @submit.prevent="save">
            <h2>Add access group</h2>
            <label>
                Sht Desc
                <input v-model="shtDesc" maxlength="10" />
            </label>
            <label>
                Desc
                <input v-model="desc" />
            </label>
            <label>
                Type
                <select v-model="type">
                    <option value="D">D</option>
                    <option value="R">R</option>
                </select>
            </label>
            <button type="submit">Save</button>
            <p v-if="message">{{ message }}</p>
        </form>
    </section>
</template>

<style scoped>
.panel {
    display: flex;
    flex-direction: column;
    gap: 18px;
    margin-top: 12px;
}

.table-wrap {
    overflow: auto;
    border: 1px solid #e2dfee;
    border-radius: 14px;
    background: #fff;
}

table {
    width: 100%;
    border-collapse: collapse;
}

th,
td {
    padding: 10px 14px;
    text-align: left;
    font-size: 13px;
    color: #1b1838;
    border-bottom: 1px solid #eeeaf6;
}

th {
    background: #f7f6fb;
    color: #5c5877;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
}

.add {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 12px;
    padding: 16px;
    border: 1px solid #e2dfee;
    border-radius: 14px;
    background: #fff;
}

.add h2 {
    width: 100%;
    margin: 0;
    color: #1b1838;
    font-size: 16px;
    font-family: Outfit, Figtree, sans-serif;
}

.add label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    color: #1b1838;
    font-size: 13px;
    font-weight: 600;
}

.add input,
.add select {
    height: 38px;
    min-width: 180px;
    padding: 0 10px;
    border: 1px solid #e2dfee;
    border-radius: 8px;
    font: inherit;
}

.add button {
    height: 38px;
    padding: 0 16px;
    border: 0;
    border-radius: 8px;
    background: #e87027;
    color: #1b1638;
    font-weight: 700;
    cursor: pointer;
}

.add p {
    width: 100%;
    margin: 0;
    color: #5c5877;
    font-size: 13px;
}
</style>

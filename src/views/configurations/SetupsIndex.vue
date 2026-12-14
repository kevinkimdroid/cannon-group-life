<script setup lang="ts">
import { setupGroups } from '@/constants/setupModules';

const system = {
    header: 'System',
    items: [
        { title: 'Organizations', to: '/configurations/organizations' },
        { title: 'Products', to: '/configurations/products' },
        { title: 'System Users', to: '/configurations/systemUsers' },
        { title: 'System Roles', to: '/configurations/systemRoles' },
        { title: 'System Modules', to: '/configurations/systemModules' }
    ]
};

const columns = [
    ['Company Parameters', 'U/W & Quotations Rates'],
    ['Medical Tests Definition', 'U/W & Quotations Setups'],
    ["Agents, Brokers & Reins Co's", 'Reinsurance Definition'],
    ['Proposers, Clients & Insureds', 'Taxes Definition', 'System']
].map((headers) =>
    headers
        .map((header) => (header === 'System' ? system : setupGroups.find((group) => group.header === header)))
        .filter((group) => !!group)
);
</script>

<template>
    <section class="sheet">
        <h1>Group Life Setups</h1>
        <div class="columns">
            <div v-for="(column, index) in columns" :key="index" class="column">
                <section v-for="group in column" :key="group.header">
                    <h2>{{ group.header }}</h2>
                    <router-link v-for="item in group.items" :key="item.to" :to="item.to">{{ item.title }}</router-link>
                </section>
            </div>
        </div>
    </section>
</template>

<style scoped>
.sheet {
    background: #fff;
    border: 1px solid #d5deea;
    border-radius: 12px;
    padding: 18px 20px 22px;
    color: #1a2740;
    font-family: Figtree, Poppins, system-ui, sans-serif;
}

h1 {
    margin: 0 0 18px;
    color: #1c2b4a;
    font-size: 18px;
    font-weight: 700;
}

.columns {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 22px 28px;
}

.column {
    display: flex;
    flex-direction: column;
    gap: 22px;
}

h2 {
    margin: 0 0 8px;
    padding-bottom: 4px;
    border-bottom: 1px solid #e6ebf2;
    color: #8a5a12;
    font-size: 13px;
    font-weight: 700;
}

a {
    display: block;
    margin: 0 0 6px;
    color: #1f4b99;
    font-size: 13.5px;
    text-decoration: none;
}

a:hover {
    text-decoration: underline;
}

@media (max-width: 1100px) {
    .columns {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 700px) {
    .columns {
        grid-template-columns: 1fr;
    }
}
</style>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useTicketStore } from '@/stores/tickets/Ticket';
import type { workTicket } from '@/types/tickets/Ticket';

const router = useRouter();
const ticketStore = useTicketStore();

const selected = ref<string[]>([]);
const assignee = ref('');
const assignError = ref('');
const createdOn = ref('');
const menu = ref<{ x: number; y: number } | null>(null);
const menuTicketId = ref('');
const reassignOpen = ref(false);

function localDateKey(value: string) {
    const created = new Date(value);
    if (Number.isNaN(created.getTime())) return '';
    const month = String(created.getMonth() + 1).padStart(2, '0');
    const day = String(created.getDate()).padStart(2, '0');
    return `${created.getFullYear()}-${month}-${day}`;
}

const tickets = computed(() => {
    const pending = ticketStore.pendingTickets;
    if (!createdOn.value) return pending;
    return pending.filter((ticket) => localDateKey(ticket.createdOn) === createdOn.value);
});

const allSelected = computed(() => tickets.value.length > 0 && selected.value.length === tickets.value.length);

function lapsedDays(ticket: workTicket) {
    const created = new Date(ticket.createdOn);
    if (Number.isNaN(created.getTime())) return 0;
    return Math.max(0, Math.floor((Date.now() - created.getTime()) / 86400000));
}

function formatCreated(value: string) {
    const created = new Date(value);
    if (Number.isNaN(created.getTime())) return '';
    return created.toLocaleDateString('en-US');
}

function toggleAll(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    selected.value = checked ? tickets.value.map((ticket) => ticket.ticketId) : [];
}

function reassignSelected() {
    if (!selected.value.length) {
        assignError.value = 'Select at least one ticket.';
        return;
    }
    if (!assignee.value.trim()) {
        assignError.value = 'Enter the person to assign.';
        return;
    }
    ticketStore.reassign(selected.value, assignee.value);
    assignError.value = '';
    assignee.value = '';
    selected.value = [];
}

function transactionRoute(ticket: workTicket) {
    const route = ticket.route.trim();
    if (route && route !== '/work-queue' && route !== '/dashboard') return route;
    const module = ticket.sysModule.toLowerCase();
    if (module === 'underwriting') return '/underwriting/policy-transactions';
    if (module === 'quotations') return '/quotations';
    if (module === 'medicals') return '/underwriting/policy-medicals';
    if (module.includes('claim')) return '/claimsManagement';
    if (module.includes('commission')) return '/agents/commissions';
    return '/underwriting/policy-transactions';
}

function processTicket(ticket: workTicket) {
    router.push(transactionRoute(ticket));
}

function closeMenu() {
    menu.value = null;
    reassignOpen.value = false;
}

function openMenu(event: MouseEvent, ticket: workTicket) {
    menuTicketId.value = ticket.ticketId;
    if (!selected.value.includes(ticket.ticketId)) selected.value = [ticket.ticketId];
    assignError.value = '';
    reassignOpen.value = false;
    menu.value = {
        x: Math.min(event.clientX, window.innerWidth - 230),
        y: Math.min(event.clientY, window.innerHeight - 120)
    };
}

function processSelected() {
    const id = menuTicketId.value || selected.value[0];
    const ticket = ticketStore.pendingTickets.find((item) => item.ticketId === id);
    closeMenu();
    if (ticket) router.push(transactionRoute(ticket));
}

function confirmMenuReassign() {
    if (!selected.value.length) {
        assignError.value = 'Select at least one ticket.';
        return;
    }
    if (!assignee.value.trim()) {
        assignError.value = 'Enter the person to assign.';
        return;
    }
    ticketStore.reassign(selected.value, assignee.value);
    assignee.value = '';
    selected.value = [];
    assignError.value = '';
    closeMenu();
}
</script>

<template>
    <section class="sheet">
        <header class="sheet-h">
            <span>My Pending Tickets</span>
            <input v-model="createdOn" type="date" aria-label="Created on" />
        </header>

        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th class="check">Select?</th>
                        <th>Ticket ID</th>
                        <th>Sys Module</th>
                        <th>Ticket Name</th>
                        <th>Reference No.</th>
                        <th>Customer Ref No</th>
                        <th>Client</th>
                        <th>Ticket From</th>
                        <th>Ticket Assignee</th>
                        <th>Created On</th>
                        <th>Lapsed Period (Days)</th>
                        <th>Ticket Remarks</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-if="!tickets.length">
                        <td colspan="13" class="empty">No pending tickets.</td>
                    </tr>
                    <tr v-for="ticket in tickets" :key="ticket.ticketId" :class="{ on: selected.includes(ticket.ticketId) }" @contextmenu.prevent="openMenu($event, ticket)">
                        <td class="check">
                            <input v-model="selected" type="checkbox" :value="ticket.ticketId" :aria-label="`Select ticket ${ticket.ticketId}`" />
                        </td>
                        <td>{{ ticket.ticketId }}</td>
                        <td>{{ ticket.sysModule }}</td>
                        <td>{{ ticket.ticketName }}</td>
                        <td>{{ ticket.referenceNo }}</td>
                        <td>{{ ticket.customerRefNo }}</td>
                        <td>{{ ticket.client }}</td>
                        <td>{{ ticket.ticketFrom }}</td>
                        <td>{{ ticket.ticketAssignee }}</td>
                        <td>{{ formatCreated(ticket.createdOn) }}</td>
                        <td class="num">{{ lapsedDays(ticket) }}</td>
                        <td>{{ ticket.remarks }}</td>
                        <td><button type="button" class="process" @click="processTicket(ticket)">Process</button></td>
                    </tr>
                </tbody>
            </table>
        </div>

        <form class="reassign" @submit.prevent="reassignSelected">
            <h2>Re Assign Task</h2>
            <div class="reassign-row">
                <input v-model="assignee" aria-label="Assignee" placeholder="Assignee" />
                <button type="submit">Re Assign Selected Tasks</button>
            </div>
            <p v-if="assignError && !menu">{{ assignError }}</p>
        </form>
    </section>

    <Teleport to="body">
        <div v-if="menu" class="menu-layer" @click="closeMenu" @contextmenu.prevent="closeMenu">
            <div class="menu" :style="{ left: `${menu.x}px`, top: `${menu.y}px` }" role="menu" @click.stop>
                <button type="button" role="menuitem" @click="processSelected">Process Selected Task</button>
                <button type="button" role="menuitem" @click="reassignOpen = true">Re-Assign Selected Task</button>
                <form v-if="reassignOpen" class="menu-assign" @submit.prevent="confirmMenuReassign">
                    <input v-model="assignee" aria-label="Assignee" placeholder="Assignee" />
                    <button type="submit">Re Assign</button>
                    <p v-if="assignError">{{ assignError }}</p>
                </form>
            </div>
        </div>
    </Teleport>
</template>

<style scoped>
.sheet {
    background: #fff;
    border: 1px solid #d5deea;
    border-radius: 10px;
    overflow: hidden;
    color: #1a2740;
    font-family: Figtree, Poppins, system-ui, sans-serif;
}

.sheet-h {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 12px;
    background: #f4f7fb;
    border-bottom: 1px solid #d5deea;
    color: #1c2b4a;
    font-size: 13px;
    font-weight: 700;
}

.sheet-h input {
    height: 28px;
    padding: 0 8px;
    border: 1px solid #c5d0e0;
    border-radius: 4px;
    background: #fff;
    color: #1a2740;
    font: inherit;
    font-size: 12px;
}

.table-wrap {
    overflow: auto;
    scrollbar-width: thin;
    scrollbar-color: #cfd8e6 transparent;
}

table {
    width: 100%;
    min-width: 1180px;
    border-collapse: collapse;
}

th,
td {
    padding: 6px 8px;
    border-right: 1px solid #e6ebf2;
    border-bottom: 1px solid #e6ebf2;
    text-align: left;
    font-size: 12px;
    white-space: nowrap;
}

th:last-child,
td:last-child {
    border-right: 0;
}

th {
    background: #f7f9fc;
    color: #3d4d66;
    font-weight: 700;
}

.check {
    width: 64px;
    text-align: center;
}

.check input {
    accent-color: #1f4b99;
}

.num {
    text-align: right;
}

.empty {
    padding: 16px 10px;
    color: #7b8798;
    white-space: normal;
}

.process {
    padding: 0;
    border: 0;
    background: none;
    color: #1f4b99;
    font: inherit;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
}

.process:hover {
    text-decoration: underline;
}

tbody tr:hover td,
tbody tr.on td {
    background: #f3f7fd;
}

.menu-layer {
    position: fixed;
    inset: 0;
    z-index: 40;
}

.menu {
    position: fixed;
    min-width: 196px;
    padding: 4px 0;
    border: 1px solid #c5d0e0;
    border-radius: 4px;
    background: #fff;
    box-shadow: 0 8px 22px rgba(28, 39, 68, 0.14);
}

.menu button[role='menuitem'] {
    display: block;
    width: 100%;
    padding: 7px 14px;
    border: 0;
    background: transparent;
    color: #1a2740;
    font: inherit;
    font-size: 13px;
    text-align: left;
    cursor: pointer;
}

.menu button[role='menuitem']:hover {
    background: #e7f0fb;
}

.menu-assign {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: 8px 12px 10px;
    border-top: 1px solid #e6ebf2;
}

.menu-assign input {
    width: 140px;
    height: 28px;
    padding: 0 8px;
    border: 1px solid #c5d0e0;
    border-radius: 4px;
    font: inherit;
    font-size: 12px;
}

.menu-assign button {
    height: 28px;
    padding: 0 8px;
    border: 1px solid #c5d0e0;
    border-radius: 4px;
    background: #fff;
    font: inherit;
    font-size: 12px;
    cursor: pointer;
}

.menu-assign p {
    width: 100%;
    margin: 0;
    color: #9a3b2f;
    font-size: 12px;
}

.reassign {
    margin: 0;
    padding: 10px 12px 12px;
    border-top: 1px solid #d5deea;
    background: #f7f9fc;
}

.reassign h2 {
    margin: 0 0 8px;
    color: #1c2b4a;
    font-size: 13px;
    font-weight: 700;
}

.reassign-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
}

.reassign input {
    width: 220px;
    height: 28px;
    padding: 0 8px;
    border: 1px solid #c5d0e0;
    border-radius: 4px;
    background: #fff;
    font: inherit;
    font-size: 12px;
}

.reassign button {
    height: 28px;
    padding: 0 10px;
    border: 1px solid #c5d0e0;
    border-radius: 4px;
    background: #fff;
    color: #1a2740;
    font: inherit;
    font-size: 12px;
    cursor: pointer;
}

.reassign button:hover {
    border-color: #1f4b99;
    color: #1f4b99;
}

.reassign p {
    margin: 8px 0 0;
    color: #9a3b2f;
    font-size: 12px;
}
</style>

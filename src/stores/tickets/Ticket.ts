import { defineStore } from 'pinia';
import { useAuthStore } from '@/stores/auth';
import type { transactionTicketBatch, workTicket } from '@/types/tickets/Ticket';

const STORAGE_KEY = 'cannon-work-tickets';
const SEQ_KEY = 'cannon-ticket-seq';

function readTickets(): workTicket[] {
    try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function actorName() {
    const user = useAuthStore().user?.user;
    return user?.username || user?.userFullName || 'ADMINISTRATOR';
}

export const useTicketStore = defineStore({
    id: 'work-tickets',
    state: () => ({
        tickets: readTickets() as workTicket[],
        activeTransactionKey: ''
    }),
    getters: {
        pendingTickets(state): workTicket[] {
            return state.tickets.filter((ticket) => ticket.status === 'Pending');
        }
    },
    actions: {
        persist() {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.tickets));
        },
        nextId() {
            const current = Number(localStorage.getItem(SEQ_KEY) || '18506080');
            const next = Number.isFinite(current) ? current + 1 : Date.now();
            localStorage.setItem(SEQ_KEY, String(next));
            return String(next);
        },
        openTransactionTickets(batch: transactionTicketBatch) {
            const actor = actorName();
            const createdOn = new Date().toISOString();
            this.activeTransactionKey = batch.transactionKey;

            const fresh: workTicket[] = [];
            batch.tickets.forEach((item) => {
                const exists = this.tickets.some(
                    (ticket) =>
                        ticket.transactionKey === batch.transactionKey &&
                        ticket.ticketName === item.ticketName &&
                        ticket.status === 'Pending'
                );
                if (exists) return;

                fresh.push({
                    ticketId: this.nextId(),
                    sysModule: item.sysModule,
                    ticketName: item.ticketName,
                    referenceNo: batch.referenceNo,
                    customerRefNo: batch.customerRefNo,
                    client: batch.client,
                    ticketFrom: actor,
                    ticketAssignee: actor,
                    createdOn,
                    remarks: item.remarks || batch.remarks || '',
                    status: 'Pending',
                    transactionKey: batch.transactionKey,
                    route: item.route || '',
                    role: 'Processor',
                    stage: 'make-ready'
                });
            });

            if (fresh.length) {
                const firstOfBatch = this.tickets.findIndex((ticket) => ticket.transactionKey === batch.transactionKey);
                if (firstOfBatch === -1) {
                    this.tickets = [...fresh, ...this.tickets];
                } else {
                    let lastOfBatch = firstOfBatch;
                    this.tickets.forEach((ticket, index) => {
                        if (ticket.transactionKey === batch.transactionKey) lastOfBatch = index;
                    });
                    this.tickets = [
                        ...this.tickets.slice(0, lastOfBatch + 1),
                        ...fresh,
                        ...this.tickets.slice(lastOfBatch + 1)
                    ];
                }
            }

            this.persist();
        },
        fillTransaction(transactionKey: string, details: { client?: string; referenceNo?: string; customerRefNo?: string; remarks?: string; route?: string }) {
            if (!transactionKey) return;
            this.tickets = this.tickets.map((ticket) => {
                if (ticket.transactionKey !== transactionKey) return ticket;
                return {
                    ...ticket,
                    client: details.client || ticket.client,
                    referenceNo: details.referenceNo || ticket.referenceNo,
                    customerRefNo: details.customerRefNo || ticket.customerRefNo,
                    remarks: details.remarks || ticket.remarks,
                    route: ticket.ticketName === 'Underwrite Policy' && details.route ? details.route : ticket.route
                };
            });
            this.persist();
        },
        stampReference(referenceNo: string) {
            if (!this.activeTransactionKey || !referenceNo) return;
            const key = this.activeTransactionKey;
            this.tickets = this.tickets.map((ticket) =>
                ticket.transactionKey === key
                    ? { ...ticket, referenceNo, customerRefNo: referenceNo }
                    : ticket
            );
            this.persist();
        },
        take(ticketIds: string[]) {
            this.reassign(ticketIds, actorName());
        },
        attachToProcess(ticketId: string, details: { module: string; productCode: string; policyLabel: string; route: string }) {
            this.tickets = this.tickets.map((ticket) =>
                ticket.ticketId === ticketId
                    ? {
                        ...ticket,
                        sysModule: details.module,
                        referenceNo: details.policyLabel || ticket.referenceNo,
                        customerRefNo: details.policyLabel || ticket.customerRefNo,
                        route: details.route || ticket.route,
                        remarks: `Attached to ${details.module}`
                    }
                    : ticket
            );
            this.persist();
        },
        reassign(ticketIds: string[], assignee: string) {
            const name = assignee.trim();
            if (!name || !ticketIds.length) return;
            const selected = new Set(ticketIds);
            this.tickets = this.tickets.map((ticket) =>
                selected.has(ticket.ticketId) ? { ...ticket, ticketAssignee: name } : ticket
            );
            this.persist();
        },
        markProcessed(ticketId: string) {
            this.tickets = this.tickets.map((ticket) =>
                ticket.ticketId === ticketId ? { ...ticket, status: 'Processed' } : ticket
            );
            this.persist();
        },
        makeReady(ticketId: string) {
            const current = this.tickets.find((ticket) => ticket.ticketId === ticketId && ticket.status === 'Pending');
            if (!current || (current.stage || 'make-ready') === 'authorize') return;

            const ready: workTicket = {
                ...current,
                ticketId: this.nextId(),
                role: 'Authorizer',
                stage: 'authorize',
                ticketFrom: current.ticketAssignee || actorName(),
                ticketAssignee: 'AUTHORIZER',
                createdOn: new Date().toISOString(),
                status: 'Pending',
                remarks: current.remarks ? `Authorization · ${current.remarks}` : 'Authorization'
            };
            const already = this.tickets.some(
                (ticket) =>
                    ticket.transactionKey === current.transactionKey &&
                    ticket.ticketName === current.ticketName &&
                    ticket.stage === 'authorize' &&
                    ticket.status === 'Pending'
            );

            this.tickets = this.tickets.map((ticket) =>
                ticket.ticketId === ticketId ? { ...ticket, status: 'Processed' } : ticket
            );
            if (!already) this.tickets.unshift(ready);
            this.persist();
        },
        authorize(ticketId: string) {
            const current = this.tickets.find((ticket) => ticket.ticketId === ticketId && ticket.status === 'Pending');
            if (!current || (current.stage || 'make-ready') !== 'authorize') return;
            this.markProcessed(ticketId);
        },
        advance(ticketId: string) {
            const current = this.tickets.find((ticket) => ticket.ticketId === ticketId);
            if (!current) return;
            if ((current.stage || 'make-ready') === 'authorize') {
                this.authorize(ticketId);
                return;
            }
            this.makeReady(ticketId);
        }
    }
});

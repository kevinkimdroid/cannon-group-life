export type workTicket = {
    ticketId: string;
    sysModule: string;
    ticketName: string;
    referenceNo: string;
    customerRefNo: string;
    client: string;
    ticketFrom: string;
    ticketAssignee: string;
    createdOn: string;
    remarks: string;
    status: 'Pending' | 'Processed';
    transactionKey: string;
    route: string;
    role?: 'Processor' | 'Authorizer';
    stage?: 'make-ready' | 'authorize';
};

export function ticketRole(ticket: workTicket) {
    if (ticket.role) return ticket.role;
    return ticket.stage === 'authorize' ? 'Authorizer' : 'Processor';
}

export function ticketAction(ticket: workTicket) {
    return (ticket.stage || 'make-ready') === 'authorize' ? 'Authorize' : 'Make ready';
}

export type transactionTicket = {
    sysModule: string;
    ticketName: string;
    route?: string;
    remarks?: string;
};

export type transactionTicketBatch = {
    transactionKey: string;
    client: string;
    referenceNo: string;
    customerRefNo: string;
    remarks?: string;
    tickets: transactionTicket[];
};

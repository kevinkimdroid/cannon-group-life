// A menu module described as data. One page (views/modules/ModulePage.vue) draws every module.
//
// register: records kept by the built-in service, with a form, a status flow and row actions.
//           Actions marked `approval` go to the approvals inbox; a second person moves the record on.
// view:     rows read from Group Life (claims, members, bills...), with links into its screens.
// report:   one or more tables worked out from Group Life data, downloadable as CSV.
import type { GlField } from '@/services/grouplife/forms';

export type ColFormat = 'money' | 'date' | 'time' | 'status' | 'title' | 'yesno' | 'percent';
export type Col = { title: string; key: string; format?: ColFormat; align?: 'start' | 'end' };

export type RowAction = {
    label: string;
    /** Statuses the action is offered from. */
    from: string[];
    /** Status the record moves to (after approval, when `approval` is set). */
    to: string;
    /** Send to the approvals inbox; the record waits in PENDING_APPROVAL. */
    approval?: boolean;
    /** Extra values asked for when the action is taken (e.g. a reason or payment date). */
    fields?: GlField[];
    color?: string;
    confirm?: string;
    /** Work done in Group Life when the action is taken (e.g. posting a batch records receipts). Runs before the status changes. */
    effect?: (record: Record<string, any>) => Promise<void>;
};

export type Report = { key: string; title: string; columns: Col[]; load: () => Promise<any[]> };

export type ModuleSpec = {
    key: string;
    title: string;
    area: 'Underwriting' | 'Claims' | 'Accounts' | 'Reporting' | 'Setups';
    /** Sub-heading in its area, e.g. a Setups group. */
    group?: string;
    to: string;
    summary: string;
    kind: 'register' | 'view' | 'report';

    // register
    fields?: GlField[];
    columns?: Col[];
    /** Reference given to each new record, e.g. SUR000001. */
    numberPrefix?: string;
    /** Status a new record starts in (default ACTIVE for set-ups, DRAFT when there are actions). */
    initialStatus?: string;
    /** The status steps, drawn as a flow above the list. */
    flow?: string[];
    actions?: RowAction[];
    /** New records need approval before they take effect (set-up changes). */
    approveNew?: boolean;
    /** Work out derived values before a record is saved (totals, counts...). */
    compute?: (values: Record<string, any>) => Promise<Record<string, any>> | Record<string, any>;
    /** Group Life lists the form's selects need, loaded when the page opens. */
    lookups?: LookupName[];
    /** Anything else to load when the page opens (e.g. choices from another set-up). */
    prepare?: () => Promise<void>;

    // view
    load?: () => Promise<any[]>;
    rowTo?: (row: any) => string | null;
    primary?: { label: string; to: string; icon?: string };
    stats?: (rows: any[]) => [string, string | number][];

    // report
    reports?: Report[];

    /** Links to the Group Life screens that do this job in full. */
    related?: { title: string; to: string }[];
};

export type LookupName = 'schemes' | 'products' | 'policyholders' | 'members' | 'coinsurers' | 'claims' | 'medicalProviders' | 'dependantTypes';

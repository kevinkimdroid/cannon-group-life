export type Option = { title: string; value: any };

export type GlField = {
    key: string;
    label: string;
    type?: 'text' | 'number' | 'date' | 'select' | 'multiselect' | 'textarea' | 'checkbox' | 'file' | 'rows' | 'lookup';
    /** For type 'lookup': search the API as the user types. */
    search?: (q: string) => Promise<Option[]>;
    /** For type 'rows' with totalOf: a form field added to the running total. */
    totalExtra?: string;
    items?: Option[] | ((row: Record<string, any>, model: Record<string, any>) => Option[]);
    required?: boolean;
    /** Only shown (and sent) when this returns true. For row columns, `row` is the row. */
    show?: (row: Record<string, any>, model?: Record<string, any>) => boolean;
    hint?: string;
    cols?: number;
    default?: any;
    min?: number;
    max?: number;
    maxLength?: number;
    accept?: string;
    sensitive?: boolean;
    /** For type 'rows'. */
    columns?: GlField[];
    minRows?: number;
    maxRows?: number;
    totalOf?: string;
    totalTarget?: number;
};

export type FormSpec = {
    title: string;
    fields: GlField[];
    initial?: Record<string, any>;
    submit: (values: Record<string, any>) => Promise<any>;
    done?: (result: any) => void;
    submitLabel?: string;
    notice?: string;
    danger?: boolean;
    wide?: boolean;
};

/** A one-field "reason" form, used by reject, cancel, withdraw and similar actions. */
export function reasonForm(title: string, submit: (reason: string) => Promise<any>, done?: (r: any) => void, opts: Partial<FormSpec> = {}): FormSpec {
    return {
        title,
        fields: [{ key: 'reason', label: 'Reason', type: 'textarea', required: true }],
        submit: (v) => submit(v.reason),
        done,
        submitLabel: 'Confirm',
        ...opts
    };
}

// RFC 9457 problem details, as the Group Life API (and the built-in service) report errors.
export type FieldError = { field: string; message: string };

export class ApiProblem extends Error {
    status: number;
    code: string;
    title: string;
    detail: string;
    errors: FieldError[];

    constructor(status: number, body: any) {
        const detail = (body && typeof body === 'object' ? body.detail || body.title : body) || `Request failed (${status})`;
        super(String(detail));
        this.status = status;
        this.code = (body && body.code) || (status === 0 ? 'network' : `http-${status}`);
        this.title = (body && body.title) || '';
        this.detail = String(detail);
        this.errors = Array.isArray(body?.errors) ? body.errors : [];
    }

    /** Message to show beside an action, following the guide's error table. */
    get friendly(): string {
        if (this.status === 0) return this.detail;
        if (this.code === 'segregation-of-duties') return `${this.detail} A second person must act on this.`;
        if (this.code === 'forbidden') return 'Not permitted for your role.';
        if (this.code === 'concurrent-update') return 'Someone else changed this record. Reload it and make your change again.';
        if (this.code === 'not-found') return 'This record does not exist.';
        if (this.status >= 500) return 'A server fault occurred. Please try again.';
        return this.detail;
    }
}

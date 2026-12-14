import { reactive } from 'vue';
import { ApiProblem } from './api';

export const toastState = reactive({ show: false, text: '', color: 'success' as 'success' | 'error' | 'info' });

export function toast(text: string, color: 'success' | 'error' | 'info' = 'success') {
    toastState.text = text;
    toastState.color = color;
    toastState.show = true;
}

export function toastError(error: unknown) {
    toast(error instanceof ApiProblem ? error.friendly : String((error as any)?.message || error), 'error');
}

/** 202 Accepted answers carry an approvalRequestId: tell the maker it is waiting for a checker. */
export function toastSubmitted(result: any, what = 'Change') {
    const id = result?.approvalRequestId;
    toast(id ? `${what} sent for approval. It takes effect when a second person approves it.` : `${what} saved.`, id ? 'info' : 'success');
}

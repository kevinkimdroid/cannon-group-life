/// <reference types="vite/client" />

import 'vue';

declare module '@vue/runtime-core' {
  interface ComponentCustomProperties {
    $formatDate: (date: string | Date, locale?: string, options?: Intl.DateTimeFormatOptions) => string;
    $formatCurrency: (amount: number | string | null | undefined, currency?: string, locale?: string) => string;
    $formatFrequency: (code: string) => string;
    $formatStatus: (code: string) => string;
    $formatClientStatus: (code: string) => string;
    $formatPaymentMethod: (code: string) => string;
    $formatGender: (code: string) => string;
    $formatProductType: (code: string) => string;
  }
}

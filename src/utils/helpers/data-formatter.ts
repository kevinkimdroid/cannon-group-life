import type { App } from "vue";

export default {
  install: (app: App) => {
    app.config.globalProperties.$formatDate = (
      date: string | Date,
      locale: string = "en-GB",
      options: Intl.DateTimeFormatOptions = {}
    ): string => {
      if (!date) return "";
    
      const parsedDate = new Date(date);
      const day = ('0' + parsedDate.getDate()).slice(-2);
      const month = parsedDate.toLocaleString(locale, { month: 'short' });
      const year = parsedDate.getFullYear();
    
      return `${day}-${month}-${year}`;
    };      

    app.config.globalProperties.$formatCurrency = (
      amount: number | string | null | undefined,
      currency: string = "KES",
      locale: string = "en-KE"
    ): string => {
      if (amount == null || amount === "") return "";
      const value = typeof amount === "number" ? amount : Number(amount);
      if (Number.isNaN(value)) return String(amount);
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
      }).format(value);
    };

    app.config.globalProperties.$formatFrequency = (code: string): string => {
      const frequencyMap: Record<string, string> = {
        "S": "Semi-Annually",
        "M": "Monthly",
        "Q": "Quarterly",
        "A": "Annually",
        "F": "Single Premium"
      };
      return frequencyMap[code] || "Unknown";
    };

    app.config.globalProperties.$formatStatus = (code: string): string => {
      const statusMap: Record<string, string> = {
        "D": "Draft",
        "A": "Active",
        "R": "Reinstated",
        "S": "Surrendered",
        "L": "Lapsed",
        "M": "Matured",
        "C": "Cancelled",
        "J": "Rejected/Declined",
        "P": "Postponed",
        "V": "Accepted",
        "PU": "Paid Up",
        "DC": "Death Claim",
        "DSC": "Disability Claim",
        "FL": "Final Lapsed",
        "CPU": "Claim Paid Up",
        "PA": "Pending Acceptance"
      };
      return statusMap[code] || "Unknown";
    };

    app.config.globalProperties.$formatClientStatus = (code: string): string => {
      const statusMap: Record<string, string> = {
        "D": "Draft",
        "A": "Active",
        "R": "Reinstated",
        "I": "Inactive",
        "C": "Cancelled",
        "V": "Accepted",
        "P": "Prospect"
      };
      return statusMap[code] || "Unknown";
    };

    app.config.globalProperties.$formatPaymentMethod = (code: string): string => {
      const genderMap: Record<string, string> = {
        "CHEQUE": "Cheque",
        "BO": "Bankers_Order",
        "K": "Check-Off",
        "STF": "Staff Remmitance",
        "C": "Cash",
        "VOUCHER": " payment vouchers",
        "DD": "Direct Debit"
      };
      return genderMap[code] || "Unknown";
    };

    app.config.globalProperties.$formatGender = (code: string): string => {
      const genderMap: Record<string, string> = {
        "M": "Male",
        "F": "Female",
        "B": "Both"
      };
      return genderMap[code] || "Unknown";
    };

    app.config.globalProperties.$formatProductType = (code: string): string => {
      const frequencyMap: Record<string, string> = {
        "I": "Individual",
        "C": "Corporate"
      };
      return frequencyMap[code] || "Unknown";
    };
  },
};
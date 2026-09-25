import { defineStore } from 'pinia';
// project imports
import axios from '@/utils/axios';

interface reportType {
    reports: any;
}

const baseUrl = `${import.meta.env.VITE_REPORTS_API_URL}/reports`;
const biBaseUrl = `${import.meta.env.VITE_BI_REPORTS_API_URL}/reports`;

export const useReportsStore = defineStore({
    id: 'report',

    state: (): reportType => ({
        reports: []
    }),
    getters: {
        // Get Post from Getters
        getReports(state) {
            return state.reports;
        }
    },
    actions: {
        async fetchQoutation(reportName: String, quoteCode: string) {
            try {
                const response = await axios.post(`${baseUrl}/generateReport?reportName=${reportName}`, 
                {
                    "quo_code_param": parseInt(quoteCode)
                }, 
                {
                    responseType: 'blob' // Important: Ensures response is a binary Blob
                });
                console.log("Response Headers:", response.headers);
                

                // Ensure response is a Blob
                if (!(response.data instanceof Blob)) {
                    throw new Error("Received non-Blob response");
                }

                // Manually create a Blob with correct MIME type
                const pdfBlob = new Blob([response.data], { type: "application/pdf" });

                // Create a Blob URL
                const pdfUrl = URL.createObjectURL(pdfBlob);
                console.log("Generated PDF URL:", pdfUrl);

                // Store for display
                this.reports = pdfUrl;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async downloadQuotation(reportName: String, quoteCode: string) {
            try {
                const response = await axios.post(`${baseUrl}/generateReport?reportName=${reportName}`,
                {
                    "quo_code_param": parseInt(quoteCode)
                }, 
                {
                    responseType: 'blob' // Important: Ensures response is a binary Blob
                });
                console.log("Response Headers:", response.headers);
                

                // Ensure response is a Blob
                if (!(response.data instanceof Blob)) {
                    throw new Error("Received non-Blob response");
                }

                // Manually create a Blob with correct MIME type
                const pdfBlob = new Blob([response.data], { type: "application/pdf" });

                // Create a Blob URL
                const pdfUrl = URL.createObjectURL(pdfBlob);
                console.log("Generated PDF URL:", pdfUrl);

                // Create a temporary <a> element
                const link = document.createElement("a");
                link.href = pdfUrl;
                link.download = `Quotation_${quoteCode}.pdf`; // File name
                document.body.appendChild(link);
                link.click(); // Trigger download
                document.body.removeChild(link); // Clean up

                // Optional: Revoke URL after some time to free up memory
                setTimeout(() => URL.revokeObjectURL(pdfUrl), 10000);
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async downloadPensionStatement(polMemberCode: string, year: string) {
            try {
                const response = await axios.post(`${biBaseUrl}/generateMemberPensionStatement?reportName=pension_statement&polMemberCode=${polMemberCode}&year=${year}`, 
                null,
                {
                    responseType: 'blob'
                });
                console.log("Response Headers:", response.headers);
                

                // Ensure response is a Blob
                if (!(response.data instanceof Blob)) {
                    throw new Error("Received non-Blob response");
                }

                // Manually create a Blob with correct MIME type
                const pdfBlob = new Blob([response.data], { type: "application/pdf" });

                // Create a Blob URL
                const pdfUrl = URL.createObjectURL(pdfBlob);
                console.log("Generated PDF URL:", pdfUrl);

                const timestamp = new Date()
                .toISOString()
                .replace(/[:.]/g, '-');

                // Create a temporary <a> element
                const link = document.createElement("a");
                link.href = pdfUrl;
                link.download = `Pension_statement_${year}_${timestamp}.pdf`;
                document.body.appendChild(link);
                link.click(); // Trigger download
                document.body.removeChild(link); // Clean up

                // Optional: Revoke URL after some time to free up memory
                setTimeout(() => URL.revokeObjectURL(pdfUrl), 10000);
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        setReportData(data: any) {
            this.reports = data;  // Update the data in the store
        },
    }
});

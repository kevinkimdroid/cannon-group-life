<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import OtpForm from "@/components/proposals/OtpForm.vue";

const page = ref({ title: "Policy Administration" });
const breadcrumbs = ref([
    {
        text: "Dashboard",
        disabled: false,
        to: "/dashboard",
    },
    {
        text: "Policy Administration",
        disabled: false,
        to: "/policyAdministration",
    },
    {
        text: "Capture",
        disabled: true,
        to: "#",
    },
    {
        text: "Verification Form",
        disabled: true,
        to: "#",
    },
]);

const phoneNumber = localStorage.getItem('phoneNumber');
const maskedPhoneNumber = phoneNumber
  ? phoneNumber.replace(/\d(?=\d{4})/g, '*')
  : '';
  
const emailAddress = localStorage.getItem('emailAddress');
console.log(emailAddress);
function maskEmail(email: string | null): string {
    if (!email) return '';

    const [local, domain] = email.split('@');
    if (local.length <= 5) {
        return `${local}@${domain}`;
    }

    const firstPart = local.slice(0, 3);
    const lastPart = local.slice(-2);
    // const hidden = '.'.repeat(local.length - 5);
    const hiddenLength = local.length - (firstPart.length + lastPart.length);
    const hidden = '.'.repeat(hiddenLength);

    return `${firstPart}${hidden}${lastPart}@${domain}`;
}

const maskedEmail = maskEmail(emailAddress);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <v-row>
        <!---Chart pie cards---->
        <v-col cols="12" lg="12" xl="12" class="d-flex align-center justify-center bg-surface">
            <v-row>
                <v-col cols="12" lg="12" xl="12" class="d-flex align-center justify-center bg-surface">
                    <div class="pa-sm-6 pa-4 w-100 ">
                        <h3 class="text-h4 font-weight-semibold">Two Step Verification</h3>
                        <p class="text-subtitle-1 mt-2 text-13">
                            We sent a verification code to your mobile <strong>{{maskedPhoneNumber}}</strong> or your email <strong>{{ maskedEmail }}</strong>. Enter the code from the mobile in the field below.
                        </p>
                    </div>
                </v-col>
                <v-col cols="12" lg="6" xl="5" class="d-flex align-center justify-center bg-surface">
                    <div class="pa-sm-6 pa-4 w-100 ">
                        <OtpForm />
                    </div>
                </v-col>
            </v-row>
        </v-col>
    </v-row>
   
</template>

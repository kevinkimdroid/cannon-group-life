<script setup lang="ts">
import { ref, nextTick, computed } from 'vue';
import { useQuotesStore } from '@/stores/quotes/Quote';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';

const router = useRouter();
const store = useQuotesStore();

const storeState = useStore();
const selectedQuote = computed(() => storeState.getters.getSelectedData);

const quoteCode = selectedQuote.value || localStorage.getItem('quoteCode');
console.log(quoteCode);

if(!quoteCode || quoteCode == null) {
    router.push({ name: 'QuotesList' });
}

const otp = ref<string[]>(Array(4).fill(''));
const inputRefs = ref<(HTMLInputElement | null)[]>([]);

const setInputRef = (el: HTMLInputElement | null, index: number) => {
    inputRefs.value[index] = el;
};

const focusNext = async (index: number) => {
  if (index < otp.value.length - 1) {
    await nextTick();
    const nextInput = inputRefs.value[index + 1];
    if (nextInput) {
        nextInput.focus();
        nextInput.select();
    }
  }
};

const focusPrev = async (index: number) => {
    if (index > 0) {
        await nextTick();
        const prevInput = inputRefs.value[index - 1];
        if (prevInput) {
            prevInput.focus();
            prevInput.select();
        }
    }
};

const handleInput = (event: Event, index: number) => {
    const target = event.target as HTMLInputElement;
    const value = target.value.replace(/[^0-9]/g, '').slice(0, 1);
    otp.value[index] = value;

    if (value) {
        focusNext(index);
    }
};

const handleKeydown = (event: KeyboardEvent, index: number) => {
    if (event.key === 'Backspace' && !otp.value[index]) {
        focusPrev(index);
    }
};

const resendOtp = () => {
    store.postRegenerateOtpRequest(quoteCode);
};

const submitOtp = async () => {
    const code = otp.value.join('');
    console.log(`${quoteCode} & ${code}`);

    try {
        const response = await store.postVerifyOtpRequest(quoteCode, code);

        if (response === "Success") {
            storeState.dispatch('updateSelectedData', quoteCode);
            localStorage.setItem('quoteCode', JSON.stringify(quoteCode));
            router.push({ name: 'PaymentMethod' });
        } else {
            alert("OTP verification failed. Please try again.");
        }
    } catch (error) {
        console.error('Error saving quote:', error);
        alert("An error occurred. Please try again.");
    }
};
</script>

<template>
    <v-row>
        <v-card elevation="10" class="pa-6">
            <v-card-text>
                <div class="mt-sm-13 mt-8">
                    <v-label class="text-subtitle-1 font-weight-medium pb-2 text-lightText">
                        Type your 4-digit security code
                    </v-label>
                    <div class="d-flex justify-space-between gap-3 mb-2 verification">
                        <VTextField
                            v-for="(digit, index) in otp"
                            :key="index"
                            v-model="otp[index]"
                            :ref="(el) => setInputRef(el as HTMLInputElement | null, index)"
                            class="otp-input"
                            type="text"
                            maxlength="1"
                            @input="handleInput($event, index)"
                            @keydown="handleKeydown($event, index)"
                        />
                    </div>
                    <v-btn color="primary" size="large" block flat @click="submitOtp">Verify OTP</v-btn>
                    <h6 class="text-h6 mt-5 font-weight-regular">
                        Didn't get the code?
                        <span
                            @click="resendOtp"
                            class="text-primary text-subtitle-1 text-decoration-none pl-1 font-weight-medium cursor-pointer"
                        >
                            Resend
                        </span>
                    </h6>
                </div>
            </v-card-text>
        </v-card>
    </v-row>
</template>

<style scoped>
    .otp-input {
    text-align: center;
    font-size: 1.5rem;
    }
</style>

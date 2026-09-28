<script setup lang="ts">
import { useAuthStore } from '@/stores/auth';
import { ref } from 'vue';

const message = ref('');

function sendToWhatsApp() {
    if (!message.value.trim()) {
        alert('Please enter a message.');
        return;
    }

    const url = `https://wa.me/254700053128?text=${encodeURIComponent(message.value)}`;
    window.open(url, '_blank');
    
    // Clear message shortly after
    setTimeout(() => {
        message.value = '';
    }, 500);
}
</script>
<template>
    <v-card variant="outlined" class="bg-surface support-card">
        <v-card-item>
            <p class="section-kicker mb-1">Support Desk</p>
            <h4 class="text-h5 mb-2 section-title">Contact Cannon Group Life and Pension</h4>
            <p class="section-subtitle mb-5">Use this channel to request support, report issues, or ask for profile assistance.</p>
            <v-textarea v-model="message" variant="outlined" color="primary" placeholder="Describe your concern in detail..." rows="7" class="support-textarea"></v-textarea>
            <div class="d-flex align-center flex-wrap gap-2">
                <p class="mb-0 response-hint">Typical response time: within one business day.</p>
                <v-btn color="primary" variant="flat" class="ml-auto submit-btn" @click="sendToWhatsApp">Submit Message</v-btn>
            </div>
        </v-card-item>
    </v-card>
</template>

<style scoped>
.support-card {
    border-radius: 14px;
    border: 1px solid #e5edf7 !important;
    box-shadow: 0 10px 22px rgba(15, 23, 42, 0.06);
    background: linear-gradient(180deg, #ffffff 0%, #fbfdff 100%) !important;
}

.section-title {
    color: #0f172a;
    font-weight: 700;
}

.section-kicker {
    color: #352e74;
    font-size: 0.74rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    font-weight: 700;
}

.section-subtitle {
    color: #667085;
    font-size: 0.95rem;
}

.support-textarea :deep(.v-field) {
    border-radius: 12px;
    box-shadow: inset 0 0 0 1px #dce7f6;
    background: #ffffff;
}

.submit-btn {
    border-radius: 10px;
    height: 42px;
    font-weight: 600;
    box-shadow: 0 8px 16px rgba(53, 46, 116, 0.24);
}

.response-hint {
    color: #64748b;
    font-size: 0.82rem;
}
</style>

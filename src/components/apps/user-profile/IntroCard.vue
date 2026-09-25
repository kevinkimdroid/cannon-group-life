<script setup lang="ts">
import { useAuthStore } from '@/stores/auth';
import { AddressBookIcon, CardsIcon, LinkIcon, UserIcon } from 'vue-tabler-icons';

const authStore = useAuthStore();
</script>
<template>
    <v-row>
        <v-col cols="12">
            <v-card variant="outlined" class="bg-surface intro-card">
                <v-card-item>
                    <p class="section-kicker mb-1">Account Information</p>
                    <h4 class="text-h5 section-title mb-4">Personal Details</h4>
                    <div class="detail-tile d-flex gap-3 mb-3">
                        <UserIcon size="20" class="detail-icon" />
                        <div>
                            <p class="tile-label mb-1">Agent Name</p>
                            <span class="detail-text">{{ authStore.user?.user.agentName }}</span>
                        </div>
                    </div>
                    <div class="detail-tile d-flex gap-3 mb-3">
                        <MailIcon size="20" class="detail-icon" />
                        <div>
                            <p class="tile-label mb-1">Email Address</p>
                            <span class="detail-text">{{ authStore.user?.user.userEmail }}</span>
                        </div>
                    </div>
                    <div class="detail-tile d-flex gap-3 mb-3">
                        <CardsIcon size="20" class="detail-icon" />
                        <div>
                            <p class="tile-label mb-1">Username</p>
                            <span class="detail-text">{{ authStore.user?.user.username }}</span>
                        </div>
                    </div>
                    <div class="detail-tile d-flex gap-3 mb-3">
                        <AddressBookIcon size="20" class="detail-icon" />
                        <div>
                            <p class="tile-label mb-1">Role</p>
                            <span class="detail-text">{{ authStore.user?.user.roles[0].roleName }}</span>
                        </div>
                    </div>
                    <div class="detail-tile d-flex gap-3">
                        <LinkIcon size="20" class="detail-icon" />
                        <div>
                            <p class="tile-label mb-1">Organization</p>
                            <span class="detail-text">GEMINIA LIFE INSURANCE</span>
                        </div>
                    </div>
                </v-card-item>
            </v-card>
        </v-col>
    </v-row>
</template>

<style scoped>
.intro-card {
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
    color: #2563eb;
    font-size: 0.74rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    font-weight: 700;
}

.detail-tile {
    align-items: center;
    border: 1px solid #e8eef9;
    border-radius: 10px;
    padding: 10px 12px;
    background: #fff;
}

.detail-icon {
    color: #2563eb;
}

.tile-label {
    color: #64748b;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    font-weight: 600;
}

.detail-text {
    color: #334155;
    font-size: 0.94rem !important;
    font-weight: 500;
}
</style>

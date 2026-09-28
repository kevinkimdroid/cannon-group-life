<script setup lang="ts">
import { ref } from 'vue';
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// components
import ProfileBanner from '@/components/apps/user-profile/ProfileBanner.vue';
import IntroCard from '@/components/apps/user-profile/IntroCard.vue';
import AddPost from '@/components/apps/user-profile/AddPost.vue';

const page = ref({ title: 'Profile' });
const breadcrumbs = ref([
    {
        text: 'Dashboard',
        disabled: false,
        to: '/'
    },
    {
        text: 'Profile',
        disabled: true,
        to: '#'
    }
]);
</script>

<template>
    <div class="profile-page">
        <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
        <div class="profile-shell mt-2">
            <ProfileBanner />
            <v-row class="mt-2 profile-grid">
                <v-col cols="12" xl="4" lg="5">
                    <IntroCard />
                </v-col>
                <v-col cols="12" xl="8" lg="7">
                    <AddPost />
                </v-col>
            </v-row>
        </div>
        <v-row class="mt-2">
            <v-col cols="12">
                <v-card elevation="0" class="profile-footer-note">
                    <v-card-text class="d-flex flex-wrap align-center justify-space-between">
                        <p class="mb-0 note-title">Cannon Group Life and Pension</p>
                        <p class="mb-0 note-subtitle">Keep your profile details accurate to ensure smooth service and policy support.</p>
                    </v-card-text>
                </v-card>
            </v-col>
        </v-row>
    </div>
</template>

<style scoped>
.profile-page {
    background:
        radial-gradient(900px 320px at 8% -10%, rgba(37, 99, 235, 0.1), transparent 60%),
        radial-gradient(700px 260px at 100% -10%, rgba(79, 70, 229, 0.08), transparent 62%),
        linear-gradient(180deg, #f8fbff 0%, #f3f8ff 100%);
    border: 1px solid #e7effa;
    border-radius: 16px;
    padding: 8px 8px 14px;
}

.profile-shell {
    background: rgba(255, 255, 255, 0.7);
    border: 1px solid #e5eefa;
    border-radius: 16px;
    padding: 8px;
}

.profile-grid {
    row-gap: 8px;
}

.profile-footer-note {
    border-radius: 12px;
    border: 1px solid #e3ecf9;
    background: linear-gradient(90deg, #f8fbff 0%, #edf4ff 100%);
}

.note-title {
    color: #0f172a;
    font-weight: 700;
    font-size: 0.95rem;
}

.note-subtitle {
    color: #64748b;
    font-size: 0.88rem;
}

@media (max-width: 1400px) and (min-width: 1024px) {
    .profile-page {
        padding: 6px 6px 10px;
    }

    .note-subtitle {
        margin-top: 6px;
    }
}

@media (max-width: 960px) {
    .profile-page {
        border-radius: 10px;
        padding: 0 0 8px;
        background: transparent;
        border: 0;
    }

    .profile-shell {
        padding: 0;
        border: 0;
        background: transparent;
    }
}
</style>

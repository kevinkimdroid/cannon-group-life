<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import profileBg from '@/assets/images/backgrounds/profilebg.jpg';
import UserImage from '@/assets/images/profile/user-1.jpg';
import { useAuthStore } from '@/stores/auth';
import { useQuotesStore } from '@/stores/quotes/Quote';
import { usePoliciesStore } from '@/stores/policies/Policy';
import { hasAccessToArea } from '@/utils/helpers/has-access';
const authStore = useAuthStore();
const storeQuotes = useQuotesStore();
const storePolicies = usePoliciesStore();

const agentCode = authStore.user?.user.agentCode as string;
const userModules = ref(authStore.user?.user.roles[0].roleModules);

const isAgent = computed(() => hasAccessToArea(userModules.value, 'QUOTATIONS'));

onMounted(() => {
    if (isAgent.value) {
        storeQuotes.fetchAgentQuotes(agentCode);
        storePolicies.fetchTQAgentProposals(agentCode);
        storePolicies.fetchTQAgentPolicies(agentCode);
    }
});

const getQuotes = computed(() => storeQuotes.agentQuotes);
const getProposals = computed(() => storePolicies.agentProposals);
const getPolicies = computed(() => storePolicies.agentPolicies);

</script>

<template>
    <v-card elevation="0" class="profile-banner-card">
        <div class="banner-hero">
            <img :src="profileBg" alt="profile" class="banner-image" />
            <div class="banner-mask"></div>
            <div class="banner-copy">
                <p class="banner-kicker">Profile Overview</p>
                <h2 class="banner-title">Cannon Group Life and Pension</h2>
                <p class="banner-subtitle">Manage your account details, requests, quotes and policy engagement from one place.</p>
            </div>
        </div>

        <v-row class="px-4 pb-4 pt-2 align-center">
            <v-col cols="12" xl="4" lg="5" class="text-center text-lg-start">
                <div class="identity-wrap d-flex align-center">
                    <div class="avatar-border">
                        <v-avatar size="92" class="userImage">
                            <img :src="UserImage" width="92" alt="Profile" />
                        </v-avatar>
                    </div>
                    <div class="ml-3 text-left">
                        <h5 class="text-h5 profile-name mb-1">{{ authStore.user?.user.userFullName }}</h5>
                        <span class="profile-email">{{ authStore.user?.user.userEmail }}</span>
                    </div>
                </div>
            </v-col>

            <v-col cols="12" xl="8" lg="7">
                <v-row>
                    <v-col cols="4" class="text-center">
                        <FileDotsIcon size="18" class="stat-icon" />
                        <h4 class="text-h5 stat-value">{{ getQuotes.length }}</h4>
                        <p class="stat-label mb-0">Quotes</p>
                    </v-col>
                    <v-col cols="4" class="text-center">
                        <FileTextIcon size="18" class="stat-icon" />
                        <h4 class="text-h5 stat-value">{{ getProposals.length }}</h4>
                        <p class="stat-label mb-0">Proposals</p>
                    </v-col>
                    <v-col cols="4" class="text-center">
                        <FilesIcon size="18" class="stat-icon" />
                        <h4 class="text-h5 stat-value">{{ getPolicies.length }}</h4>
                        <p class="stat-label mb-0">Policies</p>
                    </v-col>
                </v-row>
            </v-col>
        </v-row>
    </v-card>
</template>

<style scoped>
.profile-banner-card {
    border-radius: 16px;
    border: 1px solid #e5edf8;
    box-shadow: 0 12px 26px rgba(15, 23, 42, 0.08);
    background: #fff;
    overflow: hidden;
}

.banner-hero {
    position: relative;
    height: 180px;
}

.banner-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.banner-mask {
    position: absolute;
    inset: 0;
    background: linear-gradient(100deg, rgba(44, 38, 104, 0.82) 0%, rgba(44, 38, 104, 0.35) 58%, rgba(232, 112, 39, 0.18) 100%);
}

.banner-copy {
    position: absolute;
    left: 24px;
    bottom: 18px;
    color: #fff;
    max-width: 560px;
}

.banner-kicker {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    margin-bottom: 6px;
    opacity: 0.9;
    font-weight: 700;
}

.banner-title {
    font-size: 1.55rem;
    margin-bottom: 6px;
    line-height: 1.2;
}

.banner-subtitle {
    margin: 0;
    font-size: 0.92rem;
    opacity: 0.92;
}

.avatar-border {
    background-image: linear-gradient(135deg, #352e74, #e87027);
    border-radius: 50%;
    width: 102px;
    height: 102px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.userImage {
    border: 4px solid #fff;
}

.identity-wrap {
    margin-top: -38px;
    position: relative;
    z-index: 2;
}

.profile-name {
    color: #0f172a;
    font-weight: 700;
}

.profile-email {
    color: #64748b;
    font-size: 0.92rem;
}

.stat-icon {
    color: #352e74;
}

.stat-value {
    color: #0f172a;
    font-weight: 700;
}

.stat-label {
    color: #64748b;
    font-size: 0.82rem;
}

@media (max-width: 1400px) and (min-width: 1024px) {
    .banner-hero {
        height: 165px;
    }

    .banner-title {
        font-size: 1.35rem;
    }

    .banner-subtitle {
        font-size: 0.86rem;
    }

    .avatar-border {
        width: 92px;
        height: 92px;
    }

    .profile-name {
        font-size: 1.15rem !important;
    }

    .profile-email {
        font-size: 0.84rem;
    }

    .identity-wrap {
        margin-top: -28px;
    }

    .stat-value {
        font-size: 1.2rem !important;
    }
}

@media (max-width: 1023px) {
    .banner-hero {
        height: 160px;
    }

    .banner-title {
        font-size: 1.2rem;
    }

    .banner-subtitle {
        font-size: 0.84rem;
    }

    .identity-wrap {
        margin-top: -18px;
        justify-content: center;
    }

    .banner-copy {
        left: 16px;
        right: 16px;
        max-width: none;
    }

    .profile-name,
    .profile-email {
        text-align: center;
    }

    .stat-value {
        font-size: 1.15rem !important;
    }
}
</style>

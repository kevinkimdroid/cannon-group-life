// Who the user is: from the Group Life access token when the API has its own sign-in,
// otherwise from this app's login (the API has no "current user" endpoint).
// Roles come from the token's `roles` claim; only values prefixed "GroupLife." count.
import { computed } from 'vue';
import { glClaims, glSignedIn } from './oidc';
import { GL_KEYCLOAK } from './mode';
import { useAuthStore } from '@/stores/sys-auth/authenticate';

export type GlRole =
    | 'UNDERWRITER'
    | 'POLICY_ADMIN'
    | 'BILLING_OFFICER'
    | 'CLAIMS_ASSESSOR'
    | 'CLAIMS_APPROVER'
    | 'FINANCE'
    | 'REINSURANCE_OFFICER'
    | 'AUDITOR'
    | 'SYSTEM_ADMIN';

export function useGlSession() {
    const auth = useAuthStore();
    const claims = computed<Record<string, any>>(() => {
        if (GL_KEYCLOAK) return glClaims.value;
        const u = auth.user?.user || {};
        const id = String(u.userFullName || u.userName || u.userId || '');
        return { preferred_username: id, name: u.userFullName || id };
    });
    const userId = computed<string>(() => claims.value.preferred_username || claims.value.sub || '');
    const name = computed<string>(() => claims.value.name || userId.value);
    const roles = computed<GlRole[]>(() => {
        const raw = claims.value.roles ?? claims.value.realm_access?.roles ?? [];
        return (Array.isArray(raw) ? raw : [raw])
            .filter((r: unknown) => typeof r === 'string' && r.startsWith('GroupLife.'))
            .map((r: string) => r.slice('GroupLife.'.length) as GlRole);
    });
    // A token with no GroupLife roles (for example a misconfigured client) shows everything and
    // leaves each decision to the server's checks.
    const rolesKnown = computed(() => roles.value.length > 0);

    function can(...wanted: GlRole[]) {
        if (!rolesKnown.value) return true;
        return wanted.some((r) => roles.value.includes(r));
    }

    function isMe(id?: string | null) {
        return !!id && !!userId.value && id === userId.value;
    }

    return { signedIn: glSignedIn, userId, name, roles, rolesKnown, can, isMe };
}

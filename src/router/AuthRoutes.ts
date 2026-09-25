const AuthRoutes = {
    path: '/auth',
    component: () => import('@/layouts/blank/BlankLayout.vue'),
    meta: {
        requiresAuth: false
    },
    children: [
        {
            name: 'Side Login',
            path: '/auth/login',
            component: () => import('@/views/authentication/Login.vue')
        },
        {
            name: 'Forgot Password',
            path: '/auth/forgot-password',
            component: () => import('@/views/authentication/ForgotPassword.vue')
        },
        {
            name: 'Reset Password',
            path: '/auth/reset-password',
            component: () => import('@/views/authentication/ResetPassword.vue')
        },
        {
            name: 'Error',
            path: '/auth/404',
            component: () => import('@/views/authentication/Error.vue')
        },
        {
            name: 'Maintenance',
            path: '/auth/maintenance',
            component: () => import('@/views/authentication/Maintenance.vue')
        },
    ]
};

export default AuthRoutes;

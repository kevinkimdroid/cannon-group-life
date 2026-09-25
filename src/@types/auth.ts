export type SignInCredential = {
    userName: string
    password: string
}

export type SignInResponse = {
    token: string
    user: {
        userId: string,
        userFullName: string,
        username: string,
        userEmail: string,
        agentCode: string,
        agentId: string,
        agentName: string
        roles: string[]
    }
}

export type SignUpResponse = SignInResponse

export type SignUpCredential = {
    userName: string
    email: string
    password: string
}

export type ForgotPassword = {
    agentCode: string
}

export type ResetPassword = {
    agentCode: string
    resetCode: string
    password: string
}

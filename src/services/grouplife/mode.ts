// Where the Group Life screens get their data.
//
// Built-in (the default): a Group Life service inside this app, with data kept in this browser.
//   One login (this app's own); nothing else to run.
// Remote: set VITE_GROUPLIFE_API_URL in .env to a running Group Life API. If that server needs
//   its own sign-in (Keycloak, as the front-end guide describes), also set VITE_GROUPLIFE_OIDC_ISSUER.
const env = import.meta.env;

export const GL_REMOTE: boolean = !!env.VITE_GROUPLIFE_API_URL;
export const GL_LOCAL: boolean = !GL_REMOTE;
export const GL_KEYCLOAK: boolean = GL_REMOTE && !!env.VITE_GROUPLIFE_OIDC_ISSUER;

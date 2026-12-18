export const authPath = '/api/v1/auth';

export const sessionPath = `${authPath}/session`;

export const logoutPath = `${authPath}/logout`;

export const mePath = `${authPath}/me`;

export const signInPath = `${authPath}/login/google`;

export const confirmPath = `${authPath}/login/confirm`;

export const signInParameter = 'signIn';

export const signInResults = ['ok', 'confirm', 'already', 'failed'] as const;

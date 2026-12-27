export const authPath = '/api/v1/auth';

export const loginPath = `${authPath}/login`;

export const logoutPath = `${authPath}/logout`;

export const signInPath = `${authPath}/login/google`;

export const signInParameter = 'signIn';

export const signInResults = ['ok', 'already', 'failed'] as const;

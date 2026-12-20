export const accountViews = {
    guest: { message: "Sign in to keep your patterns.", buttons: ["sign-in"] },
    signedIn: { message: "You are signed in.", buttons: ["sign-out"] },
    switchAccount: {
        message: "This Google account already has patterns. If you switch to it, what you drew as a guest stays behind.",
        buttons: ["switch-account", "stay-guest"],
    },
    signInFailed: { message: "Sign-in did not work. Please try again.", buttons: ["sign-in"] },
    signOutFailed: { message: "Sign-out did not work. Please try again.", buttons: ["sign-out"] },
};

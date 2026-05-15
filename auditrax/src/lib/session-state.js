export const SESSION_KEYS = {
  isAuthenticated: "auditrax.isAuthenticated",
  hasCompletedOnboarding: "auditrax.hasCompletedOnboarding",
  onboardingStep: "auditrax.onboardingStep",
  selectedPlan: "auditrax.selectedPlan",
  loginRedirect: "auditrax.loginRedirect",
  hasSeenIntroAnimation: "auditrax.hasSeenIntroAnimation",
};

const SESSION_ONLY_KEYS = new Set([SESSION_KEYS.hasSeenIntroAnimation]);

function getStorageForKey(key) {
  if (typeof window === "undefined") return null;
  return SESSION_ONLY_KEYS.has(key) ? window.sessionStorage : window.localStorage;
}

export function getSessionValue(key, fallback = "") {
  if (typeof window === "undefined") return fallback;
  const storage = getStorageForKey(key);
  return storage?.getItem(key) ?? fallback;
}
export function setSessionValue(key, value) {
  const storage = getStorageForKey(key);
  if (storage) storage.setItem(key, String(value));
}
export function clearSessionValue(key) {
  const storage = getStorageForKey(key);
  if (storage) storage.removeItem(key);
}
export function isAuthenticated() { return getSessionValue(SESSION_KEYS.isAuthenticated) === "true"; }
export function hasCompletedOnboarding() { return getSessionValue(SESSION_KEYS.hasCompletedOnboarding) === "true"; }
export function signInSession() { setSessionValue(SESSION_KEYS.isAuthenticated, "true"); }
export function completeOnboardingSession() { setSessionValue(SESSION_KEYS.hasCompletedOnboarding, "true"); clearSessionValue(SESSION_KEYS.onboardingStep); }
export function signOutSession() {
  clearSessionValue(SESSION_KEYS.isAuthenticated);
  clearSessionValue(SESSION_KEYS.hasCompletedOnboarding);
  clearSessionValue(SESSION_KEYS.loginRedirect);
  clearSessionValue(SESSION_KEYS.onboardingStep);
}



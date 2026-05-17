export const SESSION_KEYS = {
  isAuthenticated: "auditrax.isAuthenticated",
  hasCompletedOnboarding: "auditrax.hasCompletedOnboarding",
  onboardingStep: "auditrax.onboardingStep",
  selectedPlan: "auditrax.selectedPlan",
  loginRedirect: "auditrax.loginRedirect",
  hasSeenIntroAnimation: "auditrax.hasSeenIntroAnimation",
  userId: "auditrax.userId",
  userName: "auditrax.userName",
  userEmail: "auditrax.userEmail",
  userInitials: "auditrax.userInitials",
  userAvatarUrl: "auditrax.userAvatarUrl",
  userRole: "auditrax.userRole",
  userOnboardingComplete: "auditrax.userOnboardingComplete",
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
export function hasCompletedOnboarding() {
  const explicit = getSessionValue(SESSION_KEYS.userOnboardingComplete, "");
  if (explicit === "true" || explicit === "false") return explicit === "true";
  return getSessionValue(SESSION_KEYS.hasCompletedOnboarding) === "true";
}
export function signInSession() { setSessionValue(SESSION_KEYS.isAuthenticated, "true"); }
export function completeOnboardingSession() {
  setSessionValue(SESSION_KEYS.hasCompletedOnboarding, "true");
  setSessionValue(SESSION_KEYS.userOnboardingComplete, "true");
  clearSessionValue(SESSION_KEYS.onboardingStep);

  const user = getSessionUser();
  if (user) {
    setSessionUser({ ...user, onboardingComplete: true });
  }
}
export function buildUserInitials({ name = "", email = "" } = {}) {
  const normalizedName = String(name).trim();
  if (normalizedName) {
    const words = normalizedName.split(/\s+/).filter(Boolean);
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
  }

  const normalizedEmail = String(email).trim();
  if (!normalizedEmail) return "AU";

  const local = normalizedEmail.split("@")[0] ?? "";
  if (!local) return "AU";
  return local.slice(0, 2).toUpperCase();
}
export function setSessionUser(user = {}) {
  const id = String(user.id ?? "").trim();
  const name = String(user.name ?? "").trim();
  const email = String(user.email ?? "").trim();
  const avatarUrl = String(user.avatarUrl ?? "").trim();
  const role = String(user.role ?? "").trim().toLowerCase();
  const hasOnboardingFlag = typeof user.onboardingComplete === "boolean";
  const onboardingComplete = hasOnboardingFlag ? Boolean(user.onboardingComplete) : null;
  const initials =
    String(user.initials ?? "").trim().toUpperCase() ||
    buildUserInitials({ name, email });

  if (id) setSessionValue(SESSION_KEYS.userId, id);
  else clearSessionValue(SESSION_KEYS.userId);

  if (name) setSessionValue(SESSION_KEYS.userName, name);
  else clearSessionValue(SESSION_KEYS.userName);

  if (email) setSessionValue(SESSION_KEYS.userEmail, email);
  else clearSessionValue(SESSION_KEYS.userEmail);

  if (initials) setSessionValue(SESSION_KEYS.userInitials, initials);
  else clearSessionValue(SESSION_KEYS.userInitials);

  if (avatarUrl) setSessionValue(SESSION_KEYS.userAvatarUrl, avatarUrl);
  else clearSessionValue(SESSION_KEYS.userAvatarUrl);

  if (role) setSessionValue(SESSION_KEYS.userRole, role);
  else clearSessionValue(SESSION_KEYS.userRole);

  if (hasOnboardingFlag) {
    setSessionValue(SESSION_KEYS.userOnboardingComplete, String(onboardingComplete));
    setSessionValue(SESSION_KEYS.hasCompletedOnboarding, String(onboardingComplete));
  }
}
export function getSessionUser() {
  const id = getSessionValue(SESSION_KEYS.userId, "");
  const name = getSessionValue(SESSION_KEYS.userName, "");
  const email = getSessionValue(SESSION_KEYS.userEmail, "");
  const avatarUrl = getSessionValue(SESSION_KEYS.userAvatarUrl, "");
  const role = getSessionValue(SESSION_KEYS.userRole, "");
  const onboardingRaw = getSessionValue(SESSION_KEYS.userOnboardingComplete, "");
  const onboardingComplete =
    onboardingRaw === "true" || onboardingRaw === "false"
      ? onboardingRaw === "true"
      : hasCompletedOnboarding();
  const initials =
    getSessionValue(SESSION_KEYS.userInitials, "") ||
    buildUserInitials({ name, email });

  if (!id && !name && !email && !avatarUrl && !initials && !role) return null;

  return {
    id,
    name,
    email,
    initials,
    avatarUrl,
    role,
    onboardingComplete,
  };
}
export function clearSessionUser() {
  clearSessionValue(SESSION_KEYS.userId);
  clearSessionValue(SESSION_KEYS.userName);
  clearSessionValue(SESSION_KEYS.userEmail);
  clearSessionValue(SESSION_KEYS.userInitials);
  clearSessionValue(SESSION_KEYS.userAvatarUrl);
  clearSessionValue(SESSION_KEYS.userRole);
  clearSessionValue(SESSION_KEYS.userOnboardingComplete);
}
export function signOutSession() {
  clearSessionValue(SESSION_KEYS.isAuthenticated);
  clearSessionValue(SESSION_KEYS.hasCompletedOnboarding);
  clearSessionValue(SESSION_KEYS.loginRedirect);
  clearSessionValue(SESSION_KEYS.onboardingStep);
  clearSessionUser();
}



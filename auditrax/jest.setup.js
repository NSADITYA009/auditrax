import "@testing-library/jest-dom";

import { TextDecoder, TextEncoder } from "util";

if (!globalThis.TextEncoder) {
  globalThis.TextEncoder = TextEncoder;
}

if (!globalThis.TextDecoder) {
  globalThis.TextDecoder = TextDecoder;
}

globalThis.__mockRouter = {
  push: jest.fn(),
  replace: jest.fn(),
  refresh: jest.fn(),
  back: jest.fn(),
  forward: jest.fn(),
  prefetch: jest.fn(),
};

globalThis.__mockPathname = "/";
globalThis.__mockSearchParams = new URLSearchParams();
globalThis.__mockParams = {};
globalThis.__mockSession = { data: null, status: "unauthenticated" };
globalThis.__mockSignIn = jest.fn();
globalThis.__mockSignOut = jest.fn();

globalThis.__mockServices = {
  getCurrentUser: jest.fn(),
  getOrganisation: jest.fn(),
  updateOrganisation: jest.fn(),
  listOrganisationMembers: jest.fn(),
  inviteOrganisationMember: jest.fn(),
  updateOrganisationMemberRole: jest.fn(),
  removeOrganisationMember: jest.fn(),
  getInviteCode: jest.fn(),
  regenerateInviteCode: jest.fn(),
  listStandards: jest.fn(),
  createCustomStandard: jest.fn(),
  listAssessments: jest.fn(),
  getAssessmentCategories: jest.fn(),
  getAssessmentByControlId: jest.fn(),
  reEvaluateAssessment: jest.fn(),
  listEvidenceItems: jest.fn(),
  listEvidenceSources: jest.fn(),
  getEvidenceById: jest.fn(),
  addEvidenceItem: jest.fn(),
  removeEvidenceItem: jest.fn(),
  reprocessEvidenceItem: jest.fn(),
  syncEvidenceSource: jest.fn(),
  getDashboardOverview: jest.fn(),
  startAuditCycle: jest.fn(),
  getAuditJobStatus: jest.fn(),
  cancelAuditCycle: jest.fn(),
  getReportData: jest.fn(),
  generateReport: jest.fn(),
  listPlans: jest.fn(),
  selectPlan: jest.fn(),
  listTickets: jest.fn(),
  createTicket: jest.fn(),
};

globalThis.__mockSessionState = {
  SESSION_KEYS: {
    hasCompletedOnboarding: "auditrax.hasCompletedOnboarding",
    onboardingStep: "auditrax.onboardingStep",
    loginRedirect: "auditrax.loginRedirect",
    selectedPlan: "auditrax.selectedPlan",
    user: "auditrax.user",
  },
  getSessionValue: jest.fn(),
  setSessionValue: jest.fn(),
  clearSessionValue: jest.fn(),
  isAuthenticated: jest.fn(),
  hasCompletedOnboarding: jest.fn(),
  signInSession: jest.fn(),
  completeOnboardingSession: jest.fn(),
  buildUserInitials: jest.fn(({ name = "", email = "" } = {}) =>
    String(name || email || "AU")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "AU"
  ),
  setSessionUser: jest.fn(),
  getSessionUser: jest.fn(),
  clearSessionUser: jest.fn(),
  signOutSession: jest.fn(),
};

function mockCleanMotionProps(props) {
  const {
    animate,
    exit,
    initial,
    layout,
    layoutId,
    transition,
    variants,
    viewport,
    whileHover,
    whileInView,
    whileTap,
    ...rest
  } = props;
  return rest;
}

function mockCreateMotionProxy() {
  const React = require("react");
  return new Proxy(
    {},
    {
      get: (_target, element) =>
        React.forwardRef(({ children, ...props }, ref) =>
          React.createElement(element, { ...mockCleanMotionProps(props), ref }, children)
        ),
    }
  );
}

jest.mock("next/navigation", () => ({
  useRouter: () => globalThis.__mockRouter,
  usePathname: () => globalThis.__mockPathname,
  useSearchParams: () => globalThis.__mockSearchParams,
  useParams: () => globalThis.__mockParams,
  redirect: jest.fn(),
}));

jest.mock("next-auth/react", () => ({
  useSession: () => globalThis.__mockSession,
  signIn: (...args) => globalThis.__mockSignIn(...args),
  signOut: (...args) => globalThis.__mockSignOut(...args),
  SessionProvider: ({ children }) => children,
}));

jest.mock("@/lib/services", () => ({
  getCurrentUser: (...args) => globalThis.__mockServices.getCurrentUser(...args),
  getOrganisation: (...args) => globalThis.__mockServices.getOrganisation(...args),
  updateOrganisation: (...args) => globalThis.__mockServices.updateOrganisation(...args),
  listOrganisationMembers: (...args) => globalThis.__mockServices.listOrganisationMembers(...args),
  inviteOrganisationMember: (...args) => globalThis.__mockServices.inviteOrganisationMember(...args),
  updateOrganisationMemberRole: (...args) => globalThis.__mockServices.updateOrganisationMemberRole(...args),
  removeOrganisationMember: (...args) => globalThis.__mockServices.removeOrganisationMember(...args),
  getInviteCode: (...args) => globalThis.__mockServices.getInviteCode(...args),
  regenerateInviteCode: (...args) => globalThis.__mockServices.regenerateInviteCode(...args),
  listStandards: (...args) => globalThis.__mockServices.listStandards(...args),
  createCustomStandard: (...args) => globalThis.__mockServices.createCustomStandard(...args),
  listAssessments: (...args) => globalThis.__mockServices.listAssessments(...args),
  getAssessmentCategories: (...args) => globalThis.__mockServices.getAssessmentCategories(...args),
  getAssessmentByControlId: (...args) => globalThis.__mockServices.getAssessmentByControlId(...args),
  reEvaluateAssessment: (...args) => globalThis.__mockServices.reEvaluateAssessment(...args),
  listEvidenceItems: (...args) => globalThis.__mockServices.listEvidenceItems(...args),
  listEvidenceSources: (...args) => globalThis.__mockServices.listEvidenceSources(...args),
  getEvidenceById: (...args) => globalThis.__mockServices.getEvidenceById(...args),
  addEvidenceItem: (...args) => globalThis.__mockServices.addEvidenceItem(...args),
  removeEvidenceItem: (...args) => globalThis.__mockServices.removeEvidenceItem(...args),
  reprocessEvidenceItem: (...args) => globalThis.__mockServices.reprocessEvidenceItem(...args),
  syncEvidenceSource: (...args) => globalThis.__mockServices.syncEvidenceSource(...args),
  getDashboardOverview: (...args) => globalThis.__mockServices.getDashboardOverview(...args),
  startAuditCycle: (...args) => globalThis.__mockServices.startAuditCycle(...args),
  getAuditJobStatus: (...args) => globalThis.__mockServices.getAuditJobStatus(...args),
  cancelAuditCycle: (...args) => globalThis.__mockServices.cancelAuditCycle(...args),
  getReportData: (...args) => globalThis.__mockServices.getReportData(...args),
  generateReport: (...args) => globalThis.__mockServices.generateReport(...args),
  listPlans: (...args) => globalThis.__mockServices.listPlans(...args),
  selectPlan: (...args) => globalThis.__mockServices.selectPlan(...args),
  listTickets: (...args) => globalThis.__mockServices.listTickets(...args),
  createTicket: (...args) => globalThis.__mockServices.createTicket(...args),
}));

jest.mock("@/lib/session-state", () => ({
  SESSION_KEYS: globalThis.__mockSessionState.SESSION_KEYS,
  getSessionValue: (...args) => globalThis.__mockSessionState.getSessionValue(...args),
  setSessionValue: (...args) => globalThis.__mockSessionState.setSessionValue(...args),
  clearSessionValue: (...args) => globalThis.__mockSessionState.clearSessionValue(...args),
  isAuthenticated: (...args) => globalThis.__mockSessionState.isAuthenticated(...args),
  hasCompletedOnboarding: (...args) => globalThis.__mockSessionState.hasCompletedOnboarding(...args),
  signInSession: (...args) => globalThis.__mockSessionState.signInSession(...args),
  completeOnboardingSession: (...args) => globalThis.__mockSessionState.completeOnboardingSession(...args),
  buildUserInitials: (...args) => globalThis.__mockSessionState.buildUserInitials(...args),
  setSessionUser: (...args) => globalThis.__mockSessionState.setSessionUser(...args),
  getSessionUser: (...args) => globalThis.__mockSessionState.getSessionUser(...args),
  clearSessionUser: (...args) => globalThis.__mockSessionState.clearSessionUser(...args),
  signOutSession: (...args) => globalThis.__mockSessionState.signOutSession(...args),
}));

jest.mock("framer-motion", () => ({
  AnimatePresence: ({ children }) => children,
  motion: mockCreateMotionProxy(),
  useInView: () => true,
  useReducedMotion: () => true,
}));

jest.mock("motion/react", () => ({
  motion: mockCreateMotionProxy(),
  useReducedMotion: () => true,
}));

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

class MockIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = MockResizeObserver;
globalThis.IntersectionObserver = MockIntersectionObserver;

window.HTMLElement.prototype.scrollIntoView = jest.fn();
window.requestAnimationFrame = (callback) => window.setTimeout(callback, 0);
window.cancelAnimationFrame = (id) => window.clearTimeout(id);

Object.defineProperty(navigator, "clipboard", {
  configurable: true,
  writable: true,
  value: {
    writeText: jest.fn(),
  },
});

try {
  Object.defineProperty(window, "location", {
    configurable: true,
    writable: true,
    value: {
      ...window.location,
      assign: jest.fn(),
    },
  });
} catch {
  try {
    Object.defineProperty(window.location, "assign", {
      configurable: true,
      value: jest.fn(),
    });
  } catch {
    // Some jsdom versions lock location.assign; tests still assert auth cleanup.
  }
}

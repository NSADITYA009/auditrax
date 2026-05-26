import { render, screen, waitFor } from "@testing-library/react";

import SettingsPage from "@/app/app/settings/page";

import {
  createUser,
  mockFetch,
  mockSessionOwner,
  mockSessionState,
  mockSignOut,
  resetTestMocks,
  setMockSession,
} from "./test-utils";

beforeEach(() => {
  resetTestMocks();
  setMockSession(mockSessionOwner);
});

describe("SettingsPage", () => {
  it("renders profile name, email, role-related settings, and password form", () => {
    render(<SettingsPage />);

    expect(screen.getByText(/^settings$/i)).toBeInTheDocument();
    expect(screen.getByText(/olivia owner/i)).toBeInTheDocument();
    expect(screen.getByText(/owner@auditrax\.test/i)).toBeInTheDocument();
    expect(screen.getByText(/security settings/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/current password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/new password/i)).toBeInTheDocument();
  });

  it("blocks an empty password change", async () => {
    const user = createUser();
    render(<SettingsPage />);

    await user.click(screen.getByRole("button", { name: /update password/i }));

    expect(screen.getByText(/please fill in both current and new passwords/i)).toBeInTheDocument();
    expect(mockFetch()).not.toHaveBeenCalledWith("/api/auth/change-password", expect.anything());
  });

  it("submits a valid password change through the mocked API", async () => {
    const user = createUser();
    render(<SettingsPage />);

    await user.type(screen.getByLabelText(/current password/i), "old-password");
    await user.type(screen.getByLabelText(/new password/i), "new-password");
    await user.click(screen.getByRole("button", { name: /update password/i }));

    await waitFor(() => {
      expect(mockFetch()).toHaveBeenCalledWith(
        "/api/auth/change-password",
        expect.objectContaining({ method: "POST" })
      );
      expect(screen.getByText(/password updated/i)).toBeInTheDocument();
    });
  });

  it("notification toggles update their local checked state", async () => {
    const user = createUser();
    render(<SettingsPage />);

    const weeklySummary = screen.getByLabelText(/weekly compliance summary/i);
    expect(weeklySummary).not.toBeChecked();

    await user.click(weeklySummary);
    expect(weeklySummary).toBeChecked();
  });

  it("logs out by clearing mocked session state and calling NextAuth signOut", async () => {
    const user = createUser();
    render(<SettingsPage />);

    await user.click(screen.getByRole("button", { name: /logout/i }));

    await waitFor(() => {
      expect(mockSessionState().signOutSession).toHaveBeenCalled();
      expect(mockSignOut()).toHaveBeenCalledWith({ redirect: false });
    });
  });
});

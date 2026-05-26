import { render, screen, waitFor } from "@testing-library/react";

import { PublicNavbar } from "@/components/homepage/PublicNavbar";

import {
  createUser,
  mockRouter,
  mockSessionState,
  mockSessionOwner,
  mockSignOut,
  resetTestMocks,
  setMockSession,
} from "./test-utils";

beforeEach(() => {
  resetTestMocks();
});

describe("PublicNavbar", () => {
  it("renders the main public navigation links", () => {
    render(<PublicNavbar />);

    expect(screen.getByRole("link", { name: /home/i })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: /standards/i })).toHaveAttribute("href", "/standards");
    expect(screen.getByRole("link", { name: /subscription/i })).toHaveAttribute("href", "/subscription");
    expect(screen.getByRole("link", { name: /contact/i })).toHaveAttribute("href", "/contact");
    expect(screen.getByRole("link", { name: /about/i })).toHaveAttribute("href", "/about");
  });

  it("shows sign in and get started controls when there is no session", () => {
    render(<PublicNavbar />);

    expect(screen.getByRole("link", { name: /sign in/i })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: /get started/i })).toHaveAttribute("href", "/signup");
    expect(screen.queryByRole("button", { name: /sign out/i })).not.toBeInTheDocument();
  });

  it("shows profile, dashboard, and sign out controls when signed in", () => {
    setMockSession(mockSessionOwner);

    render(<PublicNavbar />);

    expect(screen.getByLabelText(/go to dashboard/i)).toHaveAttribute("href", "/dashboard");
    expect(screen.getAllByRole("button", { name: /sign out/i }).length).toBeGreaterThan(0);
  });

  it("clears the local session and calls NextAuth signOut", async () => {
    const user = createUser();
    setMockSession(mockSessionOwner);

    render(<PublicNavbar />);
    await user.click(screen.getAllByRole("button", { name: /sign out/i })[0]);

    await waitFor(() => {
      expect(mockSessionState().signOutSession).toHaveBeenCalled();
      expect(mockSignOut()).toHaveBeenCalledWith({ redirect: false });
      expect(mockRouter().replace).toHaveBeenCalledWith("/");
      expect(mockRouter().refresh).toHaveBeenCalled();
    });
  });
});

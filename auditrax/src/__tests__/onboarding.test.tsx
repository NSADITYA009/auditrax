import { render, screen, waitFor } from "@testing-library/react";

import OnboardingPage from "@/app/onboarding/page";

import {
  createUser,
  mockFetch,
  mockRouter,
  mockSessionNoOrg,
  resetTestMocks,
  setMockSession,
} from "./test-utils";

beforeEach(() => {
  resetTestMocks();
  setMockSession(mockSessionNoOrg);
});

describe("OnboardingPage", () => {
  it("renders step 1 organisation setup", () => {
    render(<OnboardingPage />);

    expect(screen.getByRole("heading", { name: /onboarding/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /create or join organisation/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/organisation name/i)).toBeInTheDocument();
  });

  it("blocks an empty organisation name", async () => {
    const user = createUser();
    render(<OnboardingPage />);

    await user.click(screen.getByRole("button", { name: /continue/i }));

    expect(await screen.findByText(/please complete the organisation fields/i)).toBeInTheDocument();
    expect(mockFetch()).not.toHaveBeenCalledWith("/api/organisations", expect.anything());
  });

  it("creates an organisation and shows ISO standard selection", async () => {
    const user = createUser();
    render(<OnboardingPage />);

    await user.type(screen.getByPlaceholderText(/organisation name/i), "Audit Sandbox");
    await user.click(screen.getByRole("button", { name: /continue/i }));

    await waitFor(() => {
      expect(mockFetch()).toHaveBeenCalledWith(
        "/api/organisations",
        expect.objectContaining({ method: "POST" })
      );
    });
    expect(await screen.findByRole("heading", { name: /select standard/i })).toBeInTheDocument();
    expect(screen.getByText(/iso\/iec 27001:2022/i)).toBeInTheDocument();
  });

  it("joins an organisation through the invite code flow", async () => {
    const user = createUser();
    render(<OnboardingPage />);

    await user.click(screen.getByRole("button", { name: /join organisation/i }));
    await user.type(screen.getByPlaceholderText(/invite code/i), "JOIN-1234");
    await user.click(screen.getByRole("button", { name: /continue/i }));

    await waitFor(() => {
      expect(mockFetch()).toHaveBeenCalledWith(
        "/api/organisations/join",
        expect.objectContaining({ method: "POST" })
      );
    });
  });

  it("routes toward the dashboard from the final review step", async () => {
    const user = createUser();
    render(<OnboardingPage />);

    await user.type(screen.getByPlaceholderText(/organisation name/i), "Audit Sandbox");
    await user.click(screen.getByRole("button", { name: /continue/i }));
    expect(await screen.findByRole("heading", { name: /select standard/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /continue/i }));
    expect(await screen.findByRole("heading", { name: /connect evidence/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /skip for now/i }));
    await user.click(screen.getByRole("button", { name: /continue/i }));
    expect(await screen.findByRole("heading", { name: /review and start ai audit/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /start ai audit/i }));

    expect(mockRouter().push).toHaveBeenCalledWith("/dashboard");
  });
});

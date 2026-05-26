import { render, screen, waitFor } from "@testing-library/react";

import LoginPage from "@/app/login/page";
import { LoginForm } from "@/components/auth/LoginForm";

import {
  createUser,
  jsonResponse,
  mockFetch,
  mockRouter,
  mockSessionMember,
  mockSessionNoOrg,
  mockSignIn,
  resetTestMocks,
  setMockSearchParams,
} from "./test-utils";

beforeEach(() => {
  resetTestMocks();
});

describe("LoginForm", () => {
  it("renders email, password, and Google sign-in controls", () => {
    render(<LoginForm onSubmit={jest.fn()} onGoogleAuth={jest.fn()} />);

    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /continue with google/i })).toBeInTheDocument();
  });

  it("blocks empty submissions with validation messages", async () => {
    const user = createUser();
    const onSubmit = jest.fn();
    render(<LoginForm onSubmit={onSubmit} onGoogleAuth={jest.fn()} />);

    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("shows an error state when credentials are rejected", async () => {
    const user = createUser();
    render(<LoginForm onSubmit={jest.fn().mockRejectedValue(new Error("No"))} onGoogleAuth={jest.fn()} />);

    await user.type(screen.getByLabelText(/email address/i), "bad@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "password");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(await screen.findByText(/unable to sign in/i)).toBeInTheDocument();
  });
});

describe("LoginPage", () => {
  it("calls credentials signIn and routes invited/member users to the app dashboard", async () => {
    const user = createUser();
    mockFetch().mockImplementation((input: RequestInfo | URL) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("/api/auth/me")) {
        return jsonResponse({ user: mockSessionMember.user });
      }
      return jsonResponse({});
    });

    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email address/i), "member@auditrax.test");
    await user.type(screen.getByLabelText(/^password$/i), "password");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    await waitFor(() => {
      expect(mockSignIn()).toHaveBeenCalledWith("credentials", {
        redirect: false,
        email: "member@auditrax.test",
        password: "password",
      });
      expect(mockRouter().push).toHaveBeenCalledWith("/app/dashboard");
    });
  });

  it("routes owner/admin users without an organisation to onboarding", async () => {
    const user = createUser();
    mockFetch().mockImplementation((input: RequestInfo | URL) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("/api/auth/me")) {
        return jsonResponse({ user: mockSessionNoOrg.user });
      }
      return jsonResponse({});
    });

    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email address/i), "admin@auditrax.test");
    await user.type(screen.getByLabelText(/^password$/i), "password");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    await waitFor(() => {
      expect(mockRouter().push).toHaveBeenCalledWith("/onboarding");
    });
  });

  it("calls Google signIn with the safe callback route", async () => {
    const user = createUser();
    setMockSearchParams("redirect=/app/dashboard");

    render(<LoginPage />);

    await user.click(screen.getByRole("button", { name: /continue with google/i }));

    await waitFor(() => {
      expect(mockSignIn()).toHaveBeenCalledWith("google", {
        callbackUrl: "/app/dashboard",
      });
    });
  });

  it("shows a generic form error when mocked signIn fails", async () => {
    const user = createUser();
    mockSignIn().mockResolvedValueOnce({ ok: false });

    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email address/i), "member@auditrax.test");
    await user.type(screen.getByLabelText(/^password$/i), "password");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(await screen.findByText(/unable to sign in/i)).toBeInTheDocument();
  });
});

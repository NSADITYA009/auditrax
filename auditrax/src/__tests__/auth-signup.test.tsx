import { render, screen, waitFor } from "@testing-library/react";

import SignupPage from "@/app/signup/page";
import { SignupForm } from "@/components/auth/SignupForm";

import {
  createUser,
  mockFetch,
  mockRouter,
  mockSignIn,
  resetTestMocks,
  setMockSearchParams,
} from "./test-utils";

beforeEach(() => {
  resetTestMocks();
});

describe("SignupForm", () => {
  it("renders the expected required fields and Google sign-up", () => {
    render(<SignupForm onSubmit={jest.fn()} onGoogleAuth={jest.fn()} />);

    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/work email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/i agree/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /sign up with google/i })).toBeInTheDocument();
  });

  it("blocks empty required fields", async () => {
    const user = createUser();
    const onSubmit = jest.fn();
    render(<SignupForm onSubmit={onSubmit} onGoogleAuth={jest.fn()} />);

    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(await screen.findByText(/full name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/work email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/^password is required\.$/i)).toBeInTheDocument();
    expect(screen.getByText(/confirm password is required/i)).toBeInTheDocument();
    expect(screen.getByText(/you must accept/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("SignupPage", () => {
  it("still renders when a selected plan query exists", () => {
    setMockSearchParams("plan=Pro");

    render(<SignupPage />);

    expect(screen.getByRole("heading", { name: /create your account/i })).toBeInTheDocument();
  });

  it("posts a valid signup, signs in, and routes to onboarding", async () => {
    const user = createUser();
    render(<SignupPage />);

    await user.type(screen.getByLabelText(/full name/i), "New User");
    await user.type(screen.getByLabelText(/work email/i), "new@auditrax.test");
    await user.type(screen.getByLabelText(/^password$/i), "password123");
    await user.type(screen.getByLabelText(/confirm password/i), "password123");
    await user.click(screen.getByLabelText(/i agree/i));
    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(mockFetch()).toHaveBeenCalledWith(
        "/api/auth/login",
        expect.objectContaining({ method: "POST" })
      );
      expect(mockSignIn()).toHaveBeenCalledWith("credentials", {
        redirect: false,
        email: "new@auditrax.test",
        password: "password123",
      });
      expect(mockRouter().push).toHaveBeenCalledWith("/onboarding");
    });
  });
});

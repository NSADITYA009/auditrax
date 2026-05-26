import { render, screen, waitFor } from "@testing-library/react";

import AppSubscriptionPage from "@/app/app/subscription/page";
import { SubscriptionPage } from "@/components/subscription/SubscriptionPage";

import {
  createUser,
  mockServices,
  resetTestMocks,
} from "./test-utils";

beforeEach(() => {
  resetTestMocks();
});

describe("public SubscriptionPage", () => {
  it("renders Standard, Pro, and Enterprise plan cards", () => {
    render(<SubscriptionPage />);

    expect(screen.getAllByText(/standard/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/^pro$/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/enterprise/i).length).toBeGreaterThan(0);
  });

  it("monthly/yearly billing toggle changes displayed prices", async () => {
    const user = createUser();
    render(<SubscriptionPage />);

    expect(screen.getByText(/aud 450/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /yearly/i }));

    expect(screen.getByText(/aud 5,000/i)).toBeInTheDocument();
    expect(screen.getAllByText(/\/year/i).length).toBeGreaterThan(0);
  });

  it("public plan CTAs route to signup or contact", () => {
    render(<SubscriptionPage />);

    expect(screen.getByRole("link", { name: /start standard/i })).toHaveAttribute(
      "href",
      "/signup?plan=Standard"
    );
    expect(screen.getByRole("link", { name: /choose pro/i })).toHaveAttribute(
      "href",
      "/signup?plan=Pro"
    );
    expect(screen.getAllByRole("link", { name: /contact sales/i })[0]).toHaveAttribute("href", "/contact");
  });
});

describe("app SubscriptionPage", () => {
  it("renders app plan cards from mocked services", async () => {
    render(<AppSubscriptionPage />);

    expect(await screen.findByRole("heading", { name: /^subscription$/i })).toBeInTheDocument();
    expect(screen.getAllByText(/current plan/i).length).toBeGreaterThan(0);
    expect((await screen.findAllByText(/standard/i)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/enterprise/i).length).toBeGreaterThan(0);
  });

  it("selecting an app plan calls the mocked selectPlan service", async () => {
    const user = createUser();
    render(<AppSubscriptionPage />);

    await screen.findAllByText(/standard/i);
    await user.click(screen.getAllByRole("button", { name: /manage plan/i })[0]);

    await waitFor(() => {
      expect(mockServices().selectPlan).toHaveBeenCalledWith("Standard");
      expect(screen.getByText(/standard plan selected/i)).toBeInTheDocument();
    });
  });
});

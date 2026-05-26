import { render, screen, waitFor } from "@testing-library/react";

import ReportsPage from "@/app/app/reports/page";

import {
  createUser,
  mockServices,
  resetTestMocks,
} from "./test-utils";

beforeEach(() => {
  resetTestMocks();
});

describe("ReportsPage", () => {
  it("renders report summary sections from mocked report data", async () => {
    render(<ReportsPage />);

    expect(await screen.findByRole("heading", { name: /compliance report/i })).toBeInTheDocument();
    expect(screen.getByText(/executive summary/i)).toBeInTheDocument();
    expect(screen.getByText(/compliance score summary/i)).toBeInTheDocument();
    expect(screen.getByText(/key findings/i)).toBeInTheDocument();
    expect(screen.getByText(/evidence summary/i)).toBeInTheDocument();
    expect(screen.getByText(/recommended roadmap/i)).toBeInTheDocument();
  });

  it("generates a report through the mocked service", async () => {
    const user = createUser();
    render(<ReportsPage />);

    await screen.findByRole("heading", { name: /compliance report/i });
    await user.click(screen.getByRole("button", { name: /generate report/i }));

    await waitFor(() => {
      expect(mockServices().generateReport).toHaveBeenCalled();
      expect(screen.getByText(/compliance report v2 generated/i)).toBeInTheDocument();
    });
  });

  it("shows prepared demo messages for PDF and CSV export buttons", async () => {
    const user = createUser();
    render(<ReportsPage />);

    await screen.findByRole("heading", { name: /compliance report/i });
    await user.click(screen.getByRole("button", { name: /export pdf/i }));
    expect(screen.getByText(/pdf export prepared for download/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /export csv/i }));
    expect(screen.getByText(/csv export prepared for download/i)).toBeInTheDocument();
  });
});

import { render, screen, waitFor } from "@testing-library/react";

import DashboardPage from "@/app/app/dashboard/page";

import {
  createUser,
  mockDashboardOverview,
  mockServices,
  resetTestMocks,
} from "./test-utils";

beforeEach(() => {
  resetTestMocks();
});

describe("DashboardPage", () => {
  it("renders the dashboard heading, compliance overview, and Start Audit button", async () => {
    render(<DashboardPage />);

    expect(await screen.findByRole("heading", { name: /^dashboard$/i })).toBeInTheDocument();
    expect(screen.getByText(/compliance overview/i)).toBeInTheDocument();
    expect(screen.getAllByText(/42%/i).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /start audit/i })).toBeInTheDocument();
  });

  it("clicking Start Audit calls the mocked audit starter", async () => {
    const user = createUser();
    render(<DashboardPage />);

    await screen.findByText(/^dashboard$/i);
    await user.click(screen.getByRole("button", { name: /start audit/i }));

    await waitFor(() => {
      expect(mockServices().startAuditCycle).toHaveBeenCalled();
      expect(screen.getByText(/audit in progress/i)).toBeInTheDocument();
    });
  });

  it("shows a running audit banner and can cancel the job", async () => {
    const user = createUser();
    mockServices().getDashboardOverview.mockResolvedValue({
      ...mockDashboardOverview,
      activeJob: {
        jobId: "job-1",
        status: "running",
        progress: 5,
        total: 93,
        completionPercent: 5,
        currentControl: "5.1",
      },
    });

    render(<DashboardPage />);

    expect(await screen.findByText(/audit in progress/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /cancel audit/i }));

    await waitFor(() => {
      expect(mockServices().cancelAuditCycle).toHaveBeenCalledWith("job-1");
    });
  });

  it("handles empty overview lists without crashing", async () => {
    mockServices().getDashboardOverview.mockResolvedValue({
      ...mockDashboardOverview,
      recentAssessments: [],
      recentActivity: [],
      compliant: 0,
      partial: 0,
      missing: 0,
      completion: 0,
    });

    render(<DashboardPage />);

    expect(await screen.findByRole("heading", { name: /^dashboard$/i })).toBeInTheDocument();
    expect(screen.getAllByText(/overall compliance/i).length).toBeGreaterThan(0);
  });
});

import { render, screen, waitFor } from "@testing-library/react";

import AssessmentsPage from "@/app/app/assessments/page";

import {
  createUser,
  mockServices,
  resetTestMocks,
} from "./test-utils";

beforeEach(() => {
  resetTestMocks();
});

describe("AssessmentsPage", () => {
  it("renders the Assessments heading and mocked assessment rows", async () => {
    render(<AssessmentsPage />);

    expect(await screen.findByText(/^assessments$/i)).toBeInTheDocument();
    expect(screen.getByText(/5.1 - policies for information security/i)).toBeInTheDocument();
    expect(screen.getByText(/6.3 - information security awareness/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /start audit/i })).toBeInTheDocument();
  });

  it("filters rows through the search input", async () => {
    const user = createUser();
    render(<AssessmentsPage />);

    await screen.findByText(/5.1 - policies for information security/i);
    await user.type(screen.getByPlaceholderText(/search controls/i), "backup");

    expect(screen.getByText(/8.13 - information backup/i)).toBeInTheDocument();
    expect(screen.queryByText(/5.1 - policies for information security/i)).not.toBeInTheDocument();
  });

  it("status and risk filters update displayed rows", async () => {
    const user = createUser();
    render(<AssessmentsPage />);

    await screen.findByText(/5.1 - policies for information security/i);
    const [, , statusSelect, , riskSelect] = screen.getAllByRole("combobox");

    await user.selectOptions(statusSelect, "compliant");
    expect(screen.getByText(/6.3 - information security awareness/i)).toBeInTheDocument();
    expect(screen.queryByText(/5.1 - policies for information security/i)).not.toBeInTheDocument();

    await user.selectOptions(statusSelect, "all");
    await user.selectOptions(riskSelect, "High");
    expect(screen.getByText(/5.1 - policies for information security/i)).toBeInTheDocument();
    expect(screen.queryByText(/6.3 - information security awareness/i)).not.toBeInTheDocument();
  });

  it("clicking Start Audit calls the mocked audit service", async () => {
    const user = createUser();
    render(<AssessmentsPage />);

    await screen.findByText(/^assessments$/i);
    await user.click(screen.getByRole("button", { name: /start audit/i }));

    await waitFor(() => {
      expect(mockServices().startAuditCycle).toHaveBeenCalled();
    });
  });

  it("row view links point to the control detail page", async () => {
    render(<AssessmentsPage />);

    await screen.findByText(/5.1 - policies for information security/i);
    expect(screen.getAllByRole("link", { name: /view/i })[0]).toHaveAttribute(
      "href",
      "/app/assessments/5.1"
    );
  });

  it("handles no assessments with an empty state", async () => {
    mockServices().listAssessments.mockResolvedValue([]);

    render(<AssessmentsPage />);

    expect(await screen.findByText(/no controls found for this filter/i)).toBeInTheDocument();
  });
});

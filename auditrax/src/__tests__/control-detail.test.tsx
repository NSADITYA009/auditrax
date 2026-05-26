import { render, screen } from "@testing-library/react";

import ControlDetailPage from "@/app/app/assessments/[controlId]/page";

import {
  mockServices,
  resetTestMocks,
  setMockParams,
} from "./test-utils";

beforeEach(() => {
  resetTestMocks();
  setMockParams({ controlId: "5.1" });
});

describe("ControlDetailPage", () => {
  it("renders control status, confidence, AI summary, evidence, and recommendations", async () => {
    render(<ControlDetailPage />);

    expect(await screen.findByText(/policies for information security/i)).toBeInTheDocument();
    expect(screen.getByText(/compliance status/i)).toBeInTheDocument();
    expect(screen.getByText(/confidence score/i)).toBeInTheDocument();
    expect(screen.getAllByText(/82%/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/risk level/i)).toBeInTheDocument();
    expect(screen.getAllByText(/high/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/ai assessment summary/i)).toBeInTheDocument();
    expect(screen.getByText(/policy evidence exists/i)).toBeInTheDocument();
    expect(screen.getByText(/findings & issues/i)).toBeInTheDocument();
    expect(screen.getByText(/mfa evidence missing/i)).toBeInTheDocument();
    expect(screen.getByText(/supporting evidence/i)).toBeInTheDocument();
    expect(screen.getByText(/access control policy requires/i)).toBeInTheDocument();
    expect(screen.getByText(/recommended next steps/i)).toBeInTheDocument();
    expect(screen.getAllByText(/missing evidence/i).length).toBeGreaterThan(0);
  });

  it("handles a missing control with an empty state", async () => {
    mockServices().getAssessmentByControlId.mockResolvedValue(null);

    render(<ControlDetailPage />);

    expect(await screen.findByText(/control not found/i)).toBeInTheDocument();
  });
});

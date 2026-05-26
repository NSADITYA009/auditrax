import { render, screen, waitFor } from "@testing-library/react";

import EvidenceDetailPage from "@/app/app/evidence-hub/[evidenceId]/page";

import {
  createUser,
  mockRouter,
  mockServices,
  resetTestMocks,
  setMockParams,
} from "./test-utils";

beforeEach(() => {
  resetTestMocks();
  setMockParams({ evidenceId: "doc-1" });
});

describe("EvidenceDetailPage", () => {
  it("renders document metadata and extracted text from the mocked service", async () => {
    render(<EvidenceDetailPage />);

    expect(await screen.findByText(/evidence detail/i)).toBeInTheDocument();
    expect(screen.getAllByText(/access-control-policy\.pdf/i)[0]).toBeInTheDocument();
    expect(screen.getByText(/file metadata/i)).toBeInTheDocument();
    expect(screen.getByText(/extracted text/i)).toBeInTheDocument();
    expect(screen.getByText(/requires mfa/i)).toBeInTheDocument();
  });

  it("shows remove confirmation and deletes the evidence through the mocked service", async () => {
    const user = createUser();
    render(<EvidenceDetailPage />);

    await screen.findByText(/evidence detail/i);
    await user.click(screen.getByRole("button", { name: /remove evidence/i }));
    expect(screen.getByText(/remove or unlink this evidence/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /confirm remove/i }));

    await waitFor(() => {
      expect(mockServices().removeEvidenceItem).toHaveBeenCalledWith("doc-1");
      expect(mockRouter().push).toHaveBeenCalledWith("/app/evidence-hub");
    });
  });

  it("handles missing evidence with the empty state", async () => {
    mockServices().getEvidenceById.mockResolvedValue(null);

    render(<EvidenceDetailPage />);

    expect(await screen.findByText(/evidence not found/i)).toBeInTheDocument();
  });
});

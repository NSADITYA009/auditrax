import { render, screen, waitFor } from "@testing-library/react";

import EvidenceHubPage from "@/app/app/evidence-hub/page";

import {
  createUser,
  jsonResponse,
  mockFetch,
  mockServices,
  resetTestMocks,
} from "./test-utils";

beforeEach(() => {
  resetTestMocks();
});

describe("EvidenceHubPage", () => {
  it("renders the Evidence Hub title, upload area, metrics, and evidence rows", async () => {
    render(<EvidenceHubPage />);

    expect(await screen.findByRole("heading", { name: /evidence hub/i })).toBeInTheDocument();
    expect(screen.getByText(/drag and drop files here/i)).toBeInTheDocument();
    expect(screen.getByText(/supports pdf, docx, txt/i)).toBeInTheDocument();
    expect(await screen.findByText(/access-control-policy\.pdf/i)).toBeInTheDocument();
    expect(screen.getByText(/total files/i)).toBeInTheDocument();
  });

  it("renders an empty state when no evidence exists", async () => {
    mockFetch().mockImplementation(() => jsonResponse({ items: [] }));

    render(<EvidenceHubPage />);

    expect(await screen.findByText(/no evidence matches these filters/i)).toBeInTheDocument();
  });

  it("queues and uploads a supported document through the mocked API", async () => {
    const user = createUser();
    const { container } = render(<EvidenceHubPage />);

    await screen.findByText(/drag and drop files here/i);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(["policy"], "sample-policy.pdf", { type: "application/pdf" });

    await user.upload(input, file);
    expect(await screen.findByText(/sample-policy\.pdf/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /start upload/i }));

    await waitFor(() => {
      expect(mockFetch()).toHaveBeenCalledWith(
        "/api/documents",
        expect.objectContaining({ method: "POST" })
      );
    });
  });

  it("updates visible rows when the search filter changes", async () => {
    const user = createUser();
    render(<EvidenceHubPage />);

    expect(await screen.findByText(/access-control-policy\.pdf/i)).toBeInTheDocument();
    await user.type(screen.getByPlaceholderText(/search evidence/i), "missing-file");

    expect(await screen.findByText(/no evidence matches these filters/i)).toBeInTheDocument();
  });

  it("shows the Google Drive card as the current disabled/partial integration UI", async () => {
    render(<EvidenceHubPage />);

    expect((await screen.findAllByText(/google drive/i)).length).toBeGreaterThan(0);
    expect(screen.getByText(/sync now/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^manage$/i })).toBeInTheDocument();
    expect(mockServices().syncEvidenceSource).not.toHaveBeenCalled();
  });
});

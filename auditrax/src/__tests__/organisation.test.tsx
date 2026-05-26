import { render, screen, waitFor } from "@testing-library/react";

import OrganisationPage from "@/app/app/organisation/page";

import {
  createUser,
  mockMembers,
  mockServices,
  mockSessionOwner,
  resetTestMocks,
  setMockSession,
} from "./test-utils";

beforeEach(() => {
  resetTestMocks();
  setMockSession(mockSessionOwner);
});

describe("OrganisationPage", () => {
  it("renders organisation details, invite code, and members", async () => {
    render(<OrganisationPage />);

    expect(await screen.findByRole("heading", { name: /^organisation$/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /organisation details/i })).toBeInTheDocument();
    expect(screen.getByText(/audit sandbox/i)).toBeInTheDocument();
    expect(screen.getByText(/AUDIT-1234/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /team members/i })).toBeInTheDocument();
    expect(screen.getAllByText(/ari admin/i).length).toBeGreaterThan(0);
  });

  it("copies and regenerates the invite code", async () => {
    const user = createUser();
    const writeText = jest.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    render(<OrganisationPage />);

    const inviteCode = await screen.findByText(/AUDIT-1234/i);
    const copyButton = inviteCode.parentElement?.querySelector("button") as HTMLButtonElement;

    await user.click(copyButton);
    expect(writeText).toHaveBeenCalledWith("AUDIT-1234");

    await user.click(screen.getByRole("button", { name: /regenerate code/i }));
    await waitFor(() => {
      expect(mockServices().regenerateInviteCode).toHaveBeenCalled();
    });
  });

  it("allows owner/admin controls to remove a non-owner member", async () => {
    const user = createUser();
    render(<OrganisationPage />);

    await screen.findAllByText(/ari admin/i);
    await user.click(screen.getAllByRole("button", { name: /remove/i })[0]);

    await waitFor(() => {
      expect(mockServices().removeOrganisationMember).toHaveBeenCalledWith(mockMembers[1].id);
    });
  });

  it("shows a restricted state for non-admin users", async () => {
    mockServices().getCurrentUser.mockResolvedValue({
      id: "viewer-1",
      name: "Vera Viewer",
      email: "viewer@auditrax.test",
      role: "viewer",
    });

    render(<OrganisationPage />);

    expect(
      await screen.findByText(/you do not have permission to access organisation settings/i)
    ).toBeInTheDocument();
  });
});

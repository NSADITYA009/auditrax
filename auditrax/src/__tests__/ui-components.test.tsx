import { act } from "react";
import { render, screen } from "@testing-library/react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import LoaderOne from "@/components/ui/loader-one";
import { AppPageLoading } from "@/components/ui/app-page-loading";
import { BackButton } from "@/components/ui/back-button";
import { PageHeader } from "@/components/ui/page-header";
import { RouteLoading } from "@/components/ui/route-loading";
import RootLoading from "@/app/loading";
import AppSectionLoading from "@/app/app/loading";
import {
  AssessmentLoadingState,
  EvidenceLoadingState,
  RoutePageLoading,
} from "@/components/ui/page-loading-states";
import { ProgressBar, ProgressRing } from "@/components/ui/progress";
import { StartupLoader } from "@/components/ui/startup-loader";
import { TableShell } from "@/components/ui/table-shell";
import { PageActionBar } from "@/components/layout/PageActionBar";
import { PageStatsCard } from "@/components/layout/PageStatsCard";
import { PageTitleCard } from "@/components/layout/PageTitleCard";

import { createUser, resetTestMocks } from "./test-utils";

beforeEach(() => {
  resetTestMocks();
});

describe("reusable UI components", () => {
  it("Button renders children and handles click", async () => {
    const user = createUser();
    const onClick = jest.fn();

    render(<Button onClick={onClick}>Save changes</Button>);
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    expect(onClick).toHaveBeenCalled();
  });

  it("Badge renders readable labels for compliance states", () => {
    render(
      <div>
        <Badge variant="compliant" />
        <Badge variant="partial" />
        <Badge variant="non_compliant" />
        <Badge variant="insufficient_evidence" />
      </div>
    );

    expect(screen.getByText(/^compliant$/i)).toBeInTheDocument();
    expect(screen.getByText(/partial compliant/i)).toBeInTheDocument();
    expect(screen.getByText(/non-compliant/i)).toBeInTheDocument();
    expect(screen.getByText(/insufficient evidence/i)).toBeInTheDocument();
  });

  it("EmptyState renders title and message", () => {
    render(<EmptyState title="Nothing here" description="Upload evidence to get started." />);

    expect(screen.getByText(/nothing here/i)).toBeInTheDocument();
    expect(screen.getByText(/upload evidence to get started/i)).toBeInTheDocument();
  });

  it("Card renders its basic title, description, content, and footer", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Evidence summary</CardTitle>
          <CardDescription>Current upload status</CardDescription>
        </CardHeader>
        <CardContent>Two files indexed</CardContent>
        <CardFooter>Updated today</CardFooter>
      </Card>
    );

    expect(screen.getByText(/evidence summary/i)).toBeInTheDocument();
    expect(screen.getByText(/current upload status/i)).toBeInTheDocument();
    expect(screen.getByText(/two files indexed/i)).toBeInTheDocument();
    expect(screen.getByText(/updated today/i)).toBeInTheDocument();
  });

  it("Input renders as an accessible form field", async () => {
    const user = createUser();

    render(
      <label>
        Organisation name
        <Input placeholder="Acme Security" />
      </label>
    );

    const input = screen.getByRole("textbox", { name: /organisation name/i });
    await user.type(input, "Audit Sandbox");

    expect(input).toHaveValue("Audit Sandbox");
  });

  it("Progress components render basic progress information", () => {
    const { container } = render(
      <div>
        <ProgressBar value={64} />
        <ProgressRing value={64} label="Audit readiness" />
      </div>
    );

    expect(container.firstChild).toBeInTheDocument();
    expect(screen.getByText("64%")).toBeInTheDocument();
    expect(screen.getByText(/audit readiness/i)).toBeInTheDocument();
  });

  it("TableShell renders rows or an empty state", () => {
    const { rerender } = render(
      <TableShell
        columns={["Name"]}
        rows={[{ id: "1", name: "Access policy" }]}
        renderRow={(row) => (
          <tr key={row.id}>
            <td>{row.name}</td>
          </tr>
        )}
      />
    );

    expect(screen.getByText(/access policy/i)).toBeInTheDocument();

    rerender(
      <TableShell
        columns={["Name"]}
        rows={[]}
        renderRow={(row) => (
          <tr key={row.id}>
            <td>{row.name}</td>
          </tr>
        )}
        emptyTitle="No rows"
        emptyDescription="There is nothing to show."
      />
    );

    expect(screen.getByText(/no rows/i)).toBeInTheDocument();
    expect(screen.getByText(/there is nothing to show/i)).toBeInTheDocument();
  });

  it("BackButton renders a link to the provided page", () => {
    render(<BackButton href="/app/evidence-hub" label="Back to evidence" />);

    expect(screen.getByRole("link", { name: /back to evidence/i })).toHaveAttribute(
      "href",
      "/app/evidence-hub"
    );
  });

  it("PageHeader renders text and action content", () => {
    render(
      <PageHeader
        eyebrow="Assessment"
        title="Control detail"
        description="Review AI findings and linked evidence."
        action={<Button>Re-run</Button>}
      />
    );

    expect(screen.getByText(/assessment/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /control detail/i })).toBeInTheDocument();
    expect(screen.getByText(/review ai findings/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /re-run/i })).toBeInTheDocument();
  });

  it("PageActionBar renders supplied actions and stays empty without actions", () => {
    const { rerender, container } = render(<PageActionBar />);

    expect(container.firstChild).not.toBeInTheDocument();

    rerender(
      <PageActionBar
        leftActions={<Button variant="secondary">Filter</Button>}
        rightActions={<Button>Start audit</Button>}
      />
    );

    expect(screen.getByRole("button", { name: /filter/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /start audit/i })).toBeInTheDocument();
  });

  it("PageTitleCard and PageStatsCard render reusable dashboard copy", () => {
    render(
      <div>
        <PageTitleCard
          title="Evidence Hub"
          subtitle="Upload and review compliance evidence."
          rightSlot={<Button>Upload</Button>}
        />
        <PageStatsCard
          metrics={[
            { label: "Indexed", value: 12 },
            { label: "Processing", value: 2, variant: "amber" },
          ]}
          contextItems={[{ label: "Last sync", value: "Today" }]}
        />
      </div>
    );

    expect(screen.getByRole("heading", { name: /evidence hub/i })).toBeInTheDocument();
    expect(screen.getByText(/upload and review compliance evidence/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /upload/i })).toBeInTheDocument();
    expect(screen.getByText(/indexed/i)).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText(/last sync/i)).toBeInTheDocument();
  });

  it("Loading components render simple loading states", () => {
    const { rerender } = render(<AssessmentLoadingState />);

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText(/loading assessments/i)).toBeInTheDocument();
    expect(screen.getByText(/loading controls/i)).toBeInTheDocument();

    rerender(<EvidenceLoadingState />);
    expect(screen.getByText(/loading evidence library/i)).toBeInTheDocument();
    expect(screen.getByText(/indexing evidence/i)).toBeInTheDocument();

    rerender(<RoutePageLoading variant="evidence" />);
    expect(screen.getByText(/^loading evidence$/i)).toBeInTheDocument();
    expect(screen.getByText(/preparing your evidence workspace/i)).toBeInTheDocument();
  });

  it("Skeleton-only loaders render without crashing", () => {
    const { container, rerender } = render(<AppPageLoading />);

    expect(container.firstChild).toBeInTheDocument();

    rerender(<LoaderOne />);
    expect(container.firstChild).toBeInTheDocument();

    rerender(<RouteLoading />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it("Next.js loading entrypoints render their loader UI", () => {
    const { container, rerender } = render(<RootLoading />);

    expect(container.firstChild).toBeInTheDocument();

    rerender(<AppSectionLoading />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it("StartupLoader shows loading text and hides after its timer", () => {
    jest.useFakeTimers();

    render(<StartupLoader />);
    expect(screen.getByLabelText(/loading your workspace/i)).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(2300);
    });

    expect(screen.queryByLabelText(/loading your workspace/i)).not.toBeInTheDocument();
    jest.useRealTimers();
  });
});

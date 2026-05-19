import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import StatusTimeline from "../StatusTimeline";

describe("StatusTimeline", () => {
  it("shows empty message when there are no timeline items", () => {
    render(
      <StatusTimeline
        title="Report Timeline"
        items={[]}
        emptyMessage="No report history yet."
      />
    );

    expect(screen.getByText("Report Timeline")).toBeInTheDocument();
    expect(screen.getByText("No report history yet.")).toBeInTheDocument();
  });

  it("renders timeline item labels", () => {
    render(
      <StatusTimeline
        title="Report Timeline"
        items={[
          {
            label: "Report draft created",
            timestamp: new Date("2026-05-19T10:00:00"),
          },
          {
            label: "Report submitted",
            timestamp: new Date("2026-05-19T11:00:00"),
          },
        ]}
      />
    );

    expect(screen.getByText("Report Timeline")).toBeInTheDocument();
    expect(screen.getByText("Report draft created")).toBeInTheDocument();
    expect(screen.getByText("Report submitted")).toBeInTheDocument();
  });

  it("shows timestamp unavailable for items without valid timestamp", () => {
    render(
      <StatusTimeline
        items={[
          {
            label: "Manual history entry",
            timestamp: null,
          },
        ]}
      />
    );

    expect(screen.getByText("Manual history entry")).toBeInTheDocument();
    expect(screen.getByText("Timestamp unavailable")).toBeInTheDocument();
  });
});

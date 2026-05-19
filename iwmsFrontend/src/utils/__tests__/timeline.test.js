import { describe, expect, it } from "vitest";
import {
  buildReportTimeline,
  buildSupervisorRequestTimeline,
  buildTimelineItems,
  formatTimelineTimestamp,
} from "../timeline";

describe("timeline utilities", () => {
  it("parses status history lines with ISO timestamps", () => {
    const items = buildTimelineItems(
      "2026-05-19T10:00:00 - Report draft created\n2026-05-19T11:00:00 - Report submitted"
    );

    expect(items).toHaveLength(2);
    expect(items[0].label).toBe("Report draft created");
    expect(items[1].label).toBe("Report submitted");
    expect(items[0].timestamp).toBeInstanceOf(Date);
  });

  it("keeps plain history lines when timestamp is unavailable", () => {
    const items = buildTimelineItems("Report draft created");

    expect(items).toHaveLength(1);
    expect(items[0].label).toBe("Report draft created");
    expect(items[0].timestamp).toBeNull();
  });

  it("uses report fallback events when statusHistory is missing", () => {
    const items = buildReportTimeline({
      createdAt: "2026-05-19T10:00:00",
      certificationSubmittedAt: "2026-05-19T11:00:00",
      assessedAt: "2026-05-19T12:00:00",
      status: "APPROVED",
    });

    expect(items.map((item) => item.label)).toContain("Report draft created");
    expect(items.map((item) => item.label)).toContain(
      "Supervisor certification submitted and report moved to assessment queue"
    );
    expect(items.map((item) => item.label)).toContain(
      "Coordinator assessment completed with decision APPROVED"
    );
  });

  it("uses supervisor request fallback events when statusHistory is missing", () => {
    const items = buildSupervisorRequestTimeline({
      createdAt: "2026-05-19T10:00:00",
      verifiedAt: "2026-05-19T11:00:00",
      accessUsedAt: "2026-05-19T12:00:00",
    });

    expect(items.map((item) => item.label)).toContain("Supervisor request created");
    expect(items.map((item) => item.label)).toContain("Supervisor verified token and OTP");
    expect(items.map((item) => item.label)).toContain("Supervisor certification submitted");
  });

  it("deduplicates fallback events that already exist in history", () => {
    const items = buildTimelineItems(
      "2026-05-19T10:00:00 - Report draft created",
      [{ label: "Report draft created", timestamp: "2026-05-19T10:00:00" }]
    );

    expect(items).toHaveLength(1);
  });

  it("formats invalid timestamps as unavailable", () => {
    expect(formatTimelineTimestamp(null)).toBe("Timestamp unavailable");
    expect(formatTimelineTimestamp("not-a-date")).toBe("Timestamp unavailable");
  });
});

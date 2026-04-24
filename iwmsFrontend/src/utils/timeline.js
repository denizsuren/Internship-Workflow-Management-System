const parseTimestamp = (value) => {
  if (!value) return null;

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const normalizeLine = (line) => line?.trim() || "";

const parseHistoryLine = (line) => {
  const normalized = normalizeLine(line);
  if (!normalized) return null;

  const isoSplitIndex = normalized.indexOf(" - ");
  if (isoSplitIndex > 0) {
    const possibleTimestamp = normalized.slice(0, isoSplitIndex);
    const parsedTimestamp = parseTimestamp(possibleTimestamp);
    if (parsedTimestamp) {
      return {
        label: normalized.slice(isoSplitIndex + 3),
        timestamp: parsedTimestamp,
      };
    }
  }

  const atSplitIndex = normalized.lastIndexOf(" at ");
  if (atSplitIndex > 0) {
    const possibleTimestamp = normalized.slice(atSplitIndex + 4);
    const parsedTimestamp = parseTimestamp(possibleTimestamp);
    if (parsedTimestamp) {
      return {
        label: normalized.slice(0, atSplitIndex),
        timestamp: parsedTimestamp,
      };
    }
  }

  return {
    label: normalized,
    timestamp: null,
  };
};

const dedupeKey = (item) => `${item.label}::${item.timestamp?.toISOString?.() || ""}`;

export const buildTimelineItems = (history, fallbackEvents = []) => {
  const parsedItems = (history || "")
    .split("\n")
    .map(parseHistoryLine)
    .filter(Boolean);

  const items = [...parsedItems];
  const seen = new Set(parsedItems.map(dedupeKey));

  fallbackEvents
    .filter(Boolean)
    .forEach((event) => {
      const timestamp = parseTimestamp(event.timestamp);
      const item = {
        label: event.label,
        timestamp,
      };
      const key = dedupeKey(item);
      if (!seen.has(key)) {
        seen.add(key);
        items.push(item);
      }
    });

  return items.sort((left, right) => {
    if (!left.timestamp && !right.timestamp) return 0;
    if (!left.timestamp) return -1;
    if (!right.timestamp) return 1;
    return left.timestamp.getTime() - right.timestamp.getTime();
  });
};

export const formatTimelineTimestamp = (value) => {
  const timestamp = parseTimestamp(value);
  if (!timestamp) return "Timestamp unavailable";
  return timestamp.toLocaleString();
};

export const buildReportTimeline = (report) => {
  const fallbackEvents = !report.statusHistory
    ? [
        report.createdAt && {
          label: "Report draft created",
          timestamp: report.createdAt,
        },
        report.certificationSubmittedAt && {
          label: "Supervisor certification submitted and report moved to assessment queue",
          timestamp: report.certificationSubmittedAt,
        },
        report.assessedAt && {
          label: `Coordinator assessment completed with decision ${report.status}`,
          timestamp: report.assessedAt,
        },
      ]
    : [];

  return buildTimelineItems(report.statusHistory, fallbackEvents);
};

export const buildSupervisorRequestTimeline = (request) => {
  const fallbackEvents = !request.statusHistory
    ? [
        request.createdAt && {
          label: "Supervisor request created",
          timestamp: request.createdAt,
        },
        request.verifiedAt && {
          label: "Supervisor verified token and OTP",
          timestamp: request.verifiedAt,
        },
        request.accessUsedAt && {
          label: "Supervisor certification submitted",
          timestamp: request.accessUsedAt,
        },
      ]
    : [];

  return buildTimelineItems(request.statusHistory, fallbackEvents);
};

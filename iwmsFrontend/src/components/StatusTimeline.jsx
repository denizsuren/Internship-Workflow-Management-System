import { formatTimelineTimestamp } from "../utils/timeline";

export default function StatusTimeline({
  title = "Timeline",
  items = [],
  emptyMessage = "No activity recorded yet.",
}) {
  if (!items.length) {
    return (
      <div className="status-timeline">
        <div className="status-timeline-header">
          <h3 className="status-timeline-title">{title}</h3>
        </div>
        <div className="status-timeline-empty">{emptyMessage}</div>
      </div>
    );
  }

  return (
    <div className="status-timeline">
      <div className="status-timeline-header">
        <h3 className="status-timeline-title">{title}</h3>
      </div>

      <div className="status-timeline-list">
        {items.map((item, index) => (
          <div className="status-timeline-item" key={`${item.label}-${index}`}>
            <div className="status-timeline-dot" aria-hidden="true" />
            <div className="status-timeline-content">
              <div className="status-timeline-label">{item.label}</div>
              <div className="status-timeline-time">
                {formatTimelineTimestamp(item.timestamp)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

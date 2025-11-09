"use client";

import { format } from "date-fns";
import { useAttendance } from "./AttendanceContext";

export function SessionList() {
  const { data, selectedSessionId, setSelectedSessionId, removeSession } =
    useAttendance();

  if (data.sessions.length === 0) {
    return (
      <div className="card" style={{ background: "transparent", border: "none", padding: 0 }}>
        <p className="muted">
          Create your first session to begin tracking attendance results.
        </p>
      </div>
    );
  }

  return (
    <div className="session-list">
      {data.sessions.map((session) => {
        const attendanceCount = session.attendance.filter(
          (entry) => entry.status === "present"
        ).length;
        const totalCount = session.attendance.filter(
          (entry) => entry.status !== "excused"
        ).length;
        const attendanceRate =
          totalCount === 0 ? 0 : Math.round((attendanceCount / totalCount) * 100);

        return (
          <div
            key={session.id}
            className={`session-item ${
              session.id === selectedSessionId ? "active" : ""
            }`}
            onClick={() => setSelectedSessionId(session.id)}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div>
                <h3 style={{ margin: "0 0 0.35rem", fontSize: "1rem" }}>
                  {session.title}
                </h3>
                <p style={{ margin: 0, fontSize: "0.85rem" }} className="muted">
                  {format(new Date(session.date), "MMMM dd, yyyy")}{" "}
                  {session.location ? `• ${session.location}` : ""}
                </p>
              </div>
              <span className="tag">{attendanceRate}% attendance</span>
            </div>
            {session.focusArea ? (
              <p
                style={{
                  margin: "0.75rem 0 0",
                  fontSize: "0.85rem",
                  color: "rgba(28, 30, 37, 0.75)"
                }}
              >
                {session.focusArea}
              </p>
            ) : null}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginTop: "0.75rem"
              }}
            >
              <button
                className="btn btn-outline"
                style={{ fontSize: "0.8rem", padding: "0.3rem 0.7rem" }}
                onClick={(event) => {
                  event.stopPropagation();
                  const confirmed = window.confirm(
                    "Remove this session and its attendance records?"
                  );
                  if (confirmed) {
                    removeSession(session.id);
                  }
                }}
              >
                Remove
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

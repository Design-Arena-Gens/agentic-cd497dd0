"use client";

import { format } from "date-fns";
import { useState } from "react";
import { useAttendance } from "./AttendanceContext";

export function SessionDetail() {
  const { data, selectedSessionId, updateSession } = useAttendance();
  const session = data.sessions.find(({ id }) => id === selectedSessionId);

  const [isEditingNotes, setEditingNotes] = useState(false);
  const [notesDraft, setNotesDraft] = useState(session?.notes ?? "");

  if (!session) {
    return (
      <div className="card">
        <h2>Session Overview</h2>
        <p className="muted">
          Select a session from the sidebar to review attendance insights.
        </p>
      </div>
    );
  }

  const attendanceCount = session.attendance.filter(
    (entry) => entry.status === "present"
  ).length;
  const expectedCount = session.attendance.filter(
    (entry) => entry.status !== "excused"
  ).length;

  const handleSaveNotes = () => {
    updateSession(session.id, { notes: notesDraft || undefined });
    setEditingNotes(false);
  };

  return (
    <div className="card">
      <div className="section-title">
        <div>
          <h2>{session.title}</h2>
          <p className="muted" style={{ margin: "0.4rem 0 0" }}>
            {format(new Date(session.date), "MMMM dd, yyyy")}{" "}
            {session.location ? `• ${session.location}` : ""}
          </p>
          {session.focusArea ? (
            <p style={{ margin: "0.4rem 0 0", color: "rgba(28,30,37,0.8)" }}>
              Focus: <strong>{session.focusArea}</strong>
            </p>
          ) : null}
        </div>
        <div>
          <div className="tag">
            {attendanceCount}/{expectedCount || session.attendance.length} present
          </div>
        </div>
      </div>
      <div style={{ marginTop: "1.5rem" }}>
        <h3 style={{ margin: "0 0 0.5rem" }}>Session Notes</h3>
        {isEditingNotes ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <textarea
              rows={4}
              value={notesDraft}
              onChange={(event) => setNotesDraft(event.target.value)}
            />
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button className="btn" onClick={handleSaveNotes}>
                Save Notes
              </button>
              <button
                className="btn btn-outline"
                onClick={() => {
                  setNotesDraft(session.notes ?? "");
                  setEditingNotes(false);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div
            style={{
              background: "rgba(34,115,230,0.06)",
              border: "1px solid rgba(34,115,230,0.1)",
              borderRadius: "12px",
              padding: "1rem"
            }}
            onClick={() => setEditingNotes(true)}
          >
            <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>
              {session.notes
                ? session.notes
                : "Click to document goals, decisions, or follow-up actions."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

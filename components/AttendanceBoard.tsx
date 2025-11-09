"use client";

import { useMemo } from "react";
import { useAttendance } from "./AttendanceContext";
import type { AttendanceStatus } from "../lib/types";

const statusLabels: Record<AttendanceStatus, string> = {
  present: "Present",
  absent: "Absent",
  excused: "Excused"
};

const statusOrder: AttendanceStatus[] = ["present", "absent", "excused"];

export function AttendanceBoard() {
  const {
    data,
    selectedSessionId,
    getAttendanceForSession,
    setAttendance,
    getVolunteerAttendanceSummary
  } = useAttendance();

  const session = useMemo(() => {
    return data.sessions.find((item) => item.id === selectedSessionId) ?? null;
  }, [data.sessions, selectedSessionId]);

  const roster = useMemo(() => {
    if (!session) return [];
    const attendance = getAttendanceForSession(session.id);
    return data.volunteers.map((volunteer) => {
      const entry = attendance.find(
        (item) => item.volunteerId === volunteer.id
      );
      return {
        volunteer,
        attendance: entry
      };
    });
  }, [data.volunteers, getAttendanceForSession, session]);

  if (!session) {
    return null;
  }

  return (
    <div className="card">
      <div className="section-title" style={{ marginBottom: "1.5rem" }}>
        <h2>Attendance Recording</h2>
        <p className="muted" style={{ margin: 0 }}>
          Tap a status to cycle through options for each volunteer.
        </p>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>Volunteer</th>
            <th>Role</th>
            <th>Status</th>
            <th>Notes</th>
            <th>History</th>
          </tr>
        </thead>
        <tbody>
          {roster.map(({ volunteer, attendance }) => {
            const summary = getVolunteerAttendanceSummary(volunteer.id);
            const currentStatus = attendance?.status ?? "absent";

            return (
              <tr key={volunteer.id}>
                <td>
                  <strong>{volunteer.name}</strong>
                </td>
                <td className="muted">{volunteer.role ?? "General Volunteer"}</td>
                <td>
                  <div className="pill-toggle">
                    {statusOrder.map((status) => (
                      <button
                        key={status}
                        type="button"
                        className={status === currentStatus ? "active" : ""}
                        onClick={() =>
                          setAttendance(
                            session.id,
                            volunteer.id,
                            status,
                            attendance?.note
                          )
                        }
                      >
                        {statusLabels[status]}
                      </button>
                    ))}
                  </div>
                </td>
                <td>
                  <input
                    value={attendance?.note ?? ""}
                    placeholder="Short note"
                    onChange={(event) =>
                      setAttendance(
                        session.id,
                        volunteer.id,
                        currentStatus,
                        event.target.value
                      )
                    }
                    style={{
                      borderRadius: "8px",
                      border: "1px solid rgb(var(--border))",
                      padding: "0.45rem 0.65rem",
                      width: "100%"
                    }}
                  />
                </td>
                <td>
                  <span className="chip">
                    {summary.present}/{summary.total} ({summary.attendanceRate}%)
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

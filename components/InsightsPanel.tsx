"use client";

import { useMemo } from "react";
import { useAttendance } from "./AttendanceContext";

export function InsightsPanel() {
  const { data } = useAttendance();

  const { averageRate, activeVolunteers, totalSessions, topVolunteers } =
    useMemo(() => {
      if (data.sessions.length === 0 || data.volunteers.length === 0) {
        return {
          averageRate: 0,
          activeVolunteers: data.volunteers.filter((vol) => vol.active).length,
          totalSessions: data.sessions.length,
          topVolunteers: []
        };
      }

      const active = data.volunteers.filter((vol) => vol.active).length;
      const totalSessions = data.sessions.length;

      let aggregatePresent = 0;
      let aggregateExpected = 0;

      const volunteerStats = data.volunteers.map((volunteer) => {
        let present = 0;
        let expected = 0;
        data.sessions.forEach((session) => {
          const entry = session.attendance.find(
            (record) => record.volunteerId === volunteer.id
          );
          if (!entry) return;
          if (entry.status !== "excused") {
            expected += 1;
          }
          if (entry.status === "present") {
            present += 1;
          }
        });

        aggregatePresent += present;
        aggregateExpected += expected;
        const rate = expected === 0 ? 0 : Math.round((present / expected) * 100);

        return {
          volunteer,
          rate,
          present,
          expected
        };
      });

      const sorted = volunteerStats
        .filter((item) => item.expected !== 0)
        .sort((a, b) => b.rate - a.rate)
        .slice(0, 4);

      const average =
        aggregateExpected === 0
          ? 0
          : Math.round((aggregatePresent / aggregateExpected) * 100);

      return {
        averageRate: average,
        activeVolunteers: active,
        totalSessions,
        topVolunteers: sorted.map((item) => ({
          id: item.volunteer.id,
          name: item.volunteer.name,
          rate: item.rate,
          present: item.present
        }))
      };
    }, [data]);

  return (
    <div className="card">
      <div className="section-title">
        <h2>Impact Insights</h2>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1.25rem" }}>
        <InsightStat
          label="Avg attendance rate"
          value={`${averageRate}%`}
          subtext="Across all recorded sessions"
        />
        <InsightStat
          label="Active volunteers"
          value={activeVolunteers.toString()}
          subtext={`${data.volunteers.length} total registered`}
        />
        <InsightStat
          label="Sessions logged"
          value={totalSessions.toString()}
          subtext="Capture more to see trends"
        />
      </div>
      <div style={{ marginTop: "1.5rem" }}>
        <h3 style={{ margin: "0 0 0.75rem" }}>Top volunteers</h3>
        {topVolunteers.length === 0 ? (
          <p className="muted">Add attendance records to highlight standout volunteers.</p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
              gap: "0.75rem"
            }}
          >
            {topVolunteers.map((volunteer) => (
              <div
                key={volunteer.id}
                style={{
                  border: "1px solid rgb(var(--border))",
                  borderRadius: "12px",
                  padding: "0.75rem 1rem",
                  background: "#fff"
                }}
              >
                <strong>{volunteer.name}</strong>
                <p className="muted" style={{ margin: "0.4rem 0 0" }}>
                  {volunteer.rate}% attendance • {volunteer.present} sessions
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

type InsightStatProps = {
  label: string;
  value: string;
  subtext: string;
};

function InsightStat({ label, value, subtext }: InsightStatProps) {
  return (
    <div
      style={{
        border: "1px solid rgb(var(--border))",
        borderRadius: "14px",
        padding: "1.15rem 1.25rem",
        background: "rgba(255,255,255,0.95)"
      }}
    >
      <p className="muted" style={{ margin: 0 }}>
        {label}
      </p>
      <h3 style={{ margin: "0.35rem 0 0", fontSize: "1.75rem" }}>{value}</h3>
      <p style={{ margin: "0.35rem 0 0", fontSize: "0.85rem", color: "rgba(28,30,37,0.6)" }}>
        {subtext}
      </p>
    </div>
  );
}

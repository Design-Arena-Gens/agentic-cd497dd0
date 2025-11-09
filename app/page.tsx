"use client";

import { AttendanceProvider } from "../components/AttendanceContext";
import { LayoutShell } from "../components/LayoutShell";
import { SessionForm } from "../components/SessionForm";
import { SessionList } from "../components/SessionList";
import { VolunteerManager } from "../components/VolunteerManager";
import { SessionDetail } from "../components/SessionDetail";
import { AttendanceBoard } from "../components/AttendanceBoard";
import { InsightsPanel } from "../components/InsightsPanel";

export default function Page() {
  return (
    <AttendanceProvider>
      <LayoutShell
        sidebar={
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <SessionForm />
            <div>
              <h2 style={{ marginBottom: "0.75rem" }}>Upcoming Sessions</h2>
              <SessionList />
            </div>
          </div>
        }
      >
        <SessionDetail />
        <AttendanceBoard />
        <InsightsPanel />
        <VolunteerManager />
      </LayoutShell>
    </AttendanceProvider>
  );
}

"use client";

import { useState } from "react";
import clsx from "clsx";

type LayoutShellProps = {
  sidebar: React.ReactNode;
  children: React.ReactNode;
};

export function LayoutShell({ sidebar, children }: LayoutShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: "320px 1fr"
      }}
    >
      <aside
        style={{
          borderRight: "1px solid rgb(var(--border))",
          background: "#fff",
          padding: "1.5rem",
          display: "flex",
          flexDirection: "column",
          gap: "1.25rem"
        }}
        className={clsx("sidebar", { open: sidebarOpen })}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem"
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: "1.4rem" }}>
              NGO Session Manager
            </h1>
            <p className="muted" style={{ margin: "0.45rem 0 0", fontSize: "0.9rem" }}>
              Track attendance across volunteers and community sessions.
            </p>
          </div>
          <button
            className="btn btn-outline"
            style={{
              display: "none"
            }}
            onClick={() => setSidebarOpen((prev) => !prev)}
          >
            Toggle
          </button>
        </div>
        {sidebar}
      </aside>
      <main
        style={{
          padding: "2rem",
          maxWidth: "960px",
          width: "100%",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: "2rem"
        }}
      >
        {children}
      </main>
    </div>
  );
}

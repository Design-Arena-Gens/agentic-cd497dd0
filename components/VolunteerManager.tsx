"use client";

import { FormEvent, useMemo, useState } from "react";
import { useAttendance } from "./AttendanceContext";

type FormState = {
  name: string;
  role: string;
  contact: string;
};

const initialState: FormState = {
  name: "",
  role: "",
  contact: ""
};

export function VolunteerManager() {
  const { data, addVolunteer, updateVolunteer, removeVolunteer } =
    useAttendance();
  const [form, setForm] = useState(initialState);
  const [search, setSearch] = useState("");

  const filteredVolunteers = useMemo(() => {
    return data.volunteers.filter((volunteer) => {
      const subject =
        `${volunteer.name} ${volunteer.role ?? ""} ${volunteer.contact ?? ""}`.toLowerCase();
      return subject.includes(search.toLowerCase());
    });
  }, [data.volunteers, search]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name) {
      alert("Volunteer name is required.");
      return;
    }
    addVolunteer({
      name: form.name,
      role: form.role || undefined,
      contact: form.contact || undefined,
      active: true
    });
    setForm(initialState);
  };

  return (
    <div className="card">
      <div className="section-title">
        <h2>Volunteer Roster</h2>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search volunteers"
            style={{
              borderRadius: "999px",
              border: "1px solid rgb(var(--border))",
              padding: "0.45rem 0.85rem",
              width: "200px"
            }}
          />
        </div>
      </div>
      <form
        onSubmit={handleSubmit}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
          gap: "0.75rem",
          marginBottom: "1.25rem"
        }}
      >
        <input
          value={form.name}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, name: event.target.value }))
          }
          placeholder="Volunteer name"
          required
        />
        <input
          value={form.role}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, role: event.target.value }))
          }
          placeholder="Role or skills"
        />
        <input
          value={form.contact}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, contact: event.target.value }))
          }
          placeholder="Contact info"
        />
        <button type="submit" className="btn">
          Add Volunteer
        </button>
      </form>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {filteredVolunteers.length === 0 ? (
          <p className="muted">No volunteers match this search.</p>
        ) : (
          filteredVolunteers.map((volunteer) => (
            <div
              key={volunteer.id}
              style={{
                padding: "0.85rem 1rem",
                borderRadius: "14px",
                border: "1px solid rgb(var(--border))",
                background: "rgba(255,255,255,0.9)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <div>
                <h3 style={{ margin: "0 0 0.3rem", fontSize: "1rem" }}>
                  {volunteer.name}
                </h3>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    fontSize: "0.85rem"
                  }}
                  className="muted"
                >
                  {volunteer.role ? <span>{volunteer.role}</span> : null}
                  {volunteer.contact ? (
                    <span style={{ color: "rgb(var(--primary))" }}>
                      {volunteer.contact}
                    </span>
                  ) : null}
                  <span className="badge">
                    {volunteer.active ? "Active" : "On break"}
                  </span>
                </div>
              </div>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() =>
                    updateVolunteer(volunteer.id, { active: !volunteer.active })
                  }
                >
                  {volunteer.active ? "Mark inactive" : "Reactivate"}
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    const confirmed = window.confirm(
                      `Remove ${volunteer.name} and their attendance records?`
                    );
                    if (confirmed) {
                      removeVolunteer(volunteer.id);
                    }
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

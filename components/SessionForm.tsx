"use client";

import { FormEvent, useState } from "react";
import { useAttendance } from "./AttendanceContext";

type FormState = {
  title: string;
  date: string;
  location: string;
  focusArea: string;
  notes: string;
};

const initialState: FormState = {
  title: "",
  date: "",
  location: "",
  focusArea: "",
  notes: ""
};

export function SessionForm() {
  const [form, setForm] = useState(initialState);
  const { addSession } = useAttendance();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.title || !form.date) {
      alert("Session title and date are required.");
      return;
    }

    addSession({
      title: form.title,
      date: form.date,
      location: form.location || undefined,
      focusArea: form.focusArea || undefined,
      notes: form.notes || undefined
    });

    setForm(initialState);
  };

  return (
    <form onSubmit={handleSubmit} className="card">
      <div className="section-title">
        <h2>Plan New Session</h2>
        <button type="submit" className="btn">
          Save Session
        </button>
      </div>
      <div className="grid-two">
        <div className="input-group">
          <label htmlFor="session-title">Session Title *</label>
          <input
            id="session-title"
            value={form.title}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, title: event.target.value }))
            }
            placeholder="Community Health Workshop"
            required
          />
        </div>
        <div className="input-group">
          <label htmlFor="session-date">Date *</label>
          <input
            id="session-date"
            type="date"
            value={form.date}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, date: event.target.value }))
            }
            required
          />
        </div>
        <div className="input-group">
          <label htmlFor="session-location">Location</label>
          <input
            id="session-location"
            value={form.location}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, location: event.target.value }))
            }
            placeholder="Community Center, Ward 4"
          />
        </div>
        <div className="input-group">
          <label htmlFor="session-focus">Focus Area</label>
          <input
            id="session-focus"
            value={form.focusArea}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, focusArea: event.target.value }))
            }
            placeholder="Youth Mentoring"
          />
        </div>
      </div>
      <div className="input-group" style={{ marginTop: "1rem" }}>
        <label htmlFor="session-notes">Goals & Notes</label>
        <textarea
          id="session-notes"
          rows={3}
          value={form.notes}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, notes: event.target.value }))
          }
          placeholder="Share agenda, logistics, or key impact metrics to track."
        />
      </div>
    </form>
  );
}

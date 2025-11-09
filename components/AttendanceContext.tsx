"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState
} from "react";
import { v4 as uuid } from "uuid";
import { useLocalStorage } from "../lib/useLocalStorage";
import type {
  AttendanceData,
  AttendanceStatus,
  Session,
  SessionAttendance,
  Volunteer
} from "../lib/types";

type AttendanceContextValue = {
  data: AttendanceData;
  selectedSessionId: string | null;
  setSelectedSessionId: (id: string | null) => void;
  addVolunteer: (volunteer: Omit<Volunteer, "id">) => void;
  updateVolunteer: (id: string, patch: Partial<Volunteer>) => void;
  removeVolunteer: (id: string) => void;
  addSession: (session: Omit<Session, "id" | "attendance">) => void;
  updateSession: (id: string, patch: Partial<Session>) => void;
  removeSession: (id: string) => void;
  setAttendance: (
    sessionId: string,
    volunteerId: string,
    status: AttendanceStatus,
    note?: string
  ) => void;
  getAttendanceForSession: (sessionId: string) => SessionAttendance[];
  getVolunteerAttendanceSummary: (
    volunteerId: string
  ) => { present: number; total: number; attendanceRate: number };
};

const defaultData: AttendanceData = {
  volunteers: [],
  sessions: [],
  lastUpdated: new Date().toISOString()
};

const AttendanceContext = createContext<AttendanceContextValue | null>(null);

export function AttendanceProvider({ children }: { children: React.ReactNode }) {
  const [data, setData, hydrated] = useLocalStorage<AttendanceData>(
    "attendance-data",
    defaultData
  );
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    null
  );

  const commit = useCallback(
    (next: AttendanceData) => {
      setData({
        ...next,
        lastUpdated: new Date().toISOString()
      });
    },
    [setData]
  );

  const addVolunteer = useCallback(
    (volunteer: Omit<Volunteer, "id">) => {
      commit({
        ...data,
        volunteers: [
          ...data.volunteers,
          {
            ...volunteer,
            id: uuid()
          }
        ]
      });
    },
    [commit, data]
  );

  const updateVolunteer = useCallback(
    (id: string, patch: Partial<Volunteer>) => {
      commit({
        ...data,
        volunteers: data.volunteers.map((vol) =>
          vol.id === id ? { ...vol, ...patch } : vol
        )
      });
    },
    [commit, data]
  );

  const removeVolunteer = useCallback(
    (id: string) => {
      commit({
        ...data,
        volunteers: data.volunteers.filter((vol) => vol.id !== id),
        sessions: data.sessions.map((session) => ({
          ...session,
          attendance: session.attendance.filter(
            (attendance) => attendance.volunteerId !== id
          )
        }))
      });
    },
    [commit, data]
  );

  const addSession = useCallback(
    (session: Omit<Session, "id" | "attendance">) => {
      const sessionId = uuid();
      const attendanceSeed: SessionAttendance[] = data.volunteers.map(
        (volunteer) => ({
          volunteerId: volunteer.id,
          status: volunteer.active ? "absent" : "excused"
        })
      );

      const nextData: AttendanceData = {
        ...data,
        sessions: [
          {
            ...session,
            id: sessionId,
            attendance: attendanceSeed
          },
          ...data.sessions
        ]
      };

      commit(nextData);
      setSelectedSessionId(sessionId);
    },
    [commit, data]
  );

  const updateSession = useCallback(
    (id: string, patch: Partial<Session>) => {
      commit({
        ...data,
        sessions: data.sessions.map((session) =>
          session.id === id ? { ...session, ...patch } : session
        )
      });
    },
    [commit, data]
  );

  const removeSession = useCallback(
    (id: string) => {
      commit({
        ...data,
        sessions: data.sessions.filter((session) => session.id !== id)
      });
      if (selectedSessionId === id) {
        setSelectedSessionId(null);
      }
    },
    [commit, data, selectedSessionId]
  );

  const setAttendance = useCallback(
    (
      sessionId: string,
      volunteerId: string,
      status: AttendanceStatus,
      note?: string
    ) => {
      commit({
        ...data,
        sessions: data.sessions.map((session) =>
          session.id === sessionId
            ? {
                ...session,
                attendance: upsertAttendance(
                  session.attendance,
                  volunteerId,
                  status,
                  note
                )
              }
            : session
        )
      });
    },
    [commit, data]
  );

  const getAttendanceForSession = useCallback(
    (sessionId: string) => {
      return data.sessions.find((session) => session.id === sessionId)
        ?.attendance ?? [];
    },
    [data.sessions]
  );

  const getVolunteerAttendanceSummary = useCallback(
    (volunteerId: string) => {
      const relevantSessions = data.sessions.filter((session) =>
        session.attendance.some((entry) => entry.volunteerId === volunteerId)
      );
      const presentCount = relevantSessions.reduce((count, session) => {
        const entry = session.attendance.find(
          (record) => record.volunteerId === volunteerId
        );
        if (!entry) return count;
        return entry.status === "present" ? count + 1 : count;
      }, 0);
      const total =
        relevantSessions.filter((session) =>
          session.attendance.some(
            (record) =>
              record.volunteerId === volunteerId &&
              record.status !== "excused"
          )
        ).length || 0;
      const attendanceRate = total === 0 ? 0 : Math.round((presentCount / total) * 100);
      return {
        present: presentCount,
        total,
        attendanceRate
      };
    },
    [data.sessions]
  );

  const value = useMemo<AttendanceContextValue>(() => {
    return {
      data: hydrated ? data : defaultData,
      selectedSessionId,
      setSelectedSessionId,
      addVolunteer,
      updateVolunteer,
      removeVolunteer,
      addSession,
      updateSession,
      removeSession,
      setAttendance,
      getAttendanceForSession,
      getVolunteerAttendanceSummary
    };
  }, [
    addSession,
    addVolunteer,
    data,
    getAttendanceForSession,
    getVolunteerAttendanceSummary,
    hydrated,
    removeSession,
    removeVolunteer,
    selectedSessionId,
    setAttendance,
    updateSession,
    updateVolunteer
  ]);

  return (
    <AttendanceContext.Provider value={value}>
      {children}
    </AttendanceContext.Provider>
  );
}

function upsertAttendance(
  list: SessionAttendance[],
  volunteerId: string,
  status: AttendanceStatus,
  note?: string
) {
  const existing = list.find((entry) => entry.volunteerId === volunteerId);
  if (existing) {
    return list.map((entry) =>
      entry.volunteerId === volunteerId
        ? {
            ...entry,
            status,
            note
          }
        : entry
    );
  }
  return [
    ...list,
    {
      volunteerId,
      status,
      note
    }
  ];
}

export function useAttendance() {
  const ctx = useContext(AttendanceContext);
  if (!ctx) {
    throw new Error("useAttendance must be used within AttendanceProvider");
  }
  return ctx;
}

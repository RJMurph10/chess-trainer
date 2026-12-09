import { useEffect, useState } from "react";
export interface SavedLine {
  openingId: string;
  variation: number;
  note: string;
  studied: boolean;
}
export interface PracticeRecord {
  openingId: string;
  variation: number;
  correct: number;
  total: number;
  date: string;
}
export interface Profile {
  saved: SavedLine[];
  practices: PracticeRecord[];
}
export const PROFILE_KEY = "openinglab.profile.v1";
const empty: Profile = { saved: [], practices: [] };
export function readProfile(): Profile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return empty;
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || !data || !("saved" in data) || !("practices" in data))
      return empty;
    const d = data as Profile;
    return {
      saved: Array.isArray(d.saved)
        ? d.saved.filter(
            (s) =>
              s &&
              typeof s.openingId === "string" &&
              Number.isInteger(s.variation) &&
              typeof s.note === "string" &&
              typeof s.studied === "boolean",
          )
        : [],
      practices: Array.isArray(d.practices)
        ? d.practices.filter(
            (p) =>
              p &&
              typeof p.openingId === "string" &&
              typeof p.correct === "number" &&
              typeof p.total === "number" &&
              typeof p.date === "string",
          )
        : [],
    };
  } catch {
    return empty;
  }
}
export function writeProfile(profile: Profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event("openinglab-profile"));
}
export function useProfile() {
  const [profile, setProfile] = useState<Profile>(empty);
  const [error, setError] = useState("");
  useEffect(() => {
    const load = () => setProfile(readProfile());
    load();
    window.addEventListener("storage", load);
    window.addEventListener("openinglab-profile", load);
    return () => {
      window.removeEventListener("storage", load);
      window.removeEventListener("openinglab-profile", load);
    };
  }, []);
  const update = (fn: (p: Profile) => Profile) => {
    try {
      writeProfile(fn(readProfile()));
      setError("");
    } catch {
      setError("Your browser could not save this change. Allow local storage and try again.");
    }
  };
  const toggle = (openingId: string, variation = 0) =>
    update((p) => ({
      ...p,
      saved: p.saved.some((s) => s.openingId === openingId && s.variation === variation)
        ? p.saved.filter((s) => s.openingId !== openingId || s.variation !== variation)
        : [...p.saved, { openingId, variation, note: "", studied: false }],
    }));
  return { profile, update, toggle, error };
}

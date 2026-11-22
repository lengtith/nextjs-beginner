"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type ClassItem = { _id: string; name: string };

export default function ClassesPage() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadClasses() {
    try {
      const response = await fetch("/api/classes");
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setClasses(data);
      setError("");
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadClasses();
  }, []);

  async function createClass(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const response = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!response.ok) throw new Error((await response.json()).message);
      setName("");
      await loadClasses();
    } catch (err) {
      setError(String(err));
    } finally {
      setSaving(false);
    }
  }

  const input =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-700 dark:bg-gray-900";

  return (
    <div className="flex-1 bg-gray-50 px-4 py-10 dark:bg-gray-950">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Classes</h1>
            <p className="mt-1 text-sm text-gray-500">
              {classes.length} {classes.length === 1 ? "class" : "classes"} ·
              click a class to see its students
            </p>
          </div>
          <Link href="/students" className="text-sm text-indigo-600 hover:underline">
            Manage students →
          </Link>
        </div>

        <form
          onSubmit={createClass}
          className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:flex-row sm:items-end dark:border-gray-800 dark:bg-gray-900/50"
        >
          <input
            className={input}
            placeholder="Class name, e.g. Web Development"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <button
            type="submit"
            disabled={saving}
            className="shrink-0 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 active:scale-95 disabled:opacity-50"
          >
            {saving ? "Adding…" : "+ Add class"}
          </button>
        </form>

        {error && (
          <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-400">
            {error}
          </p>
        )}

        {loading ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : classes.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-gray-300 py-12 text-center text-sm text-gray-500 dark:border-gray-700">
            No classes yet. Add the first one above.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {classes.map((c) => (
              <Link
                key={c._id}
                href={`/classes/${c._id}`}
                className="group flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-gray-800 dark:bg-gray-900/50"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">{c.name}</p>
                  <p className="font-mono text-xs text-gray-500">{c._id}</p>
                </div>
                <span className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-indigo-500">
                  →
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type ClassItem = { _id: string; name: string };
type Student = { _id: string; name: string; age: number };

export default function ClassDetail() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [item, setItem] = useState<ClassItem | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadClass() {
    const response = await fetch(`/api/classes/${params.id}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.message);
    setItem(data);
    setName(data.name);
  }

  // GET /api/classes/:id/students → enrollments + $in
  async function loadStudents() {
    const response = await fetch(`/api/classes/${params.id}/students`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.message);
    setStudents(data);
  }

  useEffect(() => {
    Promise.all([loadClass(), loadStudents()]).catch((err) =>
      setError(String(err)),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  // Rename: only 1 update, because students reference the class _id
  async function rename(e: React.FormEvent) {
    e.preventDefault();
    try {
      const response = await fetch(`/api/classes/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setMessage(data.message);
      setError("");
      await loadClass();
    } catch (err) {
      setError(String(err));
    }
  }

  async function deleteClass() {
    try {
      const response = await fetch(`/api/classes/${params.id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      router.push("/classes");
    } catch (err) {
      setError(String(err));
    }
  }

  const input =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-700 dark:bg-gray-900";
  const box =
    "flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900/50";

  if (error && !item) return <p className="p-10 text-rose-600">{error}</p>;
  if (!item) return <p className="p-10 text-gray-500">Loading...</p>;

  return (
    <div className="flex-1 bg-gray-50 px-4 py-10 dark:bg-gray-950">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <Link href="/classes" className="text-sm text-indigo-600 hover:underline">
          ← All classes
        </Link>

        <div>
          <h1 className="text-2xl font-bold tracking-tight">{item.name}</h1>
          <p className="mt-1 font-mono text-xs text-gray-500">_id: {item._id}</p>
        </div>

        {error && (
          <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
        )}
        {message && !error && (
          <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {message}
          </p>
        )}

        <form onSubmit={rename} className={box}>
          <h2 className="font-semibold">Rename class (reference = 1 update)</h2>
          <div className="flex gap-2">
            <input className={input} value={name} onChange={(e) => setName(e.target.value)} required />
            <button type="submit" className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
              Save
            </button>
            <button
              type="button"
              onClick={deleteClass}
              className="shrink-0 rounded-lg border border-rose-300 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50"
            >
              Delete
            </button>
          </div>
        </form>

        <div className={box}>
          <h2 className="font-semibold">
            Students ({students.length}) · through enrollments
          </h2>
          {students.length === 0 ? (
            <p className="text-sm text-gray-500">
              No students yet. Enroll one from a student&apos;s page.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {students.map((s) => (
                <li key={s._id}>
                  <Link
                    href={`/students/${s._id}`}
                    className="flex justify-between rounded-lg border px-3 py-2 text-sm hover:border-indigo-300"
                  >
                    <span>{s.name}</span>
                    <span className="text-gray-500">{s.age} years</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

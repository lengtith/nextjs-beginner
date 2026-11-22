"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Student = {
  _id: string;
  name: string;
  age: number;
  card?: { number: string; expires: string }; // 1 : 1 embed
};

type ClassItem = { _id: string; name: string };

export default function StudentDetail() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [student, setStudent] = useState<Student | null>(null);
  const [myClasses, setMyClasses] = useState<ClassItem[]>([]); // N : N
  const [allClasses, setAllClasses] = useState<ClassItem[]>([]);
  const [classId, setClassId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpires, setCardExpires] = useState("");

  async function loadStudent() {
    const response = await fetch(`/api/students/${params.id}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.message);
    setStudent(data);
    setName(data.name ?? "");
    setAge(String(data.age ?? ""));
    setCardNumber(data.card?.number ?? "");
    setCardExpires(data.card?.expires ?? "");
  }

  // GET /api/students/:id/classes → enrollments + $in
  async function loadMyClasses() {
    const response = await fetch(`/api/students/${params.id}/classes`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.message);
    setMyClasses(data);
  }

  async function loadAllClasses() {
    const response = await fetch("/api/classes");
    const data = await response.json();
    if (!response.ok) throw new Error(data.message);
    setAllClasses(data);
  }

  useEffect(() => {
    Promise.all([loadStudent(), loadMyClasses(), loadAllClasses()]).catch(
      (err) => setError(String(err)),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  // PATCH: update name, age and the embedded card
  async function saveStudent(e: React.FormEvent) {
    e.preventDefault();
    try {
      const response = await fetch(`/api/students/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          age: Number(age),
          card: { number: cardNumber, expires: cardExpires },
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setMessage(data.message);
      setError("");
      await loadStudent();
    } catch (err) {
      setError(String(err));
    }
  }

  async function deleteStudent() {
    try {
      const response = await fetch(`/api/students/${params.id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      router.push("/students");
    } catch (err) {
      setError(String(err));
    }
  }

  // POST /api/enrollments → 409 if already enrolled
  async function enroll(e: React.FormEvent) {
    e.preventDefault();
    if (!classId) return;
    try {
      const response = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: params.id, classId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setMessage(data.message);
      setError("");
      setClassId("");
      await loadMyClasses();
    } catch (err) {
      setError(String(err));
    }
  }

  async function unenroll(id: string) {
    try {
      const response = await fetch("/api/enrollments", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: params.id, classId: id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setMessage(data.message);
      await loadMyClasses();
    } catch (err) {
      setError(String(err));
    }
  }

  const input =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-700 dark:bg-gray-900";
  const box =
    "flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900/50";
  const button =
    "rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 active:scale-95 disabled:opacity-50";

  if (error && !student) {
    return <p className="p-10 text-rose-600">{error}</p>;
  }
  if (!student) return <p className="p-10 text-gray-500">Loading...</p>;

  return (
    <div className="flex-1 bg-gray-50 px-4 py-10 dark:bg-gray-950">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <Link href="/students" className="text-sm text-indigo-600 hover:underline">
          ← All students
        </Link>

        <div>
          <h1 className="text-2xl font-bold tracking-tight">{student.name}</h1>
          <p className="mt-1 font-mono text-xs text-gray-500">_id: {student._id}</p>
        </div>

        {error && (
          <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
        )}
        {message && !error && (
          <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {message}
          </p>
        )}

        {/* 1 : 1 - student and embedded card */}
        <form onSubmit={saveStudent} className={box}>
          <h2 className="font-semibold">Student + Card (1 : 1, embed)</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input className={input} placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <input className={input} placeholder="Age" type="number" value={age} onChange={(e) => setAge(e.target.value)} required />
            <input className={input} placeholder="Card number" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} />
            <input className={input} placeholder="Expires" value={cardExpires} onChange={(e) => setCardExpires(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <button type="submit" className={button}>Save</button>
            <button
              type="button"
              onClick={deleteStudent}
              className="rounded-lg border border-rose-300 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50"
            >
              Delete student
            </button>
          </div>
        </form>

        {/* N : N - classes through enrollments */}
        <div className={box}>
          <h2 className="font-semibold">Classes (N : N, enrollments)</h2>

          {myClasses.length === 0 ? (
            <p className="text-sm text-gray-500">Not enrolled in any class yet.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {myClasses.map((c) => (
                <li key={c._id} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
                  <Link href={`/classes/${c._id}`} className="hover:underline">
                    {c.name}
                  </Link>
                  <button onClick={() => unenroll(c._id)} className="text-xs text-rose-600 hover:underline">
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={enroll} className="flex gap-2">
            <select className={input} value={classId} onChange={(e) => setClassId(e.target.value)}>
              <option value="">Choose a class…</option>
              {allClasses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <button type="submit" disabled={!classId} className={`${button} shrink-0`}>
              Enroll
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

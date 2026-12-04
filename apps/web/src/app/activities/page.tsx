
"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import AuthGuard from "@/components/auth/AuthGuard";

type Activity = {
  id: string;
  title: string;
  type: string;
  status: string;
  dueDate?: string;
};

export default function ActivitiesPage() {
  const [items, setItems] = useState<Activity[]>([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    type: "TASK",
    dueDate: "",
  });

  async function load() {
    try {
      const result = await apiRequest("/activities");
      const data = result.data ?? result.activities ?? result;
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load activities");
    }
  }

  useEffect(() => { load(); }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest("/activities", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          dueDate: form.dueDate || undefined,
        }),
      });
      setForm({ title: "", type: "TASK", dueDate: "" });
      setError("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create activity");
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this activity?")) return;
    try {
      await apiRequest(`/activities/${id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    }
  }

  return (
    <AuthGuard>
      <main className="min-h-screen bg-slate-50 p-6 text-slate-900">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-3xl font-bold">Activities</h1>
          <p className="mb-6 mt-1 text-slate-500">Manage calls, meetings, emails and tasks.</p>

          <form onSubmit={create} className="mb-6 grid gap-3 rounded-xl border bg-white p-5 md:grid-cols-3">
            <input required placeholder="Activity title" value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="rounded-lg border p-3" />
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
              className="rounded-lg border p-3">
              <option value="TASK">Task</option>
              <option value="CALL">Call</option>
              <option value="EMAIL">Email</option>
              <option value="MEETING">Meeting</option>
              <option value="NOTE">Note</option>
            </select>
            <input type="datetime-local" value={form.dueDate}
              onChange={e => setForm({ ...form, dueDate: e.target.value })}
              className="rounded-lg border p-3" />
            <button className="rounded-lg bg-blue-600 p-3 font-semibold text-white md:col-span-3">Add Activity</button>
          </form>

          {error && <p className="mb-4 text-red-600">{error}</p>}

          <div className="space-y-3">
            {items.map(item => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4">
                <div>
                  <h2 className="font-semibold">{item.title}</h2>
                  <p className="text-sm text-slate-500">{item.type} · {item.status}</p>
                  {item.dueDate && <p className="text-xs text-slate-400">{new Date(item.dueDate).toLocaleString()}</p>}
                </div>
                <button onClick={() => remove(item.id)} className="text-sm text-red-600">Delete</button>
              </div>
            ))}
            {items.length === 0 && !error && (
              <p className="rounded-xl border bg-white p-8 text-center text-slate-500">No activities yet.</p>
            )}
          </div>
        </div>
      </main>
    </AuthGuard>
  );
}

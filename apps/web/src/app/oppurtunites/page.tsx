
"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import AuthGuard from "@/components/auth/AuthGuard";

type Opportunity = {
  id: string;
  name: string;
  amount: number | string;
  status: string;
  currency?: string;
};

export default function OpportunitiesPage() {
  const [items, setItems] = useState<Opportunity[]>([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    amount: "",
    currency: "INR",
  });

  async function load() {
    try {
      const result = await apiRequest("/opportunities");
      const data = result.data ?? result.opportunities ?? result;
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    }
  }

  useEffect(() => { load(); }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest("/opportunities", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          amount: Number(form.amount),
        }),
      });
      setForm({ name: "", amount: "", currency: "INR" });
      setError("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create opportunity");
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this opportunity?")) return;
    try {
      await apiRequest(`/opportunities/${id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    }
  }

  return (
    <AuthGuard>
      <main className="min-h-screen bg-slate-50 p-6 text-slate-900">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-3xl font-bold">Opportunities</h1>
          <p className="mb-6 mt-1 text-slate-500">Track potential revenue and deals.</p>

          <form onSubmit={create} className="mb-6 grid gap-3 rounded-xl border bg-white p-5 md:grid-cols-3">
            <input required placeholder="Opportunity name" className="rounded-lg border p-3"
              value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <input required type="number" min="0" step="0.01" placeholder="Amount" className="rounded-lg border p-3"
              value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
            <button className="rounded-lg bg-blue-600 p-3 font-semibold text-white">Add Opportunity</button>
          </form>

          {error && <p className="mb-4 text-red-600">{error}</p>}

          <div className="overflow-x-auto rounded-xl border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100">
                <tr>
                  <th className="p-4">Opportunity</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr><td colSpan={4} className="p-6 text-center">No opportunities found.</td></tr>
                ) : items.map(item => (
                  <tr key={item.id} className="border-t">
                    <td className="p-4 font-medium">{item.name}</td>
                    <td className="p-4">{item.currency ?? "INR"} {Number(item.amount).toLocaleString("en-IN")}</td>
                    <td className="p-4">{item.status}</td>
                    <td className="p-4">
                      <button onClick={() => remove(item.id)} className="text-red-600">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </AuthGuard>
  );
}

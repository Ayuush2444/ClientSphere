
"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import AuthGuard from "@/components/auth/AuthGuard";

type Stage = {
  id: string;
  name: string;
  order: number;
  probability: number;
};

type Pipeline = {
  id: string;
  name: string;
  description?: string;
  stages?: Stage[];
};

export default function PipelinesPage() {
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function load() {
    try {
      const result = await apiRequest("/pipelines");
      const data = result.data ?? result.pipelines ?? result;
      setPipelines(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load pipelines");
    }
  }

  useEffect(() => { load(); }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest("/pipelines", {
        method: "POST",
        body: JSON.stringify({
          name,
          stages: [
            { name: "New", order: 1, probability: 10 },
            { name: "Qualified", order: 2, probability: 30 },
            { name: "Proposal", order: 3, probability: 60 },
            { name: "Negotiation", order: 4, probability: 80 },
            { name: "Won", order: 5, probability: 100, isClosed: true },
          ],
        }),
      });
      setName("");
      setError("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create pipeline");
    }
  }

  return (
    <AuthGuard>
      <main className="min-h-screen bg-slate-50 p-6 text-slate-900">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-3xl font-bold">Sales Pipelines</h1>
          <p className="mb-6 mt-1 text-slate-500">Organize your sales process into stages.</p>

          <form onSubmit={create} className="mb-6 flex flex-wrap gap-3 rounded-xl border bg-white p-5">
            <input required value={name} onChange={e => setName(e.target.value)}
              placeholder="Pipeline name" className="min-w-0 flex-1 rounded-lg border p-3" />
            <button className="rounded-lg bg-blue-600 px-5 py-3 text-white">Create Pipeline</button>
          </form>

          {error && <p className="mb-4 text-red-600">{error}</p>}

          <div className="grid gap-5 md:grid-cols-2">
            {pipelines.map(p => (
              <section key={p.id} className="rounded-xl border bg-white p-5">
                <h2 className="text-xl font-semibold">{p.name}</h2>
                <p className="mt-1 text-sm text-slate-500">{p.description || "Sales pipeline"}</p>
                <div className="mt-4 space-y-2">
                  {p.stages?.sort((a, b) => a.order - b.order).map(stage => (
                    <div key={stage.id} className="flex justify-between rounded-lg bg-slate-50 p-3">
                      <span>{stage.name}</span>
                      <span className="text-slate-500">{stage.probability}%</span>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {pipelines.length === 0 && !error && (
            <p className="rounded-xl border bg-white p-8 text-center text-slate-500">No pipelines created yet.</p>
          )}
        </div>
      </main>
    </AuthGuard>
  );
}

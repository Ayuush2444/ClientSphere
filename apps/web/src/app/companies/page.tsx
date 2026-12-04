
"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import AuthGuard from "@/components/auth/AuthGuard";

type Company = {
  id: string;
  name: string;
  industry?: string;
  website?: string;
  phone?: string;
  address?: string;
};

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    name: "",
    industry: "",
    website: "",
    phone: "",
    address: "",
  });

  async function loadCompanies() {
    try {
      setLoading(true);
      const result = await apiRequest("/companies");
      const data = result.data ?? result.companies ?? result;
      setCompanies(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load companies");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCompanies();
  }, []);

  async function createCompany(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest("/companies", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setForm({ name: "", industry: "", website: "", phone: "", address: "" });
      await loadCompanies();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create company");
    }
  }

  async function deleteCompany(id: string) {
    if (!confirm("Delete this company?")) return;
    try {
      await apiRequest(`/companies/${id}`, { method: "DELETE" });
      await loadCompanies();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete company");
    }
  }

  const filtered = companies.filter(c =>
    `${c.name} ${c.industry ?? ""}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AuthGuard>
      <main className="min-h-screen bg-slate-50 p-6 text-slate-900">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-3xl font-bold">Companies</h1>
          <p className="mb-6 mt-1 text-slate-500">Manage your business accounts.</p>

          <form onSubmit={createCompany} className="mb-6 grid gap-3 rounded-xl border bg-white p-5 md:grid-cols-3">
            <input required placeholder="Company name" className="rounded-lg border p-3"
              value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <input placeholder="Industry" className="rounded-lg border p-3"
              value={form.industry} onChange={e => setForm({ ...form, industry: e.target.value })} />
            <input placeholder="Website" className="rounded-lg border p-3"
              value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} />
            <input placeholder="Phone" className="rounded-lg border p-3"
              value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            <input placeholder="Address" className="rounded-lg border p-3"
              value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
            <button className="rounded-lg bg-blue-600 p-3 font-semibold text-white">Add Company</button>
          </form>

          <input placeholder="Search companies..." value={search}
            onChange={e => setSearch(e.target.value)}
            className="mb-4 w-full rounded-lg border bg-white p-3" />

          {error && <p className="mb-4 text-red-600">{error}</p>}

          <div className="overflow-x-auto rounded-xl border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100">
                <tr>
                  <th className="p-4">Company</th>
                  <th className="p-4">Industry</th>
                  <th className="p-4">Website</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5} className="p-6 text-center">Loading...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={5} className="p-6 text-center">No companies found.</td></tr>
                ) : filtered.map(c => (
                  <tr key={c.id} className="border-t">
                    <td className="p-4 font-medium">{c.name}</td>
                    <td className="p-4">{c.industry || "—"}</td>
                    <td className="p-4">{c.website || "—"}</td>
                    <td className="p-4">{c.phone || "—"}</td>
                    <td className="p-4">
                      <button onClick={() => deleteCompany(c.id)} className="text-red-600">Delete</button>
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

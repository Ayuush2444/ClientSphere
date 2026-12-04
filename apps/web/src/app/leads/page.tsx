
"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import AuthGuard from "@/components/auth/AuthGuard";
import { Plus, Search, RefreshCw, Trash2 } from "lucide-react";

type Lead = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  source?: string;
  status?: string;
};

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    source: "WEBSITE",
  });

  async function loadLeads() {
    setLoading(true);
    setError("");

    try {
      const result = await apiRequest("/leads");
      const records = result.data ?? result.leads ?? result;
      setLeads(Array.isArray(records) ? records : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load leads");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLeads();
  }, []);

  async function createLead(e: React.FormEvent) {
    e.preventDefault();

    try {
      await apiRequest("/leads", {
        method: "POST",
        body: JSON.stringify(form),
      });

      setForm({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        source: "WEBSITE",
      });

      setShowForm(false);
      await loadLeads();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create lead");
    }
  }

  async function deleteLead(id: string) {
    if (!confirm("Are you sure you want to delete this lead?")) return;

    try {
      await apiRequest(`/leads/${id}`, { method: "DELETE" });
      await loadLeads();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete lead");
    }
  }

  const filteredLeads = leads.filter((lead) =>
    `${lead.firstName} ${lead.lastName} ${lead.email ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <AuthGuard>
      <main className="min-h-screen bg-slate-50 p-6 text-slate-900">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold">Leads</h1>
              <p className="mt-1 text-slate-500">
                Manage and track your potential customers.
              </p>
            </div>

            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-white hover:bg-blue-700"
            >
              <Plus size={18} />
              Add Lead
            </button>
          </div>

          {showForm && (
            <form
              onSubmit={createLead}
              className="mb-6 grid gap-4 rounded-xl border bg-white p-5 md:grid-cols-2"
            >
              <input
                required
                placeholder="First name"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="rounded-lg border p-3"
              />

              <input
                required
                placeholder="Last name"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="rounded-lg border p-3"
              />

              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="rounded-lg border p-3"
              />

              <input
                placeholder="Phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="rounded-lg border p-3"
              />

              <select
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                className="rounded-lg border p-3"
              >
                <option value="WEBSITE">Website</option>
                <option value="REFERRAL">Referral</option>
                <option value="LINKEDIN">LinkedIn</option>
                <option value="CAMPAIGN">Campaign</option>
                <option value="COLD_CALL">Cold Call</option>
                <option value="OTHER">Other</option>
              </select>

              <button
                type="submit"
                className="rounded-lg bg-blue-600 p-3 font-medium text-white hover:bg-blue-700"
              >
                Save Lead
              </button>
            </form>
          )}

          <div className="mb-5 flex flex-wrap items-center gap-3">
            <div className="flex flex-1 items-center gap-2 rounded-lg border bg-white px-3 py-2">
              <Search size={18} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search leads..."
                className="w-full bg-transparent outline-none"
              />
            </div>

            <button
              onClick={loadLeads}
              className="rounded-lg border bg-white p-3 hover:bg-slate-100"
              title="Refresh"
            >
              <RefreshCw size={18} />
            </button>
          </div>

          {error && (
            <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-600">
              {error}
            </p>
          )}

          <div className="overflow-x-auto rounded-xl border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Source</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="p-8 text-center">Loading leads...</td></tr>
                ) : filteredLeads.length === 0 ? (
                  <tr><td colSpan={6} className="p-8 text-center text-slate-500">No leads found.</td></tr>
                ) : (
                  filteredLeads.map((lead) => (
                    <tr key={lead.id} className="border-t hover:bg-slate-50">
                      <td className="p-4 font-medium">
                        {lead.firstName} {lead.lastName}
                      </td>
                      <td className="p-4">{lead.email || "—"}</td>
                      <td className="p-4">{lead.phone || "—"}</td>
                      <td className="p-4">{lead.source || "—"}</td>
                      <td className="p-4">{lead.status || "NEW"}</td>
                      <td className="p-4">
                        <button
                          onClick={() => deleteLead(lead.id)}
                          className="text-red-500 hover:text-red-700"
                          title="Delete lead"
                        >
                          <Trash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-sm text-slate-500">
            Showing {filteredLeads.length} of {leads.length} leads
          </p>
        </div>
      </main>
    </AuthGuard>
  );
}

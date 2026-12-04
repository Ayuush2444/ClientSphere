
"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import AuthGuard from "@/components/auth/AuthGuard";

type Contact = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  jobTitle?: string;
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    jobTitle: "",
  });

  async function loadContacts() {
    try {
      setLoading(true);
      const result = await apiRequest("/contacts");
      const data = result.data ?? result.contacts ?? result;
      setContacts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load contacts");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadContacts();
  }, []);

  async function createContact(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest("/contacts", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setForm({ firstName: "", lastName: "", email: "", phone: "", jobTitle: "" });
      await loadContacts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create contact");
    }
  }

  async function deleteContact(id: string) {
    if (!confirm("Delete this contact?")) return;
    try {
      await apiRequest(`/contacts/${id}`, { method: "DELETE" });
      await loadContacts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete contact");
    }
  }

  const filtered = contacts.filter((c) =>
    `${c.firstName} ${c.lastName} ${c.email ?? ""}`
      .toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AuthGuard>
      <main className="min-h-screen bg-slate-50 p-6 text-slate-900">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-3xl font-bold">Contacts</h1>
          <p className="mb-6 mt-1 text-slate-500">Manage your customer relationships.</p>

          <form onSubmit={createContact} className="mb-6 grid gap-3 rounded-xl border bg-white p-5 md:grid-cols-3">
            <input required placeholder="First name" className="rounded-lg border p-3"
              value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} />
            <input required placeholder="Last name" className="rounded-lg border p-3"
              value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} />
            <input type="email" placeholder="Email" className="rounded-lg border p-3"
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            <input placeholder="Phone" className="rounded-lg border p-3"
              value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            <input placeholder="Job title" className="rounded-lg border p-3"
              value={form.jobTitle} onChange={e => setForm({ ...form, jobTitle: e.target.value })} />
            <button className="rounded-lg bg-blue-600 p-3 font-semibold text-white">Add Contact</button>
          </form>

          <input placeholder="Search contacts..." value={search}
            onChange={e => setSearch(e.target.value)}
            className="mb-4 w-full rounded-lg border bg-white p-3" />

          {error && <p className="mb-4 text-red-600">{error}</p>}

          <div className="overflow-x-auto rounded-xl border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100">
                <tr>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Job title</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5} className="p-6 text-center">Loading...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={5} className="p-6 text-center">No contacts found.</td></tr>
                ) : filtered.map(c => (
                  <tr key={c.id} className="border-t">
                    <td className="p-4 font-medium">{c.firstName} {c.lastName}</td>
                    <td className="p-4">{c.email || "—"}</td>
                    <td className="p-4">{c.phone || "—"}</td>
                    <td className="p-4">{c.jobTitle || "—"}</td>
                    <td className="p-4">
                      <button onClick={() => deleteContact(c.id)} className="text-red-600">Delete</button>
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

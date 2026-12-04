"use client";
import AuthGuard from "@/components/auth/AuthGuard";
import { useState } from "react";
import {
  Users,
  Building2,
  Target,
  IndianRupee,
  ArrowUpRight,
  Plus,
} from "lucide-react";

import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import MetricCard from "@/components/dashboard/MetricCard";

const leads = [
  { name: "Rahul Sharma", company: "Acme Technologies", status: "New", amount: "₹45,000" },
  { name: "Priya Verma", company: "TechNova", status: "Qualified", amount: "₹80,000" },
  { name: "Aman Gupta", company: "Cloud Systems", status: "Contacted", amount: "₹35,000" },
  { name: "Sneha Patel", company: "Digital Works", status: "New", amount: "₹60,000" },
];

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
  <AuthGuard>
    <div className="min-h-screen bg-slate-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
      <div className="lg:pl-64">
        <Header onMenuClick={() => setSidebarOpen(true)} />

        <main className="p-5 sm:p-8">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Dashboard
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Here's what's happening with your sales today.
              </p>
            </div>

            <button className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
              <Plus size={18} />
              Add Lead
            </button>
          </div>

          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard title="Total Leads" value="1,284" change="+12.8% this month" icon={Users} />
            <MetricCard title="Companies" value="356" change="+8.2% this month" icon={Building2} />
            <MetricCard title="Opportunities" value="48" change="+14.5% this month" icon={Target} />
            <MetricCard title="Pipeline Value" value="₹24.8L" change="+18.4% this month" icon={IndianRupee} />
          </section>

          <section className="mt-8 grid gap-6 xl:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-2">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="font-semibold text-slate-900">Recent Leads</h2>
                  <p className="mt-1 text-sm text-slate-500">Latest CRM activity</p>
                </div>
                <button className="flex items-center gap-1 text-sm font-medium text-indigo-600">
                  View all <ArrowUpRight size={16} />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b text-xs uppercase text-slate-400">
                      <th className="pb-3 font-medium">Lead</th>
                      <th className="pb-3 font-medium">Company</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((lead) => (
                      <tr key={lead.name} className="border-b last:border-0">
                        <td className="py-4 font-medium text-slate-800">{lead.name}</td>
                        <td className="py-4 text-slate-500">{lead.company}</td>
                        <td className="py-4">
                          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                            {lead.status}
                          </span>
                        </td>
                        <td className="py-4 font-medium text-slate-700">{lead.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-semibold text-slate-900">Sales Overview</h2>
              <p className="mt-1 text-sm text-slate-500">Current performance</p>

              <div className="mt-8">
                <p className="text-sm text-slate-500">Monthly target</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">₹8.4L</p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-[68%] rounded-full bg-indigo-600" />
                </div>
                <div className="mt-2 flex justify-between text-xs text-slate-500">
                  <span>68% achieved</span>
                  <span>₹12.5L target</span>
                </div>
              </div>

              <div className="mt-8 border-t pt-5">
                <p className="text-sm text-slate-500">Conversion rate</p>
                <p className="mt-2 text-2xl font-bold text-emerald-600">24.8%</p>
                <p className="mt-1 text-xs text-slate-400">Demo data — API integration pending</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
    </AuthGuard>
  );
}
"use client";

import { BarChart, Bar, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { useAuth } from "@/hooks/use-auth";
import { useCategories } from "@/hooks/use-categories";
import { useTasks } from "@/hooks/use-tasks";
import { BarChart3, CheckCircle2, Clock, Target } from "lucide-react";

const colors = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

export default function AnalyticsPage() {
  const { firebaseUser } = useAuth();
  const { categories } = useCategories(firebaseUser?.uid);
  const { tasks, stats } = useTasks(firebaseUser?.uid, categories);

  const categoryData = categories.map((category) => ({
    name: category.name,
    tasks: tasks.filter((task) => task.categoryId === category.id).length
  }));

  const priorityData = ["High", "Medium", "Low"].map((priority) => ({
    name: priority,
    value: tasks.filter((task) => task.priority === priority).length
  }));

  return (
    <>
      <PageHeader
        description="Measure completion rates, category workload, and priority distribution."
        eyebrow="Reports"
        title="Analytics"
      />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CheckCircle2} label="Completed" value={stats.completed} />
        <StatCard icon={Clock} label="Pending" value={stats.pending} />
        <StatCard icon={Target} label="Completion rate" value={`${stats.completionRate}%`} />
        <StatCard icon={BarChart3} label="Productivity score" value={`${stats.productivityScore}%`} />
      </section>

      <section className="mt-6 grid gap-5 xl:grid-cols-2">
        <ChartPanel title="Category performance">
          <ResponsiveContainer height={320} width="100%">
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="tasks" fill="#2563eb" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="Priority distribution">
          <ResponsiveContainer height={320} width="100%">
            <PieChart>
              <Pie data={priorityData} dataKey="value" innerRadius={70} outerRadius={110} paddingAngle={4}>
                {priorityData.map((entry, index) => (
                  <Cell fill={colors[index % colors.length]} key={entry.name} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartPanel>
      </section>
    </>
  );
}

function ChartPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-white/70 bg-white/90 p-5 shadow-xl shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
      <h2 className="mb-4 font-black">{title}</h2>
      {children}
    </section>
  );
}

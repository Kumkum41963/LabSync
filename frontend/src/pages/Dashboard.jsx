import React, { useEffect, useState } from "react";
import {
  Ticket, CheckCircle, AlertCircle, MessageSquare,
  Users, Shield, UserCheck, GraduationCap, Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/services/api";
import {
  StatCard, MiniStatusCard, RoleCard,
  RolePieChart, ActivityTimelineWidget,
} from "@/components/dashboard/DashboardAnalytics";

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        const response = await api.dashboard.getStats();
        if (!response.data?.success) {
          throw new Error(response.data?.message || "Failed to fetch dashboard stats");
        }
        if (!cancelled) {
          setDashboard(response.data);
        }
      } catch (fetchError) {
        if (!cancelled) {
          setError(fetchError.response?.data?.message || fetchError.message || "Failed to fetch dashboard stats");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] text-muted-foreground text-sm">
        Loading dashboard metrics...
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="flex items-center justify-center min-h-[400px] text-destructive text-sm">
        {error || "Failed to fetch dashboard stats"}
      </div>
    );
  }

  if (dashboard.role === "admin" || dashboard.role === "lab_assistant") {
    return <StaffDashboard dashboard={dashboard} isAdmin={dashboard.role === "admin"} />;
  }

  if (dashboard.role === "moderator") {
    return <ModeratorDashboard dashboard={dashboard} />;
  }

  return <StudentDashboard dashboard={dashboard} />;
}

function StatusCards({ status }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <MiniStatusCard label="Open" count={status.open} color="border-blue-500/30 text-blue-400 bg-blue-500/5" />
      <MiniStatusCard label="In Progress" count={status.inProgress} color="border-amber-500/30 text-amber-400 bg-amber-500/5" />
      <MiniStatusCard label="Resolved" count={status.resolved} color="border-emerald-500/30 text-emerald-400 bg-emerald-500/5" />
      <MiniStatusCard label="Closed" count={status.closed} color="border-rose-500/30 text-rose-400 bg-rose-500/5" />
    </div>
  );
}

function StaffDashboard({ dashboard, isAdmin }) {
  const { tickets, status, roles, recentActivity } = dashboard;
  const rolePieData = roles && [
    { label: "Students", value: roles.student, hexColor: "#0ea5e9" },
    { label: "Moderators", value: roles.moderator, hexColor: "#a855f7" },
    { label: "Lab Assistants", value: roles.lab_assistant, hexColor: "#10b981" },
    { label: "Admins", value: roles.admin, hexColor: "#f59e0b" },
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Command Center</h1>
          <p className="text-sm text-muted-foreground">System-wide operational metrics and live queue oversight.</p>
        </div>
        <div className="text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-full font-medium border border-primary/20">
          Role: {isAdmin ? "Administrator" : "Lab Assistant"}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Tickets" count={tickets.total} icon={<Ticket className="w-5 h-5 text-primary" />} />
        <StatCard title="Assigned Tickets" count={tickets.assigned} icon={<CheckCircle className="w-5 h-5 text-emerald-500" />} />
        <StatCard title="Unassigned Queue" count={tickets.unassigned} icon={<AlertCircle className="w-5 h-5 text-amber-500" />} />
        <StatCard title="Total Comments" count={tickets.totalComments} icon={<MessageSquare className="w-5 h-5 text-blue-500" />} />
      </div>

      <StatusCards status={status} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {rolePieData && <RolePieChart title="User Role Distribution" data={rolePieData} />}
        <ActivityTimelineWidget activity={recentActivity} />
      </div>

      {roles && (
        <div className="glass-panel border border-border rounded-lg p-5 space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Platform Demographics Breakdown</h3>
          <div className="grid grid-cols-2 gap-4">
            <RoleCard label="Students" count={roles.student} icon={<GraduationCap className="w-4 h-4 text-primary" />} />
            <RoleCard label="Moderators" count={roles.moderator} icon={<Shield className="w-4 h-4 text-purple-400" />} />
            <RoleCard label="Lab Assistants" count={roles.lab_assistant} icon={<UserCheck className="w-4 h-4 text-emerald-400" />} />
            <RoleCard label="Admins" count={roles.admin} icon={<Users className="w-4 h-4 text-amber-400" />} />
          </div>
        </div>
      )}
    </div>
  );
}

function ModeratorDashboard({ dashboard }) {
  const { tickets, status, recentActivity } = dashboard;
  const activeTickets = status.open + status.inProgress;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Moderator Work Queue</h1>
        <p className="text-sm text-muted-foreground">Manage and resolve tickets assigned directly to your workflow.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Assigned to Me" count={tickets.total} icon={<Ticket className="w-5 h-5 text-primary" />} />
        <StatCard title="Pending / Active" count={activeTickets} icon={<Clock className="w-5 h-5 text-amber-500" />} />
        <StatCard title="Comments on My Tickets" count={tickets.totalComments} icon={<MessageSquare className="w-5 h-5 text-blue-500" />} />
      </div>

      <ActivityTimelineWidget activity={recentActivity} />
    </div>
  );
}

function StudentDashboard({ dashboard }) {
  const { tickets, status, recentActivity } = dashboard;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">My Ticket Tracker</h1>
          <p className="text-sm text-muted-foreground">Track submittal progress and review staff responses.</p>
        </div>
        <Button onClick={() => window.location.href = "/tickets/new"} size="sm">
          Raise New Ticket
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Created" count={tickets.total} icon={<Ticket className="w-5 h-5 text-primary" />} />
        <StatCard title="Assigned" count={tickets.assigned} icon={<CheckCircle className="w-5 h-5 text-emerald-500" />} />
        <StatCard title="Unassigned" count={tickets.unassigned} icon={<AlertCircle className="w-5 h-5 text-amber-500" />} />
      </div>

      <StatusCards status={status} />
      <ActivityTimelineWidget activity={recentActivity} />
    </div>
  );
}

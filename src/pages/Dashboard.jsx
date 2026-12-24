import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import ReportIssue from "./ReportIssue";
import {
  ClipboardList,
  Clock3,
  LoaderCircle,
  CheckCircle2,
  Plus,
  ArrowUpRight,
  Wifi,
  Lightbulb,
  Droplets,
  Monitor,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import "../styles/Dashboard.css";

const issues = [
  {
    id: "ISS-001",
    title: "Wi-Fi not working in hostel",
    category: "Internet",
    date: "24 Dec 2026",
    status: "In Progress",
    icon: Wifi,
  },
  {
    id: "ISS-002",
    title: "Classroom projector not working",
    category: "Classroom",
    date: "23 Dec 2026",
    status: "Reported",
    icon: Monitor,
  },
  {
    id: "ISS-003",
    title: "Water leakage near washroom",
    category: "Maintenance",
    date: "22 Dec 2026",
    status: "Resolved",
    icon: Droplets,
  },
  {
    id: "ISS-004",
    title: "Lights not working in corridor",
    category: "Electrical",
    date: "21 Dec 2026",
    status: "Assigned",
    icon: Lightbulb,
  },
];

const statistics = [
  {
    title: "Total Issues",
    value: "24",
    subtitle: "All reported issues",
    icon: ClipboardList,
    color: "blue",
  },
  {
    title: "Reported",
    value: "05",
    subtitle: "Awaiting assignment",
    icon: Clock3,
    color: "orange",
  },
  {
    title: "In Progress",
    value: "08",
    subtitle: "Currently being resolved",
    icon: LoaderCircle,
    color: "purple",
  },
  {
    title: "Resolved",
    value: "11",
    subtitle: "Successfully completed",
    icon: CheckCircle2,
    color: "green",
  },
];

function Dashboard({ session }) {
      const [profile, setProfile] = useState(null);
      const [showReportForm, setShowReportForm] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, email, role")
        .eq("id", session.user.id)
        .single();

      if (error) {
        console.error("Error fetching profile:", error.message);
        return;
      }

      setProfile(data);
    }

    fetchProfile();
  }, [session.user.id]);
  return (
    <div className="app-layout">
      <Sidebar
        profile={profile}
        onReportClick={() => setShowReportForm(true)}
      />

      <main className="dashboard-main">
        {showReportForm && (
  <ReportIssue
    onCancel={() => setShowReportForm(false)}
    onSuccess={() => {
      setShowReportForm(false);
    }}
  />
)}
        <header className="topbar">
          <div>
            <p className="breadcrumb">Pages / Dashboard</p>
            <h2>Dashboard</h2>
          </div>

          <div className="topbar-right">
            <span className="date-label">December 24, 2026</span>
            <div className="topbar-avatar">T</div>
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <h1>Welcome back, {profile?.full_name || "Student"}! 👋</h1>            <p>
              Here's what's happening with your campus reports today.
            </p>
          </div>

          <button
            className="report-button"
            onClick={() => setShowReportForm(true)}
          >
            <Plus size={18} />
             Report an Issue
          </button>
        </section>

        <section className="stats-grid">
          {statistics.map((stat) => {
            const Icon = stat.icon;

            return (
              <div className="stat-card" key={stat.title}>
                <div className="stat-top">
                  <div className={`stat-icon ${stat.color}`}>
                    <Icon size={21} />
                  </div>

                  <ArrowUpRight size={17} className="stat-arrow" />
                </div>

                <h3>{stat.value}</h3>
                <p className="stat-title">{stat.title}</p>
                <p className="stat-subtitle">{stat.subtitle}</p>
              </div>
            );
          })}
        </section>

        <section className="issues-section">
          <div className="section-header">
            <div>
              <h2>Recent Issues</h2>
              <p>Track the latest campus issues you've reported.</p>
            </div>

            <button className="view-all-button">
              View all <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ISSUE</th>
                  <th>CATEGORY</th>
                  <th>DATE</th>
                  <th>STATUS</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {issues.map((issue) => {
                  const Icon = issue.icon;

                  return (
                    <tr key={issue.id}>
                      <td>
                        <div className="issue-name">
                          <div className="issue-icon">
                            <Icon size={18} />
                          </div>

                          <div>
                            <strong>{issue.title}</strong>
                            <span>{issue.id}</span>
                          </div>
                        </div>
                      </td>

                      <td>{issue.category}</td>
                      <td>{issue.date}</td>

                      <td>
                        <span
                          className={`status-badge ${issue.status
                            .toLowerCase()
                            .replace(" ", "-")}`}
                        >
                          {issue.status}
                        </span>
                      </td>

                      <td>
                        <button className="more-button">•••</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;

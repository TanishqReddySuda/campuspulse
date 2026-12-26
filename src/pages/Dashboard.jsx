import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabase";
import ReportIssue from "./ReportIssue";
import StudentIssueDetails from "./StudentIssueDetails";
import CampusIssues from "./CampusIssues";
import MyReports from "./MyReports";
import Settings from "./Settings";
import HelpSupport from "./HelpSupport";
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

function Dashboard({ session }) {
      const [realIssues, setRealIssues] = useState([]);
      const [issuesLoading, setIssuesLoading] = useState(true);
      const [profile, setProfile] = useState(null);
      const [issuesRefresh, setIssuesRefresh] = useState(0);
      const navigate = useNavigate();
      const location = useLocation();
useEffect(() => {
  async function fetchProfile() {
    const { data, error } = await supabase
      .from("profiles")
      .select("full_name, email, role")
      .eq("id", session.user.id)
      .single();

    if (error) {
      console.error("Error fetching profile:", error.message);
      setProfile({ error: true });
      return;
    }

    setProfile(data);
  }

  fetchProfile();
}, [session.user.id]);
    useEffect(() => {
    async function fetchIssues() {
      setIssuesLoading(true);

      const { data, error } = await supabase
        .from("issues")
        .select("id, title, category, status, assigned_department, created_at")        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching issues:", error.message);
      } else {
        setRealIssues(data);
      }

      setIssuesLoading(false);
    }

    fetchIssues();
 }, [session.user.id, issuesRefresh]);
    const statistics = [
    {
      title: "Total Issues",
      value: realIssues.length,
      subtitle: "All reported issues",
      icon: ClipboardList,
      color: "blue",
    },
    {
      title: "Reported",
      value: realIssues.filter((issue) => issue.status === "Reported").length,
      subtitle: "Awaiting assignment",
      icon: Clock3,
      color: "orange",
    },
    {
      title: "In Progress",
      value: realIssues.filter((issue) => issue.status === "In Progress").length,
      subtitle: "Currently being resolved",
      icon: LoaderCircle,
      color: "purple",
    },
    {
      title: "Resolved",
      value: realIssues.filter((issue) => issue.status === "Resolved").length,
      subtitle: "Successfully completed",
      icon: CheckCircle2,
      color: "green",
    },
  ];

const issueMatch = location.pathname.match(
  /^\/student\/issues\/([^/]+)$/
);

if (issueMatch) {
  return (
    <StudentIssueDetails
      issueId={issueMatch[1]}
      session={session}
      onBack={() => navigate("/student")}
    />
  );
}

if (location.pathname === "/student/campus-issues") {
  return (
    <CampusIssues
      session={session}
      onBack={() => navigate("/student")}
    />
  );
}

if (location.pathname === "/student/report") {
  return (
    <div className="app-layout">
      <Sidebar profile={profile} />
      <main className="dashboard-main">
        <ReportIssue
          onCancel={() => {
            const previousPage = location.state?.from;
            navigate(
              previousPage && previousPage !== "/student/report"
                ? previousPage
                : "/student"
            );
          }}
          onSuccess={() => {
            setIssuesRefresh((prev) => prev + 1);
            navigate("/student/reports");
          }}
        />
      </main>
    </div>
  );
}

if (location.pathname === "/student/reports") {
  return <MyReports session={session} />;
}

if (location.pathname === "/student/settings") {
  return <Settings session={session} />;
}

if (location.pathname === "/student/help") {
  return <HelpSupport session={session} />;
}

  return (
    <div className="app-layout">
      <Sidebar profile={profile} />
      <main className="dashboard-main">
       
        <header className="topbar">
          <div>
            
            <h2>Dashboard</h2>
          </div>

          <div className="topbar-right">
            <span className="date-label">December 24, 2026</span>
            <div className="topbar-avatar">T</div>
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <h1>
              {profile?.error
                 ? "Unable to load your profile"
                 : `Welcome back, ${profile?.full_name || "Student"}! 👋`}
            </h1>     
                <p>
              Here's what's happening with your campus reports today.
            </p>
          </div>

          <button
            className="report-button"
            onClick={() => navigate("/student/report")}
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

            <button
              className="view-all-button"
              onClick={() => navigate("/student/reports")}
            >
              View all <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                 <th>ISSUE</th>
                 <th>CATEGORY</th>
                 <th>DEPARTMENT</th>
                 <th>DATE</th>
                 <th>STATUS</th>
                 <th></th>
                </tr>
              </thead>

              <tbody>
                {issuesLoading ? (
  <tr>
    <td colSpan="6">Loading issues...</td>
  </tr>
) : realIssues.length === 0 ? (
  <tr>
    <td colSpan="6">No issues reported yet.</td>
  </tr>
) : realIssues.map((issue) => {
  const categoryIcons = {
    Internet: Wifi,
    Electrical: Lightbulb,
    Plumbing: Droplets,
    Classroom: Monitor,
  };

  const Icon = categoryIcons[issue.category] || ClipboardList;
  const formattedDate = new Date(issue.created_at).toLocaleDateString(
    "en-IN",
    { day: "2-digit", month: "short", year: "numeric" }
  );

                  return (
                    <tr key={issue.id}>
                      <td>
                        <div className="issue-name">
                          <div className="issue-icon">
                            <Icon size={18} />
                          </div>

                          <div>
                            <button
                              className="student-issue-title-button"
                              onClick={() => navigate(`/student/issues/${issue.id}`)}
                            >
                              {issue.title}
                            </button>
                          </div>
                        </div>
                      </td>

                      <td>{issue.category}</td>

                      <td>
                        {issue.assigned_department || "Not assigned"}
                      </td>

                      <td>{formattedDate}</td>

                      <td>
                        <span
                          className={`status-badge ${issue.status
                            .toLowerCase()
                            .replace(" ", "-")}`}
                        >
                          {issue.status}
                        </span>
                      </td>

                      <td></td>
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

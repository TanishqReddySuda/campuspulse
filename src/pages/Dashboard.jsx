import { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabase";
import ReportIssue from "./ReportIssue";
import StudentIssueDetails from "./StudentIssueDetails";
import CampusIssues from "./CampusIssues";
import MyReports from "./MyReports";
import Settings from "./Settings";
import HelpSupport from "./HelpSupport";
import StudentProfile from "../components/StudentProfile";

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
  Bell,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import "../styles/Dashboard.css";

function Dashboard({ session }) {
      const [realIssues, setRealIssues] = useState([]);
      const [issuesLoading, setIssuesLoading] = useState(true);
      const [profile, setProfile] = useState(null);
      const [issuesRefresh, setIssuesRefresh] = useState(0);
      const [notifications, setNotifications] = useState([]);
      const [unreadCount, setUnreadCount] = useState(0);
      const [notificationsOpen, setNotificationsOpen] = useState(false);
      const notificationBellRef = useRef(null);
      const notificationDropdownRef = useRef(null);
      const navigate = useNavigate();
      const location = useLocation();

useEffect(() => {
  if (!notificationsOpen) return;

  function handleClickOutside(event) {
    if (
      notificationBellRef.current?.contains(event.target) ||
      notificationDropdownRef.current?.contains(event.target)
    ) {
      return;
    }

    setNotificationsOpen(false);
  }

  document.addEventListener("mousedown", handleClickOutside);

  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, [notificationsOpen]);

useEffect(() => {
  setNotificationsOpen(false);
}, [location.pathname]);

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

useEffect(() => {
  let cancelled = false;

  async function fetchNotifications() {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false })
      .limit(10);

    if (cancelled) return;

    if (error) {
      console.error("Error fetching notifications:", error.message);
      return;
    }

    setNotifications((prev) => {
      const existingIds = new Set(prev.map((item) => item.id));

      const merged = [
        ...prev,
        ...(data || []).filter((item) => !existingIds.has(item.id)),
      ];

      return merged
        .sort(
          (a, b) =>
            new Date(b.created_at) - new Date(a.created_at)
        )
        .slice(0, 10);
    });
  }

  fetchNotifications();

  return () => {
    cancelled = true;
  };
}, [session.user.id]);

useEffect(() => {
  async function fetchUnreadCount() {
    const { count, error } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", session.user.id)
      .eq("is_read", false);

    if (error) {
      console.error("Error fetching unread count:", error.message);
      return;
    }

    setUnreadCount(count || 0);
  }

  fetchUnreadCount();
}, [session.user.id]);

useEffect(() => {
  const channel = supabase
    .channel("student-notifications")
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "notifications",
        filter: `user_id=eq.${session.user.id}`,
      },
      (payload) => {
  setNotifications((prev) =>
    [payload.new, ...prev].slice(0, 10)
  );

  if (!payload.new.is_read) {
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", session.user.id)
      .eq("is_read", false)
      .then(({ count, error }) => {
        if (error) {
          console.error("Error refreshing unread count:", error.message);
          return;
        }

        setUnreadCount(count || 0);
      });
  }
}
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}, [session.user.id]);



async function markAsRead(notificationId) {
  const { error } = await supabase.rpc("mark_notification_read", {
    p_notification_id: notificationId,
  });

  if (error) {
    console.error("Error marking notification as read:", error.message);
    return;
  }

  setNotifications((prev) =>
    prev.map((notification) =>
      notification.id === notificationId
        ? { ...notification, is_read: true }
        : notification
    )
  );
  setUnreadCount((prev) => Math.max(0, prev - 1));
}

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

if (location.pathname === "/student/profile") {
  return <StudentProfile session={session} />;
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
  <span className="date-label">
  {new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })}
</span>

  <button
    ref={notificationBellRef}
    className="notification-bell"
    onClick={() => setNotificationsOpen((prev) => !prev)}
  >
    <Bell size={20} />
    {unreadCount > 0 && (
      <span className="notification-count">
        {unreadCount}
      </span>
    )}
  </button>

  <button
  className="topbar-avatar"
  onClick={() => navigate("/student/profile")}
  title="My Profile"
>
  {(profile?.full_name || "S").charAt(0).toUpperCase()}
</button>
</div>
        </header>
        {notificationsOpen && (
  <div
  ref={notificationDropdownRef}
  className="notification-dropdown"
>
    <div className="notification-dropdown-header">
      <h3>Notifications</h3>
      <span>{unreadCount} unread</span>
    </div>

    {notifications.length === 0 ? (
      <p className="no-notifications">No notifications yet.</p>
    ) : (
      notifications.map((notification) => (
        <div
          key={notification.id}
          className={`notification-item ${
            notification.is_read ? "" : "unread"
          }`}
          onClick={() => {
  if (!notification.is_read) {
    markAsRead(notification.id);
  }

  setNotificationsOpen(false);
  navigate(`/student/issues/${notification.issue_id}`);
}}
        >
          <div>
            <h4>{notification.title}</h4>
            <p>{notification.message}</p>
            <small>
              {new Date(notification.created_at).toLocaleString("en-IN")}
            </small>
          </div>
        </div>
      ))
    )}
  </div>
)}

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

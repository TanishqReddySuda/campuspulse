import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import Sidebar from "../components/Sidebar";
import "../styles/Dashboard.css";

function MyReports({ session }) {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function fetchMyReports() {
      setLoading(true);
      setError("");

      const userId = session.user.id;

      const [profileResult, issuesResult] = await Promise.all([
        supabase
          .from("profiles")
          .select("full_name, email, role")
          .eq("id", userId)
          .single(),

        supabase
          .from("issues")
          .select(
            "id, title, category, status, assigned_department, created_at"
          )
          .eq("user_id", userId)
          .order("created_at", { ascending: false }),
      ]);

      if (cancelled) return;

      if (profileResult.error) {
        console.error(profileResult.error);
      } else {
        setProfile(profileResult.data);
      }

      if (issuesResult.error) {
        setError("Unable to load your reports. Please try again.");
        console.error(issuesResult.error);
      } else {
        setIssues(issuesResult.data || []);
      }

      setLoading(false);
    }

    fetchMyReports();

    return () => {
      cancelled = true;
    };
  }, [session.user.id]);

  function formatDate(date) {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="app-layout">
      <Sidebar profile={profile} />

      <main className="dashboard-main">
        <div className="reports-container">
          <div className="reports-header">
            <div>
              <h1>My Reports</h1>
              <p>View and track all the issues you have reported.</p>
            </div>

            <button onClick={() => navigate("/student/report")}>
              + Report an Issue
            </button>
          </div>

          {loading ? (
            <p>Loading your reports...</p>
          ) : error ? (
            <p>{error}</p>
          ) : issues.length === 0 ? (
            <div className="reports-empty">
              <h3>No reports yet</h3>
              <p>Issues you report will appear here.</p>
            </div>
          ) : (
            <div className="reports-list">
              {issues.map((issue) => (
                <div
                  className="report-card"
                  key={issue.id}
                  onClick={() => navigate(`/student/issues/${issue.id}`)}
                >
                  <div>
                    <h3>{issue.title}</h3>
                    <p>{issue.category}</p>
                    <span>
                      Department: {issue.assigned_department || "Not assigned"}
                    </span>
                  </div>

                  <div className="report-card-details">
                    <span className={`status-${issue.status
                      ?.toLowerCase()
                      .replaceAll(" ", "-")}`}>
                      {issue.status}
                    </span>
                    <p>{formatDate(issue.created_at)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default MyReports;
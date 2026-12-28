import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import Sidebar from "../components/Sidebar";
import "../styles/Dashboard.css";

function CampusIssues({ session, onBack }) {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    let cancelled = false;
  async function fetchProfile() {
    const { data, error } = await supabase
      .from("profiles")
      .select("full_name, email, role")
      .eq("id", session.user.id)
      .single();
    if (cancelled) return;
    if (error) {
      console.error("Error fetching profile:", error.message);
      return;
    }

    setProfile(data);
  }

  fetchProfile();
  return () => {
  cancelled = true;
};
}, [session.user.id]);

  async function handleUpvote(issue) {
  if (issue.has_upvoted) {
    const { error } = await supabase
      .from("issue_upvotes")
      .delete()
      .eq("issue_id", issue.id)
      .eq("user_id", session.user.id);

    if (error) {
      console.error("Remove upvote failed:", error.message);
      return;
    }
  } else {
    const { error } = await supabase
      .from("issue_upvotes")
      .insert({
        issue_id: issue.id,
        user_id: session.user.id,
      });

    if (error) {
      console.error("Upvote failed:", error.message);
      return;
    }
  }

  const { data, error } = await supabase.rpc(
    "get_campus_issue_feed"
  );

  if (error) {
    console.error("Feed refresh failed:", error.message);
  } else {
    setIssues(data || []);
  }
}

  useEffect(() => {
    let cancelled = false;
    async function fetchCampusIssues() {
      setLoading(true);
      setErrorMessage("");

      const { data, error } = await supabase.rpc(
        "get_campus_issue_feed"
      );
      if (cancelled) return;
      if (error) {
        console.error("Campus feed error:", error.message);
        setErrorMessage("Unable to load campus issues.");
      } else {
        setIssues(data || []);
      }

      setLoading(false);
    }

       fetchCampusIssues();

    return () => {
      cancelled = true;
    };
  }, [session.user.id]);

return (
  <div className="app-layout">
    <Sidebar profile={profile} />

    <main className="dashboard-main">
      <button className="campus-back-button" onClick={onBack}>
  <span>←</span> Back to Dashboard
</button>

      <h1>Campus Issues</h1>
      <p>Browse and support issues reported across campus.</p>

      {loading ? (
        <p>Loading campus issues...</p>
      ) : errorMessage ? (
        <p>{errorMessage}</p>
      ) : issues.length === 0 ? (
        <p>No campus issues found.</p>
      ) : (
        <div className="campus-issues-grid">
          {issues.map((issue) => (
            <article className="campus-issue-card" key={issue.id}>
              <div className="campus-issue-header">
                <div>
                  <span className="campus-issue-category">
                    {issue.category}
                  </span>
                  <h3>{issue.title}</h3>
                </div>

                <span className={`campus-status status-${issue.status?.toLowerCase().replace(/\s+/g, "-")}`}>
                  {issue.status}
                </span>
              </div>

              <p className="campus-issue-description">
                {issue.description}
              </p>

              <div className="campus-issue-details">
                <span>
                  <strong>Department</strong>
                  {issue.assigned_department || "Not assigned"}
                </span>

                <span>
                  <strong>Reported</strong>
                  {new Date(issue.created_at).toLocaleDateString("en-IN")}
                </span>
              </div>

              <div className="campus-issue-footer">
                <div className="campus-issue-stats">
                  <span>{issue.upvote_count} upvotes</span>
                  <span className={`campus-priority priority-${issue.priority?.toLowerCase()}`}>
                    {issue.priority} Priority
                  </span>
                </div>

                <button
                  className={`campus-upvote-button ${issue.has_upvoted ? "upvoted" : ""}`}
                  onClick={() => handleUpvote(issue)}
                >
                  {issue.has_upvoted ? "✓ Supported" : "▲ Upvote"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  </div>
);

}

export default CampusIssues;
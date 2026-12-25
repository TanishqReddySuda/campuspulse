import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function CampusIssues({ session, onBack }) {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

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
    async function fetchCampusIssues() {
      setLoading(true);
      setErrorMessage("");

      const { data, error } = await supabase.rpc(
        "get_campus_issue_feed"
      );

      if (error) {
        console.error("Campus feed error:", error.message);
        setErrorMessage("Unable to load campus issues.");
      } else {
        setIssues(data || []);
      }

      setLoading(false);
    }

    fetchCampusIssues();
  }, [session.user.id]);

  return (
    <div>
      <button onClick={onBack}>← Back to Dashboard</button>

      <h1>Campus Issues</h1>
      <p>Browse and support issues reported across campus.</p>

      {loading ? (
        <p>Loading campus issues...</p>
      ) : errorMessage ? (
        <p>{errorMessage}</p>
      ) : issues.length === 0 ? (
        <p>No campus issues found.</p>
      ) : (
        issues.map((issue) => (
          <div key={issue.id}>
            <h3>{issue.title}</h3>
            <p>{issue.description}</p>
            <p>Category: {issue.category}</p>
            <p>Department: {issue.assigned_department || "Not assigned"}</p>
            <p>Status: {issue.status}</p>
            <p>
              Reported:{" "}
              {new Date(issue.created_at).toLocaleDateString("en-IN")}
            </p>
            <p>Upvotes: {issue.upvote_count}</p>
            <p>Priority: {issue.priority}</p>
            <button onClick={() => handleUpvote(issue)}>
               {issue.has_upvoted ? "Remove Upvote" : "▲ Upvote"}
            </button>
            <p>{issue.has_upvoted ? "You supported this issue" : "Not supported yet"}</p>
            <hr />
          </div>
        ))
      )}
    </div>
  );
}

export default CampusIssues;
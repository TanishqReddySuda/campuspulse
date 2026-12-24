
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import "../styles/IssueDetails.css";
import IssueActivity from "../components/IssueActivity";

function StudentIssueDetails({ issueId, session, onBack }) {
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchIssue() {
      const { data, error } = await supabase
        .from("issues")
        .select(`
          id,
          title,
          description,
          category,
          status,
          assigned_department,
          created_at
        `)
        .eq("id", issueId)
        .eq("user_id", session.user.id)
        .single();

      if (error) {
        console.error("Error fetching issue:", error.message);
      } else {
        setIssue(data);
      }

      setLoading(false);
    }

    fetchIssue();
  }, [issueId, session.user.id]);

  if (loading) return <p>Loading issue...</p>;
  if (!issue) return <p>Issue not found.</p>;

  return (
    <div className="issue-details">
      <button onClick={onBack}>← Back to Dashboard</button>

      <h1>{issue.title}</h1>

      <p><strong>Category:</strong> {issue.category}</p>
      <p><strong>Status:</strong> {issue.status}</p>
      <p>
        <strong>Assigned Department:</strong>{" "}
        {issue.assigned_department || "Not assigned yet"}
      </p>
      <p>
        <strong>Date Reported:</strong>{" "}
        {new Date(issue.created_at).toLocaleDateString("en-IN")}
      </p>

      <h3>Description</h3>
      <p>{issue.description}</p>
      <IssueActivity issueId={issue.id} />
    </div>
  );
}

export default StudentIssueDetails;

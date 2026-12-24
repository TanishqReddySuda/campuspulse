import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import IssueActivity from "../components/IssueActivity";

function IssueDetails({ issueId, onBack }) {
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
          created_at,
          profiles (
            full_name,
            email
          )
        `)
        .eq("id", issueId)
        .single();

      if (error) {
        console.error("Error fetching issue:", error.message);
      } else {
        setIssue(data);
      }

      setLoading(false);
    }

    fetchIssue();
  }, [issueId]);

  if (loading) return <p>Loading issue...</p>;
  if (!issue) return <p>Issue not found.</p>;

 return (
  <div className="issue-details">
    <button onClick={onBack}>← Back</button>

    <h1>{issue.title}</h1>

    <p><strong>Category:</strong> {issue.category}</p>
    <p><strong>Status:</strong> {issue.status}</p>
    <p>
      <strong>Assigned Department:</strong>{" "}
      {issue.assigned_department || "Not assigned yet"}
   </p>
    <p><strong>Reported by:</strong> {issue.profiles?.full_name || "Unknown Student"}</p>
    <p><strong>Email:</strong> {issue.profiles?.email || "No email available"}</p>
    <p>
      <strong>Date:</strong>{" "}
      {new Date(issue.created_at).toLocaleDateString("en-IN")}
    </p>

    <h3>Description</h3>
    <p>{issue.description}</p>
    <IssueActivity issueId={issue.id} />
  </div>
);
}

export default IssueDetails;
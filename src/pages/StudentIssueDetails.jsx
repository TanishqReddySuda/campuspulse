
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import "../styles/IssueDetails.css";
import IssueActivity from "../components/IssueActivity";

function StudentIssueDetails({ issueId, session, onBack }) {
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    setLoading(true);
    setIssue(null);
    setImageUrl("");
    let cancelled = false;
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
          image_path
       `)
        .eq("id", issueId)
        .eq("user_id", session.user.id)
        .single();
      if (cancelled) return;
      if (error) {
        console.error("Error fetching issue:", error.message);
} else {
  setIssue(data);

  if (data.image_path) {
    const { data: imageData, error: imageError } = await supabase.storage
      .from("issue-images")
      .createSignedUrl(data.image_path, 60 * 60);
    if (cancelled) return;
    if (imageError) {
      console.error("Error loading issue image:", imageError.message);
    } else {
      setImageUrl(imageData.signedUrl);
    }
  }
}

      setLoading(false);
    }

    fetchIssue();

    return () => {
      cancelled = true;
    };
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
      {imageUrl && (
  <div className="issue-image">
    <h3>Attached Image</h3>
    <img src={imageUrl} alt="Issue attachment" />
  </div>
)}
      <IssueActivity issueId={issue.id} />
    </div>
  );
}

export default StudentIssueDetails;

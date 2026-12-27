import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import IssueActivity from "../components/IssueActivity";

function getRecommendedPriority(category, upvoteCount) {
  let score = 0;

  if (upvoteCount >= 10) {
    score += 3;
  } else if (upvoteCount >= 6) {
    score += 2;
  } else if (upvoteCount >= 3) {
    score += 1;
  }

  const categoryScores = {
    Electrical: 2,
    Plumbing: 2,
    Hostel: 1,
    Classroom: 1,
    Cleanliness: 1,
    Internet: 1,
    Other: 0,
  };

  score += categoryScores[category] ?? 0;

  if (score >= 5) return "Critical";
  if (score >= 4) return "High";
  if (score >= 2) return "Medium";

  return "Low";
}

function IssueDetails({ issueId, onBack }) {
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imageUrl, setImageUrl] = useState("");
  const [savingPriority, setSavingPriority] = useState(false);
  const [selectedPriority, setSelectedPriority] = useState("");
  const [decisionMessage, setDecisionMessage] = useState("");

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
          image_path,
          profiles (
            full_name,
            email
          ),
          admin_priority,
          priority_decision,
          priority_decided_at,
          priority_decided_by,
          issue_upvotes (
          id
        )
        `)
        .eq("id", issueId)
        .single();

      if (error) {
        console.error("Error fetching issue:", error.message);
      } else {
  setIssue(data);

  setSelectedPriority(
  data.admin_priority ||
    getRecommendedPriority(
      data.category,
      data.issue_upvotes?.length || 0
    )
);

  if (data.image_path) {
    const { data: imageData, error: imageError } = await supabase.storage
      .from("issue-images")
      .createSignedUrl(data.image_path, 60 * 60);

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
  }, [issueId]);

  async function handlePriorityDecision(decision) {
  setSavingPriority(true);
  setDecisionMessage("");
    if (decision === "Overridden" && !selectedPriority) {
    setDecisionMessage("Please select a priority.");
    setSavingPriority(false);
    return;
  }

  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError || !authData.user) {
    setDecisionMessage("Unable to identify admin.");
    setSavingPriority(false);
    return;
  }

  const recommendedPriority = getRecommendedPriority(
    issue.category,
    issue.issue_upvotes?.length || 0
  );

  const finalPriority =
    decision === "Accepted"
      ? recommendedPriority
      : selectedPriority;

  const decidedAt = new Date().toISOString();

  const { error } = await supabase
    .from("issues")
    .update({
      admin_priority: finalPriority,
      priority_decision: decision,
      priority_decided_at: decidedAt,
      priority_decided_by: authData.user.id,
    })
    .eq("id", issue.id);

  if (error) {
    console.error("Error saving priority:", error.message);
    setDecisionMessage("Failed to save priority decision.");
  } else {
    setIssue((previous) => ({
      ...previous,
      admin_priority: finalPriority,
      priority_decision: decision,
      priority_decided_at: decidedAt,
      priority_decided_by: authData.user.id,
    }));

    setSelectedPriority(finalPriority);
    setDecisionMessage(`Priority ${decision.toLowerCase()} successfully.`);
  }

  setSavingPriority(false);
}

  if (loading) return <p>Loading issue...</p>;
  if (!issue) return <p>Issue not found.</p>;

 return (
  <div className="issue-details">
    <button onClick={onBack}>← Back</button>

    <h1>{issue.title}</h1>

    <p><strong>Category:</strong> {issue.category}</p>
    <p><strong>Status:</strong> {issue.status}</p>
    <div className="priority-decision-panel">
  <h3>Priority Assessment</h3>

  <p>
    <strong>Recommended Priority:</strong>{" "}
    {getRecommendedPriority(
      issue.category,
      issue.issue_upvotes?.length || 0
    )}
  </p>

  <p>
    <strong>Student Upvotes:</strong>{" "}
    {issue.issue_upvotes?.length || 0}
  </p>

  <p>
    <strong>Final Admin Priority:</strong>{" "}
    {issue.admin_priority || "Not decided"}
  </p>

  {issue.priority_decision && (
    <p>
      <strong>Decision:</strong> {issue.priority_decision}
    </p>
  )}

  <label htmlFor="admin-priority">Override Priority</label>

  <select
    id="admin-priority"
    value={selectedPriority}
    onChange={(e) => setSelectedPriority(e.target.value)}
  >
    <option value="Low">Low</option>
    <option value="Medium">Medium</option>
    <option value="High">High</option>
    <option value="Critical">Critical</option>
  </select>

  <div className="priority-decision-actions">
    <button
      onClick={() => handlePriorityDecision("Accepted")}
      disabled={savingPriority}
    >
      Accept Recommendation
    </button>

    <button
      onClick={() => handlePriorityDecision("Overridden")}
      disabled={savingPriority}
    >
      Save Override
    </button>
  </div>

  {decisionMessage && <p>{decisionMessage}</p>}
</div>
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

export default IssueDetails;

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import "../styles/ReportIssue.css";

function ReportIssue({ onCancel, onSuccess }) {
  const [title, setTitle] = useState(() => {
  const draft = JSON.parse(
    sessionStorage.getItem("campuspulse-report-draft") || "{}"
  );
  return draft.title || "";
});

const [description, setDescription] = useState(() => {
  const draft = JSON.parse(
    sessionStorage.getItem("campuspulse-report-draft") || "{}"
  );
  return draft.description || "";
});

const [category, setCategory] = useState(() => {
  const draft = JSON.parse(
    sessionStorage.getItem("campuspulse-report-draft") || "{}"
  );
  return draft.category || "Electrical";
});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
  sessionStorage.setItem(
    "campuspulse-report-draft",
    JSON.stringify({ title, description, category })
  );
}, [title, description, category]);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("Please log in again.");

      const { error } = await supabase
        .from("issues")
        .insert({
          user_id: user.id,
          title: title.trim(),
          description: description.trim(),
          category,
        });

      if (error) throw error;

      sessionStorage.removeItem("campuspulse-report-draft");

      onSuccess();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="report-modal-overlay">
         <div className="report-form">
      <h2>Report a Campus Issue</h2>
      <p>Provide details about the issue you encountered.</p>

      <form onSubmit={handleSubmit}>
        <label>Issue Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Briefly describe the issue"
          maxLength={100}
          required
        />

        <label>Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>Electrical</option>
          <option>Internet</option>
          <option>Plumbing</option>
          <option>Classroom</option>
          <option>Hostel</option>
          <option>Cleanliness</option>
          <option>Other</option>
        </select>

        <label>Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Explain the issue and its location..."
          rows={5}
          maxLength={2000}
          required
        />

        {message && <p role="alert">{message}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Report"}
        </button>

        <button
          type="button"
          onClick={() => {
             sessionStorage.removeItem("campuspulse-report-draft");
             onCancel();
           }}
        >
          Cancel
        </button>
      </form>
      </div>
</div>
  );
}

export default ReportIssue;


import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import "../styles/ReportIssue.css";

function getTextSimilarity(textA, textB) {
  const normalize = (text) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 2);

  const wordsA = new Set(normalize(textA));
  const wordsB = new Set(normalize(textB));

  if (wordsA.size === 0 || wordsB.size === 0) return 0;

  const commonWords = [...wordsA].filter((word) =>
    wordsB.has(word)
  );

  return (2 * commonWords.length) / (wordsA.size + wordsB.size);
}

function getSavedDraft() {
  try {
    return JSON.parse(
      sessionStorage.getItem("campuspulse-report-draft") || "{}"
    );
  } catch {
    return {};
  }
}

function ReportIssue({ onCancel, onSuccess }) {
 const [title, setTitle] = useState(() => getSavedDraft().title || "");

const [description, setDescription] = useState(
  () => getSavedDraft().description || ""
);

const [category, setCategory] = useState(
  () => getSavedDraft().category || "Electrical"
);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [possibleDuplicates, setPossibleDuplicates] = useState([]);
  const [duplicateCheckComplete, setDuplicateCheckComplete] = useState(false);

  useEffect(() => {
  sessionStorage.setItem(
    "campuspulse-report-draft",
    JSON.stringify({ title, description, category })
  );
}, [title, description, category]);

useEffect(() => {
  return () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
  };
}, [imagePreview]);

function handleImageChange(e) {
  const file = e.target.files[0];

  if (!file) return;

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

 if (!allowedTypes.includes(file.type)) {
  setImage(null);
  setImagePreview("");
  setMessage("Please select a JPG, PNG, or WebP image.");
  e.target.value = "";
  return;
}
if (file.size > 5 * 1024 * 1024) {
  setImage(null);
  setImagePreview("");
  setMessage("Image size must be less than 5 MB.");
  e.target.value = "";
  return;
}

  setMessage("");
  setImage(file);
  setImagePreview(URL.createObjectURL(file));
}

 async function handleSubmit(e) {
  e.preventDefault();

  const trimmedTitle = title.trim();
  const trimmedDescription = description.trim();

  if (!trimmedTitle || !trimmedDescription) {
    setMessage("Title and description cannot contain only spaces.");
    return;
  }

  setLoading(true);
  setMessage("");
  let createdIssueId = null;
  try {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error("Please log in again.");
    if (!duplicateCheckComplete) {
  const { data: existingIssues, error: feedError } =
    await supabase.rpc("get_campus_issue_feed");

  if (feedError) throw feedError;

  const matches = (existingIssues || [])
    .filter((issue) => {
      const status = issue.status?.toLowerCase();

      if (status === "resolved" || status === "closed") {
        return false;
      }

      if (issue.category !== category) return false;

      const similarity = getTextSimilarity(
        `${trimmedTitle} ${trimmedDescription}`,
        `${issue.title} ${issue.description}`
      );

      return similarity >= 0.3;
    })
    .map((issue) => ({
      ...issue,
      similarity: getTextSimilarity(
        `${trimmedTitle} ${trimmedDescription}`,
        `${issue.title} ${issue.description}`
      ),
    }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 3);

  if (matches.length > 0) {
    setPossibleDuplicates(matches);
    setDuplicateCheckComplete(true);
    return;
  }

  setDuplicateCheckComplete(true);
}

const { data: issue, error } = await supabase
  .from("issues")
  .insert({
    user_id: user.id,
    title: trimmedTitle,
    description: trimmedDescription,
    category,
  })
  .select("id")
  .single();

if (error) throw error;
createdIssueId = issue.id;

if (image) {
  const fileExtension = image.name.split(".").pop().toLowerCase();

  const imagePath = `${user.id}/${issue.id}/${crypto.randomUUID()}.${fileExtension}`;

  const { error: uploadError } = await supabase.storage
    .from("issue-images")
    .upload(imagePath, image, {
      contentType: image.type,
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { error: pathError } = await supabase.rpc(
    "set_issue_image_path",
    {
      p_issue_id: issue.id,
      p_image_path: imagePath,
    }
  );

  if (pathError) {
    await supabase.storage.from("issue-images").remove([imagePath]);
    throw pathError;
  }
}

    sessionStorage.removeItem("campuspulse-report-draft");
    onSuccess();
 } catch (error) {
  if (createdIssueId) {
    setMessage(
      "Your report was created, but an additional step failed. " +
      "Please check My Reports before submitting again. " +
      `Details: ${error.message}`
    );
  } else {
    setMessage(error.message);
  }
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
          disabled={loading}
          onChange={(e) => {
  setTitle(e.target.value);
  setPossibleDuplicates([]);
  setDuplicateCheckComplete(false);
}}
          placeholder="Briefly describe the issue"
          maxLength={100}
          required
        />

        <label>Category</label>
        <select
          value={category}
          disabled={loading}
          onChange={(e) => {
  setCategory(e.target.value);
  setPossibleDuplicates([]);
  setDuplicateCheckComplete(false);
}}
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
          disabled={loading}
          onChange={(e) => {
  setDescription(e.target.value);
  setPossibleDuplicates([]);
  setDuplicateCheckComplete(false);
}}
          placeholder="Explain the issue and its location..."
          rows={5}
          maxLength={2000}
          required
        />

        <label>Attach Image (Optional)</label>
<input
  type="file"
  disabled={loading}
  accept="image/jpeg,image/png,image/webp"
  onChange={handleImageChange}
/>

{imagePreview && (
  <div className="image-preview">
    <img src={imagePreview} alt="Issue preview" />
  </div>
)}

{possibleDuplicates.length > 0 && (
  <div className="duplicate-warning">
    <h3>⚠️ Similar reports already exist</h3>
    <p>
      We found reports that may describe the same issue.
      Please review them before continuing.
    </p>

    {possibleDuplicates.map((issue) => (
      <div className="duplicate-issue-card" key={issue.id}>
        <strong>{issue.title}</strong>
        <span>{issue.category} · {issue.status}</span>
        <p>{issue.description}</p>
        <small>
          {Math.round(issue.similarity * 100)}% text similarity
        </small>
      </div>
    ))}
  </div>
)}

        {message && <p role="alert">{message}</p>}

        <button type="submit" disabled={loading}>
          {loading
  ? "Checking / Submitting..."
  : possibleDuplicates.length > 0
    ? "Submit Anyway"
    : "Submit Report"}
        </button>

        <button
          type="button"
          disabled={loading}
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

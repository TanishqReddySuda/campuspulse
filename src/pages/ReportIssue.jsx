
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
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  useEffect(() => {
  sessionStorage.setItem(
    "campuspulse-report-draft",
    JSON.stringify({ title, description, category })
  );
}, [title, description, category]);

function handleImageChange(e) {
  const file = e.target.files[0];

  if (!file) return;

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    setMessage("Please select a JPG, PNG, or WebP image.");
    e.target.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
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

  try {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error("Please log in again.");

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

        <label>Attach Image (Optional)</label>
<input
  type="file"
  accept="image/jpeg,image/png,image/webp"
  onChange={handleImageChange}
/>

{imagePreview && (
  <div className="image-preview">
    <img src={imagePreview} alt="Issue preview" />
  </div>
)}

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

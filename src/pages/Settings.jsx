import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import Sidebar from "../components/Sidebar";
import "../styles/Dashboard.css";

function Settings({ session }) {
  const [profile, setProfile] = useState(null);
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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
        setError("Unable to load your profile.");
        console.error(error);
      } else {
        setProfile(data);
        setFullName(data.full_name || "");
      }

      setLoading(false);
    }

    fetchProfile();
    return () => {
  cancelled = true;
};
  }, [session.user.id]);

  async function handleSave(event) {
    event.preventDefault();

    const trimmedName = fullName.trim();

    if (!trimmedName) {
      setError("Name cannot be empty.");
      setMessage("");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const { data, error } = await supabase
      .from("profiles")
      .update({ full_name: trimmedName })
      .eq("id", session.user.id)
      .select("full_name, email, role")
      .single();

    if (error) {
      setError("Unable to save changes. Please try again.");
      console.error(error);
    } else {
      setProfile(data);
      setFullName(data.full_name);
      setMessage("Profile updated successfully.");
    }

    setSaving(false);
  }

  return (
    <div className="app-layout">
      <Sidebar profile={profile} />

      <main className="dashboard-main">
        <div className="reports-container">
          <h1>Settings</h1>
          <p>Manage your CampusPulse account details.</p>

          {loading ? (
            <p>Loading your settings...</p>
          ) : error && !profile ? (
            <p>{error}</p>
          ) : (
            <form onSubmit={handleSave}>
              <div>
                <label htmlFor="fullName">Full Name</label>
                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  required
                />
              </div>

              <div>
                <label>Email Address</label>
                <input
                  type="email"
                  value={profile?.email || session.user.email}
                  disabled
                />
              </div>

              <div>
                <label>Account Role</label>
                <input
                  type="text"
                  value={profile?.role || "student"}
                  disabled
                />
              </div>

              {error && <p>{error}</p>}
              {message && <p>{message}</p>}

              <button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

export default Settings;
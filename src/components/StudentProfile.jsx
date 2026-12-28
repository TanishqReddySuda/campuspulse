
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "../styles/StudentProfile.css";

function StudentProfile({ session }) {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    entry_number: "",
    phone_number: "",
    college: "",
    department: "",
    current_year: "",
    bio: "",
    interests: "",
    skills: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function fetchProfile() {
      const { data, error } = await supabase
        .from("profiles")
        .select(
          "full_name, email, entry_number, phone_number, college, department, current_year, bio, interests, skills"
        )
        .eq("id", session.user.id)
        .single();
      if (cancelled) return;
      if (error) {
        console.error("Profile fetch error:", error.message);
        setMessage("Unable to load profile.");
      } else {
        setProfile({
          full_name: data.full_name || "",
          email: data.email || "",
          entry_number: data.entry_number || "",
          phone_number: data.phone_number || "",
          college: data.college || "",
          department: data.department || "",
          current_year: data.current_year || "",
          bio: data.bio || "",
          interests: (data.interests || []).join(", "),
          skills: (data.skills || []).join(", "),
        });
      }

      setLoading(false);
    }

    fetchProfile();
    return () => {
  cancelled = true;
};
  }, [session.user.id]);

  function handleChange(event) {
    const { name, value } = event.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: profile.full_name.trim(),
        entry_number: profile.entry_number.trim(),
        phone_number: profile.phone_number.trim(),
        college: profile.college.trim(),
        department: profile.department.trim(),
        current_year: profile.current_year
          ? Number(profile.current_year)
          : null,
        bio: profile.bio.trim(),
        interests: profile.interests
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        skills: profile.skills
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      })
      .eq("id", session.user.id);

    if (error) {
      console.error("Profile update error:", error.message);
      setMessage("Unable to save changes. Please try again.");
    } else {
      setMessage("Profile updated successfully.");
    }

    setSaving(false);
  }

  if (loading) {
    return <p>Loading profile...</p>;
  }

  return (
    <section className="student-profile-page">
      <button
        className="profile-back-button"
        onClick={() => navigate("/student")}
      >
        ← Back to Dashboard
      </button>

      <div className="profile-page-header">
        <div>
          <h1>My Profile</h1>
          <p>Manage your personal and academic information.</p>
        </div>
      </div>

      <form className="profile-form" onSubmit={handleSave}>
        <section className="profile-section">
          <h2>Personal Information</h2>

          <div className="profile-fields">
            <label>
              Full Name
              <input
                name="full_name"
                value={profile.full_name}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Email Address
              <input
                type="email"
                value={profile.email}
                readOnly
              />
            </label>

            <label>
  Entry Number
  <input
    name="entry_number"
    value={profile.entry_number}
    onChange={handleChange}
    placeholder="Enter your entry number"
  />
</label>

            <label>
              Phone Number
              <input
                name="phone_number"
                value={profile.phone_number}
                onChange={handleChange}
                placeholder="Enter phone number"
              />
            </label>
          </div>
        </section>

        <section className="profile-section">
          <h2>Academic Information</h2>

          <div className="profile-fields">
            <label>
              College / University
              <input
                name="college"
                value={profile.college}
                onChange={handleChange}
                placeholder="Enter college name"
              />
            </label>

            <label>
              Department / Major
              <input
                name="department"
                value={profile.department}
                onChange={handleChange}
                placeholder="Enter department"
              />
            </label>

            <label>
              Current Year
              <select
                name="current_year"
                value={profile.current_year}
                onChange={handleChange}
              >
                <option value="">Select year</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
                <option value="5">5th Year</option>
              </select>
            </label>
          </div>
        </section>

        <section className="profile-section">
          <h2>About Me</h2>

          <label>
            Short Bio
            <textarea
              name="bio"
              value={profile.bio}
              onChange={handleChange}
              placeholder="Tell us a little about yourself..."
              rows="4"
              maxLength="500"
            />
          </label>

          <label>
            Interests & Activities
            <input
              name="interests"
              value={profile.interests}
              onChange={handleChange}
              placeholder="e.g. Coding, Photography, Robotics"
            />
          </label>
        </section>

        <section className="profile-section">
          <h2>Skills</h2>

          <label>
            Your Skills
            <input
              name="skills"
              value={profile.skills}
              onChange={handleChange}
              placeholder="e.g. C++, Python, Communication"
            />
          </label>

          <p className="profile-field-hint">
            Separate multiple skills with commas.
          </p>
        </section>

        {message && (
          <p className="profile-message">{message}</p>
        )}

        <div className="profile-save-container">
          <button
            type="submit"
            className="profile-save-button"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default StudentProfile;

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import Sidebar from "../components/Sidebar";
import "../styles/Dashboard.css";

function HelpSupport({ session }) {
  const [profile, setProfile] = useState(null);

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
        console.error("Profile fetch failed:", error);
      } else {
        setProfile(data);
      }
    }

    fetchProfile();
    return () => {
  cancelled = true;
};
  }, [session.user.id]);

  return (
    <div className="app-layout">
      <Sidebar profile={profile} />

      <main className="dashboard-main">
        <div className="reports-container">
          <h1>Help & Support</h1>
          <p>Find answers to common questions about CampusPulse.</p>

          <section>
            <h2>Frequently Asked Questions</h2>

            <div>
              <h3>1. How do I report an issue?</h3>
              <p>
                Open Report an Issue, enter a title and description,
                choose a category, and submit your report.
              </p>
            </div>

            <div>
              <h3>2. How can I track my reports?</h3>
              <p>
                Open My Reports to view the issues you have submitted
                and check their latest status.
              </p>
            </div>

            <div>
              <h3>3. What do the issue statuses mean?</h3>
              <p>
                <strong>Reported:</strong> Your issue has been submitted.
                <br />
                <strong>Assigned:</strong> It has been assigned to a department.
                <br />
                <strong>In Progress:</strong> The department is working on it.
                <br />
                <strong>Resolved:</strong> The issue has been marked as resolved.
              </p>
            </div>

            <div>
              <h3>4. What is Campus Issues?</h3>
              <p>
                Campus Issues displays reports shared across campus.
                You can support an issue using the upvote feature.
              </p>
            </div>

            <div>
              <h3>5. Can I edit or delete a submitted issue?</h3>
              <p>
                Currently, students can track their submitted issues,
                but cannot directly edit or delete them.
              </p>
            </div>

            <div>
              <h3>6. How do I change my name?</h3>
              <p>
                Open Settings, update your full name, and click Save Changes.
              </p>
            </div>
          </section>

          <section>
            <h2>Need More Help?</h2>
            <p>
              If you encounter a problem, contact your campus
              administration or the department responsible for the issue.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}

export default HelpSupport;
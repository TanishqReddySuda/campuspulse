
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function IssueActivity({ issueId }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchActivity() {
      const { data, error } = await supabase
        .from("issue_activity")
        .select("id, action, old_value, new_value, created_at, performed_by_name, performed_by_role")        .eq("issue_id", issueId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Activity fetch error:", error);
      } else {
        console.log("Student activity data:", data);
        setActivities(data);
      }

      setLoading(false);
    }

    fetchActivity();
  }, [issueId]);

  if (loading) return <p>Loading activity...</p>;

  return (
    <section className="issue-activity">
      <h3>Activity History</h3>

      {activities.length === 0 ? (
        <p>No activity recorded yet.</p>
      ) : (
        <div className="activity-list">
          {activities.map((activity) => (
            <div className="activity-item" key={activity.id}>
              <div className="activity-dot"></div>

              <div className="activity-content">
                <strong>{activity.action}</strong>
                <p>
                   By: {activity.performed_by_name || "Unknown"} 
                   {activity.performed_by_role &&
                     `(${activity.performed_by_role})`}
                </p>

                {activity.old_value && (
                  <p>From: {activity.old_value}</p>
                )}

                {activity.new_value && (
                  <p>To: {activity.new_value}</p>
                )}

                <small>
                  {new Date(activity.created_at).toLocaleString("en-IN")}
                </small>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default IssueActivity;

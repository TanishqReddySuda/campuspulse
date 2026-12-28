
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import "../styles/IssueActivity.css";

function IssueActivity({ issueId }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setActivities([]);
    async function fetchActivity() {
      const { data, error } = await supabase
        .from("issue_activity")
        .select(
          "id, action, old_value, new_value, created_at, performed_by_name, performed_by_role"
        )
        .eq("issue_id", issueId)
        .order("created_at", { ascending: true });
      if (cancelled) return;
      if (error) {
        console.error("Activity fetch error:", error);
      } else {
        setActivities(data || []);
      }

      setLoading(false);
    }

    fetchActivity();

    return () => {
      cancelled = true;
    };
  }, [issueId]);

  if (loading) return <p>Loading activity...</p>;

  return (
    <section className="issue-activity">
      <h3>Activity History</h3>

      {activities.length === 0 ? (
        <p>No activity recorded yet.</p>
      ) : (
       <div className="activity-snake">
  {Array.from(
    { length: Math.ceil(activities.length / 4) },
    (_, rowIndex) => {
      const rowActivities = activities.slice(
        rowIndex * 4,
        rowIndex * 4 + 4
      );

      return (
        <div
          className={`activity-row ${
            rowIndex % 2 === 1 ? "reverse" : ""
          }`}
          key={rowIndex}
        >
          {rowActivities.map((activity, index) => {
            const activityIndex = rowIndex * 4 + index;

            return (
              <div className="activity-snake-item" key={activity.id}>
                <div className="activity-card">
                  <span className="activity-number">
                    {String(activityIndex + 1).padStart(2, "0")}
                  </span>

                  <strong>{activity.action}</strong>

                  <p>
                    By: {activity.performed_by_name || "Unknown"}
                  </p>

                  {activity.performed_by_role && (
                    <span className="activity-role">
                      {activity.performed_by_role}
                    </span>
                  )}

                  {activity.old_value && (
                    <p className="activity-change">
                      From: {activity.old_value}
                    </p>
                  )}

                  {activity.new_value && (
                    <p className="activity-change">
                      To: {activity.new_value}
                    </p>
                  )}

                  <small>
                    {new Date(activity.created_at).toLocaleString("en-IN")}
                  </small>
                </div>
              </div>
            );
          })}
        </div>
      );
    }
  )}
</div>
      )}
    </section>
  );
}

export default IssueActivity;

import { useEffect, useState, useRef } from "react";
import { supabase } from "../lib/supabase";
import "../styles/AdminDashboard.css";
import IssueDetails from "./IssueDetails";
import "../styles/IssueDetails.css";
import {
  LayoutDashboard,
  ClipboardList,
  Clock3,
  CheckCircle2,
  LoaderCircle,
  GraduationCap,
  LogOut,
} from "lucide-react";

function AdminDashboard() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedIssueId, setSelectedIssueId] = useState(null);
  const [showAllIssues, setShowAllIssues] = useState(false);
  const issuesSectionRef = useRef(null);
  useEffect(() => {
  async function fetchIssues() {
    const { data, error } = await supabase
      .from("issues")
.select(`
  id,
  title,
  description,
  category,
  status,
  created_at,
  user_id,
  profiles (
    full_name,
    email
  )
`)      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching issues:", error.message);
    } else {
      setIssues(data);
    }

    setLoading(false);
  }

  fetchIssues();
}, []);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout failed:", error.message);
    }
  }

  async function handleStatusChange(issueId, newStatus) {
  const { error } = await supabase
    .from("issues")
    .update({ status: newStatus })
    .eq("id", issueId);

  if (error) {
    console.error("Status update failed:", error.message);
    return;
  }

  setIssues((prevIssues) =>
    prevIssues.map((issue) =>
      issue.id === issueId
        ? { ...issue, status: newStatus }
        : issue
    )
  );
}

const filteredIssues = issues.filter((issue) => {
  const search = searchTerm.toLowerCase();

  const matchesSearch =
    issue.title.toLowerCase().includes(search) ||
    issue.category.toLowerCase().includes(search) ||
    issue.profiles?.full_name?.toLowerCase().includes(search);

  const matchesStatus =
    statusFilter === "All" || issue.status === statusFilter;

  return matchesSearch && matchesStatus;
});

if (selectedIssueId) {
  return (
    <IssueDetails
      issueId={selectedIssueId}
      onBack={() => setSelectedIssueId(null)}
    />
  );
}

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <GraduationCap size={28} />
          <div>
            <h2>CampusPulse</h2>
            <span>Administration</span>
          </div>
        </div>

        <nav>
          <button onClick={() => setShowAllIssues(false)}>
            <LayoutDashboard size={19} />
             Dashboard
          </button>

        <button
  onClick={() => setShowAllIssues(true)}
>
  <ClipboardList size={19} />
  All Issues
</button>
        </nav>

        <button onClick={handleLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <p>Pages / Administration</p>
            <h1>{showAllIssues ? "All Campus Issues" : "Admin Dashboard"}</h1>

{showAllIssues && (
  <button onClick={() => setShowAllIssues(false)}>
    Back to Dashboard
  </button>
)}
          </div>
          <span>Administrator</span>
        </header>

        {!showAllIssues && (
          <>
            <section className="admin-welcome">
              <h2>Campus Overview</h2>
              <p>Monitor and manage reported campus issues.</p>
            </section>

            <section className="admin-stats">
              <p>Total Issues: {issues.length}</p>
              <p>Reported: {issues.filter(i => i.status === "Reported").length}</p>
              <p>Assigned: {issues.filter(i => i.status === "Assigned").length}</p>
              <p>In Progress: {issues.filter(i => i.status === "In Progress").length}</p>
              <p>Resolved: {issues.filter(i => i.status === "Resolved").length}</p>
            </section>
          </>
        )}

        <section
          className="admin-issues"
          id="issues"
          ref={issuesSectionRef}
>
  <div className="admin-section-header">
  <div>
    <h2>{showAllIssues ? "All Issues" : "Recent Campus Issues"}</h2>
<p>
  {showAllIssues
    ? "View and manage all reported campus issues."
    : "Review the latest reports submitted by students."}
</p>
  </div>

  <input
    type="text"
    placeholder="Search issues..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />
  <select
  value={statusFilter}
  onChange={(e) => setStatusFilter(e.target.value)}
>
  <option value="All">All Statuses</option>
  <option value="Reported">Reported</option>
  <option value="Assigned">Assigned</option>
  <option value="In Progress">In Progress</option>
  <option value="Resolved">Resolved</option>
</select>
</div>

  {loading ? (
    <p>Loading issues...</p>
  ) : issues.length === 0 ? (
    <p>No issues have been reported yet.</p>
  ) : (
    <div className="admin-table-container">
      <table>
        <thead>
          <tr>
            <th>ISSUE</th>
            <th>CATEGORY</th>
            <th>REPORTED BY</th>
            <th>DATE</th>
            <th>STATUS</th>
          </tr>
        </thead>

        <tbody>
            {filteredIssues.length === 0 && (
  <tr>
    <td colSpan="5">No matching issues found.</td>
  </tr>
)}
          {filteredIssues.map((issue) => (
            <tr key={issue.id}>
              <td>
                <button
                   className="issue-title-button"
                   onClick={() => setSelectedIssueId(issue.id)}
                >
                  {issue.title}
                </button>
              </td>
              <td>{issue.category}</td>
             <td>
  <strong>{issue.profiles?.full_name || "Unknown Student"}</strong>
  <br />
  <small>{issue.profiles?.email || "No email available"}</small>
</td>
              <td>
                {new Date(issue.created_at).toLocaleDateString("en-IN")}
              </td>
              <td>
  <select
    value={issue.status}
    onChange={(e) =>
      handleStatusChange(issue.id, e.target.value)
    }
  >
    <option value="Reported">Reported</option>
    <option value="Assigned">Assigned</option>
    <option value="In Progress">In Progress</option>
    <option value="Resolved">Resolved</option>
  </select>
</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</section>
      </main>
    </div>
  );
}

export default AdminDashboard;
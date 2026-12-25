import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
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
  const navigate = useNavigate();
  const location = useLocation();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");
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
    assigned_department,
    created_at,
    user_id,
    profiles!issues_user_id_fkey (
      full_name,
      email
    ),
    issue_upvotes (
      id
    )
  `)
  .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching issues:", error.message);
    } else {
      setIssues(
  data.map((issue) => {
    const upvoteCount = issue.issue_upvotes.length;

    let priority = "Low";

    if (upvoteCount >= 10) {
      priority = "Critical";
    } else if (upvoteCount >= 6) {
      priority = "High";
    } else if (upvoteCount >= 3) {
      priority = "Medium";
    }

    return {
      ...issue,
      upvote_count: upvoteCount,
      priority,
    };
  })
);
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
async function handleDepartmentChange(issueId, department) {
  const { error } = await supabase
    .from("issues")
    .update({ assigned_department: department || null })
    .eq("id", issueId);

  if (error) {
    alert("Failed to update department.");
    return;
  }

  setIssues((prevIssues) =>
    prevIssues.map((issue) =>
      issue.id === issueId
        ? { ...issue, assigned_department: department || null }
        : issue
    )
  );
}

const filteredIssues = issues.filter((issue) => {
  const search = searchTerm.toLowerCase();

  const matchesSearch =
    issue.title.toLowerCase().includes(search) ||
    issue.category.toLowerCase().includes(search) ||
    issue.profiles?.full_name?.toLowerCase().includes(search) ||
    issue.assigned_department?.toLowerCase().includes(search);

  const matchesStatus =
    statusFilter === "All" || issue.status === statusFilter;

    const matchesDepartment =
  departmentFilter === "All" ||
  issue.assigned_department === departmentFilter;

return matchesSearch && matchesStatus && matchesDepartment;});

const departments = [
  "IT Department",
  "Electrical Maintenance",
  "Plumbing & Sanitation",
  "Hostel Administration",
  "Housekeeping",
  "General Administration",
];

const departmentStats = departments.map((department) => {
  const departmentIssues = issues.filter(
    (issue) => issue.assigned_department === department
  );

  const resolved = departmentIssues.filter(
    (issue) => issue.status === "Resolved"
  ).length;

  return {
    name: department,
    total: departmentIssues.length,
    reported: departmentIssues.filter(
  (issue) => issue.status === "Reported"
).length,

assigned: departmentIssues.filter(
  (issue) => issue.status === "Assigned"
).length,

inProgress: departmentIssues.filter(
  (issue) => issue.status === "In Progress"
).length,
    pending: departmentIssues.filter(
      (issue) => issue.status !== "Resolved"
    ).length,
    resolved: resolved,
    resolutionRate:
      departmentIssues.length === 0
        ? 0
        : Math.round((resolved / departmentIssues.length) * 100),
  };
});

const unassignedIssues = issues.filter(
  (issue) => !issue.assigned_department
).length;

const issueMatch = location.pathname.match(
  /^\/admin\/issues\/([^/]+)$/
);

if (issueMatch) {
  return (
    <IssueDetails
      issueId={issueMatch[1]}
      onBack={() => navigate("/admin")}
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
          <button onClick={() => navigate("/admin")}>
            <LayoutDashboard size={19} />
             Dashboard
          </button>

        <button
  onClick={() => navigate("/admin/issues")}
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
            <h1>
              {location.pathname === "/admin/issues"
                ? "All Campus Issues"
                : "Admin Dashboard"}
            </h1>

{location.pathname === "/admin/issues" && (
  <button onClick={() => navigate("/admin")}>
    Back to Dashboard
  </button>
)}
          </div>
          <span>Administrator</span>
        </header>

        {location.pathname !== "/admin/issues" && (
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
            <section className="department-analytics">
  <div>
    <h2>Department Analytics</h2>
    <p>Track issue distribution and resolution across departments.</p>
  </div>

  <div className="department-analytics-grid">
    {departmentStats.map((department) => (
      <div className="department-analytics-card" key={department.name}>
        <h3>{department.name}</h3>

        <p>Total Issues: {department.total}</p>
        <p>Reported: {department.reported}</p>
        <p>Assigned: {department.assigned}</p>
        <p>In Progress: {department.inProgress}</p>
        <p>Resolved: {department.resolved}</p>
        <p>Resolution Rate: {department.resolutionRate}%</p>
      </div>
      
    ))}
  </div>
  <p>Unassigned Issues: {unassignedIssues}</p>
</section>
          </>
        )}

        <section className="admin-issues" id="issues">
  <div className="admin-section-header">
  <div>
    <h2>
      {location.pathname === "/admin/issues"
        ? "All Issues"
        : "Recent Campus Issues"}
    </h2>
    <p>
      {location.pathname === "/admin/issues"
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
<select
  value={departmentFilter}
  onChange={(e) => setDepartmentFilter(e.target.value)}
>
  <option value="All">All Departments</option>
  <option value="IT Department">IT Department</option>
  <option value="Electrical Maintenance">Electrical Maintenance</option>
  <option value="Plumbing & Sanitation">Plumbing & Sanitation</option>
  <option value="Hostel Administration">Hostel Administration</option>
  <option value="Housekeeping">Housekeeping</option>
  <option value="General Administration">General Administration</option>
</select>
<button
  onClick={() => {
    setSearchTerm("");
    setStatusFilter("All");
    setDepartmentFilter("All");
  }}
>
  Clear Filters
</button>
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
            <th>UPVOTES</th>
            <th>PRIORITY</th>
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
                   type="button"
                   className="issue-title-button"
                   onClick={() => navigate(`/admin/issues/${issue.id}`)}
                >
                  {issue.title}
                </button>
              </td>
              <td>
  <div>
  <strong>{issue.category}</strong>
  <small style={{ display: "block", color: "#8995a8" }}>
    Assign Department
  </small>
</div>
  <select
    value={issue.assigned_department || ""}
    onChange={(e) =>
      handleDepartmentChange(issue.id, e.target.value)
    }
  >
    <option value="">Unassigned</option>
    <option value="IT Department">IT Department</option>
    <option value="Electrical Maintenance">Electrical Maintenance</option>
    <option value="Plumbing & Sanitation">Plumbing & Sanitation</option>
    <option value="Hostel Administration">Hostel Administration</option>
    <option value="Housekeeping">Housekeeping</option>
    <option value="General Administration">General Administration</option>
  </select>
</td>
             <td>
  <strong>{issue.profiles?.full_name || "Unknown Student"}</strong>
  <br />
  <small>{issue.profiles?.email || "No email available"}</small>
</td>
              <td>
                {new Date(issue.created_at).toLocaleDateString("en-IN")}
              </td>
<td>{issue.upvote_count}</td>

<td>
  <strong>{issue.priority}</strong>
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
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
  AlertTriangle,
} from "lucide-react";

function getRecommendedPriority(category, upvoteCount) {
  let score = 0;

  // Student support
  if (upvoteCount >= 10) {
    score += 3;
  } else if (upvoteCount >= 6) {
    score += 2;
  } else if (upvoteCount >= 3) {
    score += 1;
  }

  // Category impact
  const categoryScores = {
    Electrical: 2,
    Plumbing: 2,
    Hostel: 1,
    Classroom: 1,
    Cleanliness: 1,
    Internet: 1,
    Other: 0,
  };

  score += categoryScores[category] ?? 0;

  if (score >= 5) return "Critical";
  if (score >= 4) return "High";
  if (score >= 2) return "Medium";

  return "Low";
}

function getRecommendationReasons(category, upvoteCount) {
  const reasons = [];

  if (upvoteCount >= 10) {
    reasons.push("Very high student support");
  } else if (upvoteCount >= 6) {
    reasons.push("High student support");
  } else if (upvoteCount >= 3) {
    reasons.push("Multiple students affected (upvotes)");
  }

  if (category === "Electrical" || category === "Plumbing") {
    reasons.push("High-impact issue category");
  } else if (
    ["Hostel", "Classroom", "Cleanliness", "Internet"].includes(category)
  ) {
    reasons.push("Campus facility or service issue");
  }

  if (reasons.length === 0) {
  reasons.push("Flagged for administrative review");
}

return reasons;
}

function AdminDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [issues, setIssues] = useState([]);
  const recommendedIssues = issues.filter(
  (issue) =>
    issue.is_recommended &&
    !issue.priority_decision &&
    issue.status !== "Resolved" &&
    issue.status !== "Closed"
);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const issuesPerPage = 10;
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, departmentFilter]);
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
  ),
  admin_priority,
  priority_decision,
  priority_decided_at,
  priority_decided_by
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

   const recommendedPriority = getRecommendedPriority(
  issue.category,
  upvoteCount
);

return {
  ...issue,
  upvote_count: upvoteCount,
  priority: issue.admin_priority || priority,
  recommended_priority: recommendedPriority,
  recommendation_reasons: getRecommendationReasons(
  issue.category,
  upvoteCount
),
  is_recommended:
  recommendedPriority === "High" ||
  recommendedPriority === "Critical",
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

  return matchesSearch && matchesStatus && matchesDepartment;
});

const totalPages = Math.ceil(filteredIssues.length / issuesPerPage);

const paginatedIssues = filteredIssues.slice(
  (currentPage - 1) * issuesPerPage,
  currentPage * issuesPerPage
);

const displayedIssues =
  location.pathname === "/admin"
    ? filteredIssues.slice(0, 5)
    : paginatedIssues;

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

const categoryColors = [
  "#4F46E5",
  "#0EA5E9",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#64748B",
];

const categoryStats = Object.entries(
  issues.reduce((acc, issue) => {
    const category = issue.category || "Other";
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {})
).map(([name, count], index) => ({
  name,
  count,
  color: categoryColors[index % categoryColors.length],
  percentage: issues.length
    ? (count / issues.length) * 100
    : 0,
}));

let currentPercentage = 0;

const categoryChartGradient = categoryStats.length
  ? `conic-gradient(${categoryStats.map((item) => {
      const start = currentPercentage;
      currentPercentage += item.percentage;
      return `${item.color} ${start}% ${currentPercentage}%`;
    }).join(", ")})`
  : "#e2e8f0";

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

if (location.pathname === "/admin/recommended-actions") {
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
          <button onClick={() => navigate("/admin/overview")}>
            <Clock3 size={19} />
            Campus Overview
          </button>
          <button onClick={() => navigate("/admin/issues")}>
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
            <h1>Recommended Actions</h1>
            <p>Issues requiring priority review.</p>
          </div>
          <button onClick={() => navigate("/admin")}>
            Back to Dashboard
          </button>
        </header>

       <section className="recommended-issues-list">
  {loading ? (
    <p>Loading recommendations...</p>
  ) : recommendedIssues.length === 0 ? (
    <div className="no-recommendations">
      <CheckCircle2 size={32} />
      <h2>No issues need priority attention</h2>
      <p>All current issues are below the recommendation threshold.</p>
    </div>
  ) : (
    recommendedIssues.map((issue) => (
      <div className="recommended-issue-card" key={issue.id}>
        <div className="recommended-issue-header">
          <div>
            <span className="recommended-category">{issue.category}</span>
            <h3>{issue.title}</h3>
          </div>
          <span className={`recommended-priority ${issue.recommended_priority.toLowerCase()}`}>
            {issue.recommended_priority}
          </span>
        </div>

        <p>{issue.description}</p>
        <div className="recommendation-reasons">
  <strong>Why recommended:</strong>
  <ul>
    {issue.recommendation_reasons.map((reason, index) => (
      <li key={index}>{reason}</li>
    ))}
  </ul>
</div>

        <div className="recommended-issue-meta">
          <span>{issue.upvote_count} student upvotes</span>
          <span>{issue.status}</span>
          <span>{new Date(issue.created_at).toLocaleDateString("en-IN")}</span>
        </div>

        <button
          onClick={() => navigate(`/admin/issues/${issue.id}`)}
        >
          Review Issue
        </button>
      </div>
    ))
  )}
</section>
      </main>
    </div>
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
  <button
    className={location.pathname === "/admin" ? "active" : ""}
    onClick={() => navigate("/admin")}
  >
    <LayoutDashboard size={19} />
    Dashboard
  </button>

  <button
    className={location.pathname === "/admin/overview" ? "active" : ""}
    onClick={() => navigate("/admin/overview")}
  >
    <Clock3 size={19} />
    Campus Overview
  </button>

  <button
    className={
      location.pathname.startsWith("/admin/issues") ? "active" : ""
    }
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

{location.pathname === "/admin" && (
  <section className="admin-welcome">
    <h2>Welcome to Administration</h2>
    <p>Review and manage the latest campus issues.</p>
  </section>
)}

{location.pathname === "/admin" && (
  <section className="admin-dashboard-stats">
    <div className="admin-stat-card total">
      <span>Total Issues</span>
      <strong>{issues.length}</strong>
    </div>

    <div className="admin-stat-card reported">
      <span>Unassigned</span>
      <strong>{unassignedIssues}</strong>
    </div>

    <div className="admin-stat-card in-progress">
      <span>In Progress</span>
      <strong>{issues.filter(i => i.status === "In Progress").length}</strong>
    </div>

    <div className="admin-stat-card resolved">
      <span>Resolved</span>
      <strong>{issues.filter(i => i.status === "Resolved").length}</strong>
    </div>
  </section>
)}

{location.pathname === "/admin/overview" && (
  <>
  <button
  className="unassigned-summary"
  onClick={() => navigate("/admin/issues")}
  type="button"
>
  <div>
    <strong>Unassigned Issues</strong>
    <p>Reports waiting for department assignment. Click to review.</p>
  </div>
  <span>{unassignedIssues}</span>
</button>
    <section className="admin-welcome">
      <h2>Campus Overview</h2>
      <p>Monitor campus-wide issues and department performance.</p>
    </section>

    <section className="admin-stats">
  <div className="admin-stat-card total">
    <span>Total Issues</span>
    <strong>{issues.length}</strong>
  </div>

  <div className="admin-stat-card reported">
    <span>Reported</span>
    <strong>{issues.filter(i => i.status === "Reported").length}</strong>
  </div>

  <div className="admin-stat-card assigned">
    <span>Assigned</span>
    <strong>{issues.filter(i => i.status === "Assigned").length}</strong>
  </div>

  <div className="admin-stat-card in-progress">
    <span>In Progress</span>
    <strong>{issues.filter(i => i.status === "In Progress").length}</strong>
  </div>

  <div className="admin-stat-card resolved">
    <span>Resolved</span>
    <strong>{issues.filter(i => i.status === "Resolved").length}</strong>
  </div>
</section>

<section className="department-analytics">
<section className="category-analytics">
  <div className="analytics-header">
    <div>
      <h2>Issue Category Distribution</h2>
      <p>Breakdown of reported issues by category.</p>
    </div>
    <span>{issues.length} Total Reports</span>
  </div>

  <div className="category-chart-layout">
    <div className="category-donut-wrapper">
      {categoryStats.length > 0 ? (
      <svg viewBox="0 0 220 220" className="category-donut">
  <circle
    cx="110"
    cy="110"
    r="76"
    fill="none"
    stroke="#E7EAF1"
    strokeWidth="25"
  />

  {(() => {
    let offset = 0;
    const circumference = 2 * Math.PI * 76;

    return categoryStats.map((item) => {
      const segmentLength =
        (item.percentage / 100) * circumference;

      const gap = (24 / 360) * circumference;
      const visibleLength = Math.max(0, segmentLength - gap);

      const currentOffset = offset;
      offset += segmentLength;

      const isHovered = hoveredCategory === item.name;

      return (
        <circle
          key={item.name}
          cx="110"
          cy="110"
          r="76"
          fill="none"
          stroke={item.color}
          strokeWidth={isHovered ? 29 : 25}
          strokeLinecap="round"
          strokeDasharray={`${visibleLength} ${circumference}`}
          strokeDashoffset={-currentOffset}
          transform="rotate(-90 110 110)"
          className="category-donut-segment"
          onMouseEnter={() => setHoveredCategory(item.name)}
          onMouseLeave={() => setHoveredCategory(null)}
        >
          <title>{`${item.name}: ${item.count} issues`}</title>
        </circle>
      );
    });
  })()}

  <text x="110" y="105" className="donut-total">
    {issues.length}
  </text>

  <text x="110" y="125" className="donut-label">
    TOTAL ISSUES
  </text>
</svg>
      ) : (
        <p>No category data available yet.</p>
      )}
    </div>

    <div className="category-legend">
      {categoryStats.map((item) => (
        <div className="category-legend-item" key={item.name}>
          <span
            className="category-legend-dot"
            style={{ background: item.color }}
          />
          <span className="category-legend-name">{item.name}</span>
          <strong>{item.count}</strong>
          <small>{Math.round(item.percentage)}%</small>
        </div>
      ))}
    </div>
  </div>
</section>
  <div className="analytics-header">
    <div>
      <h2>Department Performance</h2>
      <p>Monitor workload and resolution across departments.</p>
    </div>
    <span>{departments.length} Departments</span>
  </div>

  <div className="department-analytics-grid">
    {departmentStats.map((department) => (
      <div className="department-analytics-card" key={department.name}>
        <div className="department-card-header">
          <h3>{department.name}</h3>
          <span>{department.total} Issues</span>
        </div>

        <div className="department-status-grid">
          <div><strong>{department.reported}</strong><span>Reported</span></div>
          <div><strong>{department.assigned}</strong><span>Assigned</span></div>
          <div><strong>{department.inProgress}</strong><span>In Progress</span></div>
          <div><strong>{department.resolved}</strong><span>Resolved</span></div>
        </div>

        <div className="resolution-info">
          <div>
            <span>Resolution Rate</span>
            <strong>{department.resolutionRate}%</strong>
          </div>
          <div className="resolution-track">
            <div
              className="resolution-fill"
              style={{ width: `${department.resolutionRate}%` }}
            />
          </div>
        </div>
      </div>

    ))}
  </div>

</section>
  </>
)}

        {(location.pathname === "/admin" ||
  location.pathname === "/admin/issues") && (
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
{location.pathname === "/admin" && (
  <div className="admin-issue-actions">
    <button
      className="recommended-actions-button"
      onClick={() => navigate("/admin/recommended-actions")}
    >
      <AlertTriangle size={17} />
      Recommended Actions
      <span>{recommendedIssues.length}</span>
    </button>

    <button
      className="view-all-button"
      onClick={() => navigate("/admin/issues")}
    >
      View All Issues →
    </button>
  </div>
)}
  </div>

  {location.pathname === "/admin/issues" && (
    <>
      <input
        type="text"
        placeholder="Search issues..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
        <option value="All">All Statuses</option>
        <option value="Reported">Reported</option>
        <option value="Assigned">Assigned</option>
        <option value="In Progress">In Progress</option>
        <option value="Resolved">Resolved</option>
      </select>

      <select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)}>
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
    </>
  )}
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
    <td colSpan="7">No matching issues found.</td>
  </tr>
)}
          {displayedIssues.map((issue) => (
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

  {location.pathname === "/admin/issues" &&
    !loading &&
    filteredIssues.length > 0 && (
      <div className="pagination">
        <button
          onClick={() => setCurrentPage((page) => page - 1)}
          disabled={currentPage === 1}
        >
          Previous
        </button>

        <span>
          Page {currentPage} of {totalPages}
        </span>

        <button
          onClick={() => setCurrentPage((page) => page + 1)}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
    )}
</section>
  )}
      </main>
    </div>
  );
}

export default AdminDashboard;
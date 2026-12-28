import { NavLink, useLocation, useNavigate } from "react-router-dom";import {
  LayoutDashboard,
  ClipboardList,
  PlusCircle,
  Settings,
  CircleHelp,
  GraduationCap,
  LogOut,
  Globe,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import "../styles/Sidebar.css";

function Sidebar({ profile }) {
  const location = useLocation();
  const navigate = useNavigate();
  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout failed:", error.message);
    }
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <GraduationCap size={25} />
        </div>

        <div className="brand-text">
          <h2>CampusPulse</h2>
          <span>Campus Issue Management</span>
        </div>
      </div>

      <div className="sidebar-menu">
        <p className="menu-heading">MENU</p>

        <NavLink
          to="/student"
          end
          className={({ isActive }) =>
            `menu-item ${isActive ? "active" : ""}`
          }
        >
          <LayoutDashboard size={19} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
           to="/student/reports"
           className={({ isActive }) =>
             `menu-item ${isActive ? "active" : ""}`
            }
        >
           <ClipboardList size={19} />
           <span>My Reports</span>
        </NavLink>
       {profile?.role === "student" && (
         <NavLink
           to="/student/campus-issues"
           className={({ isActive }) =>
             `menu-item ${isActive ? "active" : ""}`
           }
          >
           <Globe size={19} />
           <span>Campus Issues</span>
          </NavLink>
         )}

       <NavLink
          to="/student/report"
          state={{ from: location.pathname }}
          className={({ isActive }) =>
            `menu-item ${isActive ? "active" : ""}`
          }
       >
           <PlusCircle size={19} />
           <span>Report an Issue</span>
        </NavLink>

        <p className="menu-heading secondary-heading">PREFERENCES</p>

        <NavLink
            to="/student/settings"
            className={({ isActive }) =>
              `menu-item ${isActive ? "active" : ""}`
            }
        >
           <Settings size={19} />
           <span>Settings</span>
        </NavLink>

        <NavLink
            to="/student/help"
            className={({ isActive }) =>
              `menu-item ${isActive ? "active" : ""}`
            }
        >
            <CircleHelp size={19} />
            <span>Help & Support</span>
        </NavLink>
      </div>

      <div className="sidebar-footer">
        <button
  className="sidebar-profile-button"
  onClick={() => navigate("/student/profile")}
  title="My Profile"
>
  <div className="user-avatar">
    {profile?.full_name?.charAt(0).toUpperCase() || "S"}
  </div>
  <div className="user-details">
    <strong>{profile?.full_name || "Student"}</strong>
    <span>{profile?.email || "Student Account"}</span>
  </div>
</button>
        <button
    className="logout-button"
    onClick={handleLogout}
    title="Logout"
  >
    <LogOut size={18} />
  </button>
      </div>
    </aside>
  );
}

export default Sidebar;

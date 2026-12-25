import { NavLink } from "react-router-dom";
import {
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

        <a href="#reports" className="menu-item">
          <ClipboardList size={19} />
          <span>My Reports</span>
        </a>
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
          className={({ isActive }) =>
            `menu-item ${isActive ? "active" : ""}`
          }
        >
           <PlusCircle size={19} />
           <span>Report an Issue</span>
        </NavLink>

        <p className="menu-heading secondary-heading">PREFERENCES</p>

        <a href="#settings" className="menu-item">
          <Settings size={19} />
          <span>Settings</span>
        </a>

        <a href="#help" className="menu-item">
          <CircleHelp size={19} />
          <span>Help & Support</span>
        </a>
      </div>

      <div className="sidebar-footer">
        <div className="user-avatar">
            {profile?.full_name?.charAt(0).toUpperCase() || "S"}
</div>
        <div className="user-details">
           <strong>{profile?.full_name || "Student"}</strong>
          <span>{profile?.email || "Student Account"}</span>
        </div>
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

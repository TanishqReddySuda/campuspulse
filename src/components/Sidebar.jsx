
import {
  LayoutDashboard,
  ClipboardList,
  PlusCircle,
  Settings,
  CircleHelp,
  GraduationCap,
} from "lucide-react";

import "../styles/Sidebar.css";

function Sidebar() {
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

        <a href="#dashboard" className="menu-item active">
          <LayoutDashboard size={19} />
          <span>Dashboard</span>
        </a>

        <a href="#reports" className="menu-item">
          <ClipboardList size={19} />
          <span>My Reports</span>
        </a>

        <a href="#new-report" className="menu-item">
          <PlusCircle size={19} />
          <span>Report an Issue</span>
        </a>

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
        <div className="user-avatar">T</div>

        <div className="user-details">
          <strong>Student User</strong>
          <span>Student Account</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;

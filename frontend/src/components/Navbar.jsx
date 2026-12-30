import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PLANNER_LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/brief", label: "Event Briefs" },
  { to: "/recommendations", label: "Recommendations" },
  { to: "/drafts", label: "Drafts" },
  { to: "/approvals", label: "Approvals" },
  { to: "/launch", label: "Launch" },
  { to: "/audit-logs", label: "Activity Logs" },
];

export default function Navbar() {
  const { user, isAuthenticated, isMarketingUser, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">E</div>
        <div>
          <div className="brand-title">EDMO 360</div>
          <div className="brand-sub">Campaign Planner</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-label">Main Menu</div>
        {isMarketingUser ? (
          PLANNER_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className="nav-item">
              {link.label}
            </NavLink>
          ))
        ) : (
          <NavLink to="/login" className="nav-item">
            Sign In
          </NavLink>
        )}
      </nav>

      {isAuthenticated && (
        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="avatar">{user.full_name?.[0] || "U"}</div>
            <div>
              <div className="user-name">{user.full_name}</div>
              <div className="user-role">
                {isMarketingUser ? "Marketing User" : "Admissions Advisor"}
              </div>
            </div>
          </div>
          <button type="button" className="btn-ghost" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      )}
    </aside>
  );
}

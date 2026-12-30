import { NavLink } from "react-router-dom";

const LINKS = [
  { to: "/login", label: "Login" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/brief", label: "Briefs" },
  { to: "/recommendations", label: "Recommendations" },
  { to: "/drafts", label: "Drafts" },
  { to: "/approvals", label: "Approvals" },
  { to: "/launch", label: "Launch" },
  { to: "/audit-logs", label: "Audit Logs" },
];

export default function Navbar() {
  return (
    <header className="navbar">
      <h1>EDMO 360 Campaign Planner</h1>
      <nav>
        {LINKS.map((link) => (
          <NavLink key={link.to} to={link.to}>
            {link.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}

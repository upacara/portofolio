import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { User, Briefcase, Sparkles, GraduationCap, Inbox, LogOut, Eye } from "lucide-react";
import ThemeToggle from "../../components/ThemeToggle";

const NAV = [
  { to: "profile", label: "Profile", icon: User },
  { to: "projects", label: "Projects", icon: Briefcase },
  { to: "skills", label: "Skills", icon: Sparkles },
  { to: "experiences", label: "Experience", icon: GraduationCap },
  { to: "inbox", label: "Inbox", icon: Inbox },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex flex-col md:flex-row min-h-screen">
        <aside className="md:w-64 md:min-h-screen border-b md:border-b-0 md:border-r border-border bg-card">
          <div className="p-6 border-b border-border">
            <div className="overline">CMS</div>
            <div className="font-display font-black text-lg mt-1">Portfolio Admin</div>
          </div>
          <nav className="p-3 space-y-1">
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                data-testid={`admin-nav-${to}`}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    isActive
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="p-3 mt-4 border-t border-border space-y-1">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              data-testid="admin-preview-link"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            >
              <Eye className="h-4 w-4" /> View site
            </a>
            <button
              onClick={onLogout}
              data-testid="admin-logout-button"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
          <div className="p-6 text-xs text-muted-foreground">{user?.email}</div>
        </aside>

        <main className="flex-1">
          <header className="border-b border-border px-6 md:px-10 h-16 flex items-center justify-between">
            <div className="overline">Dashboard</div>
            <ThemeToggle />
          </header>
          <div className="p-6 md:p-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

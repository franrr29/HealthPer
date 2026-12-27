import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { useAuth } from "@/context/AuthContext";
import Logo from "@/components/common/Logo";
import { LayoutDashboard, Users, ClipboardList, CalendarDays, ListChecks, Gauge, Settings, LogOut, Menu, X, ShieldAlert } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

const navItems = [
  { to: "/dashboard", end: true, icon: LayoutDashboard, label: "Dashboard" },
  { to: "/schedule", end: false, icon: CalendarDays, label: "Schedule" },
  { to: "/patients", end: false, icon: Users, label: "Patients" },
  { to: "/consultations", end: false, icon: ClipboardList, label: "Visits" },
  { to: "/follow-ups", end: false, icon: ListChecks, label: "Follow-ups" },
  { to: "/ai-quality", end: false, icon: Gauge, label: "AI quality" },
];

const settingsItem = { to: "/settings", end: false, icon: Settings, label: "Settings" };

function NavItem({ item, layoutId, onClick }: { item: typeof settingsItem; layoutId: string; onClick?: () => void }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onClick}
      className="group relative flex items-center gap-3 rounded-full px-4 py-3 text-[15px] font-medium md:py-2.5"
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId={layoutId}
              className="absolute inset-0 rounded-full bg-white/10"
              transition={{ type: "spring", stiffness: 450, damping: 32 }}
            />
          )}
          <span className={`relative z-10 flex items-center gap-3 ${isActive ? "text-white" : "text-hp-mint-light/70 group-hover:text-white"} ${item === settingsItem ? "max-md:text-white" : ""}`}>
            <item.icon className={`h-4 w-4 shrink-0 ${isActive ? "text-hp-mint" : ""} ${item === settingsItem ? "max-md:h-5 max-md:w-5 max-md:text-hp-mint" : ""}`} aria-hidden="true" />
            {item.label}
          </span>
        </>
      )}
    </NavLink>
  );
}

function SidebarNav({ layoutId, onNavClick }: { layoutId: string; onNavClick?: () => void }) {
  return (
    <>
      <div className="mb-10 px-2 text-white max-md:mb-6">
        <Logo />
      </div>
      <nav className="flex flex-col gap-1.5">
        {navItems.map((item) => (
          <NavItem key={item.to} item={item} layoutId={layoutId} onClick={onNavClick} />
        ))}
      </nav>
    </>
  );
}

function SidebarFooter({ layoutId, onLogout, onNavClick }: { layoutId: string; onLogout: () => void; onNavClick?: () => void }) {
  return (
    <div className="relative mt-auto flex flex-col gap-4 border-t border-white/10 pt-4 max-md:mt-3 max-md:border-white/20">
      <NavItem item={settingsItem} layoutId={layoutId} onClick={onNavClick} />
      <button
        onClick={onLogout}
        className="flex w-full items-center justify-center gap-2.5 rounded-full border border-white/20 px-4 py-2.5 text-sm font-semibold text-hp-mint-light hover:border-hp-coral hover:text-white max-md:border-2 max-md:border-red-500 max-md:py-3 max-md:text-white"
      >
        <LogOut className="h-3.5 w-3.5 shrink-0 max-md:h-5 max-md:w-5 max-md:text-red-400" aria-hidden="true" />
        Log out
      </button>
    </div>
  );
}

export default function AppLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-hp-paper text-hp-ink antialiased">
      {/* desktop sidebar */}
      <aside
        className="hidden w-64 shrink-0 flex-col bg-hp-green-dark px-5 py-6 md:flex"
      >
        <SidebarNav layoutId="sidebar-active-pill-desktop" />
        <SidebarFooter layoutId="sidebar-active-pill-desktop" onLogout={handleLogout} />
      </aside>

      {/* main content area */}
      <div className="relative flex flex-1 flex-col min-w-0">
        {/* mobile header */}
        <header
          className="flex h-16 shrink-0 items-center justify-between bg-hp-green-dark px-4 text-white md:hidden"
        >
          <Logo />

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
            className="relative p-1.5 text-white/80 transition-colors hover:text-white"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </header>

        {/* mobile off-canvas drawer */}
        <AnimatePresence>
          {menuOpen && (
            <>
              <motion.button
                type="button"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-40 bg-hp-ink/40 backdrop-blur-sm md:hidden"
              />
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.3, ease: EASE }}
                className="fixed left-0 top-0 z-50 flex max-h-full w-[85%] max-w-[360px] flex-col overflow-y-auto rounded-br-[28px] bg-hp-green-dark px-5 py-8 shadow-2xl md:hidden"
              >
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setMenuOpen(false)}
                  className="absolute right-5 top-6 z-10 p-1 text-white/60 transition-colors hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>

                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: 0.05, ease: EASE }}
                  className="relative flex flex-col"
                >
                  <SidebarNav layoutId="sidebar-active-pill-mobile" onNavClick={() => setMenuOpen(false)} />
                  <SidebarFooter
                    layoutId="sidebar-active-pill-mobile"
                    onNavClick={() => setMenuOpen(false)}
                    onLogout={() => {
                      setMenuOpen(false);
                      handleLogout();
                    }}
                  />
                </motion.div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <main className="flex-1 overflow-y-auto">
          <div role="note" className="sticky top-0 z-30 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 border-b border-[#EBD9A4] bg-[#FDF6E0] px-4 py-2.5 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-hp-green-dark px-3 py-1 text-xs font-bold text-white">
              <ShieldAlert aria-hidden="true" className="h-3.5 w-3.5 text-[#F7DE9C]" />
              Demo project
            </span>
            <p className="text-[13px] text-hp-ink">
              <strong>Please don't enter real patient data.</strong> Free AI providers may use what you send.
            </p>
          </div>
          <div className="mx-auto w-full max-w-5xl p-4 sm:p-6 md:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

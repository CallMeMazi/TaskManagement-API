import { useEffect, useRef, useState } from "react";
import { ViewErrorBoundary } from "../ui/States";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  Building2,
  Check,
  ChevronDown,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Mail,
  Menu,
  Settings,
  X,
} from "lucide-react";
import { useAuth } from "../../auth/AuthProvider";
import { OrganizationProvider, useOrganizationContext } from "../../organization/OrganizationProvider";
import { useMyInvitations } from "../../features/organizations";
import { InvitationStatus } from "../../types/api";
import { faNum, fullName } from "../../lib/utils";
import { BrandMark } from "../brand/BrandMark";
import { Avatar } from "../ui/Badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/DropdownMenu";

const navigation = [
  { to: "/", label: "داشبورد", icon: LayoutDashboard, end: true },
  { to: "/tasks", label: "تسک‌های من", icon: ListTodo, end: false },
  { to: "/projects", label: "پروژه‌ها", icon: FolderKanban, end: false },
  { to: "/organizations", label: "سازمان‌ها", icon: Building2, end: false },
  { to: "/invitations", label: "دعوت‌ها", icon: Mail, end: false },
];

function SidebarNav({ onNavigate, pendingInvites }: { onNavigate?: () => void; pendingInvites: number }) {
  return (
    <nav className="space-y-1" aria-label="اصلی">
      {navigation.map((item) => {
        const Icon = item.icon;
        const badge = item.to === "/invitations" ? pendingInvites : 0;
        return (
          <NavLink key={item.to} to={item.to} end={item.end} onClick={onNavigate} className="relative block">
            {({ isActive }) => (
              <span className="nav-item" data-active={isActive}>
                {isActive ? <span className="absolute inset-y-2 start-0 w-0.5 rounded-full bg-brand" /> : null}
                <Icon className="size-4 shrink-0" aria-hidden />
                <span className="flex-1">{item.label}</span>
                {badge > 0 ? (
                  <span className="rounded-md bg-brand/20 px-1.5 py-0.5 text-[10px] text-brand-bright tabular-nums">
                    {faNum(badge)}
                  </span>
                ) : null}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}

function WorkspaceSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { organizations, activeOrg, setActiveOrgId } = useOrganizationContext();
  const invitations = useMyInvitations();
  const pendingInvites =
    invitations.data?.filter((item) => item.status === InvitationStatus.Pending).length ?? 0;

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-2 pb-6">
        <BrandMark size="sm" />
        <div>
          <p className="text-[15px] font-semibold tracking-tight">مدار</p>
          <p className="text-[11px] text-faint">فضای کار</p>
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger className="mb-6 flex w-full items-center gap-3 rounded-xl border border-line bg-elevated/50 px-3 py-2.5 text-start transition hover:border-line-strong">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand/12 text-brand-bright">
            <Building2 className="size-4" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-medium text-ink">
              {activeOrg?.orgName ?? "بدون سازمان"}
            </span>
            <span className="block truncate text-[11px] text-faint" dir="ltr">
              {activeOrg?.orgCode ?? "یک فضای کار بسازید"}
            </span>
          </span>
          <ChevronDown className="size-4 shrink-0 text-faint" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-64" align="start">
          {organizations.length === 0 ? (
            <DropdownMenuItem onSelect={() => navigate("/organizations")}>ساخت سازمان</DropdownMenuItem>
          ) : (
            organizations.map((org) => (
              <DropdownMenuItem key={org.id} onSelect={() => setActiveOrgId(org.id)}>
                <span className="min-w-0 flex-1 truncate">{org.orgName}</span>
                {org.id === activeOrg?.id ? <Check className="size-3.5 text-brand-bright" aria-hidden /> : null}
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <SidebarNav onNavigate={onNavigate} pendingInvites={pendingInvites} />

      <div className="mt-auto pt-6">
        <NavLink to="/settings" onClick={onNavigate} className="relative mb-3 block">
          {({ isActive }) => (
            <span className="nav-item" data-active={isActive}>
              <Settings className="size-4" aria-hidden />
              تنظیمات حساب
            </span>
          )}
        </NavLink>

        {user ? (
          <div className="flex items-center gap-3 rounded-xl border border-line/80 bg-elevated/40 px-3 py-2.5">
            <Avatar firstName={user.firstName} lastName={user.lastName} seed={user.id} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-ink">{fullName(user)}</p>
              <p className="truncate text-[11px] text-faint" dir="ltr">
                {user.mobileNumber}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="grid size-8 place-items-center rounded-lg text-faint transition hover:bg-raised hover:text-ink"
              aria-label="خروج"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ShellFrame() {
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const { activeOrg } = useOrganizationContext();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    const menuButton = menuButtonRef.current;
    document.body.style.overflow = "hidden";
    menuCloseRef.current?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      menuButton?.focus();
    };
  }, [menuOpen]);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:start-3 focus:z-50 focus:rounded-lg focus:bg-elevated focus:px-3 focus:py-2"
      >
        رفتن به محتوا
      </a>

      <aside
        className="sticky top-0 hidden h-screen border-e border-white/[0.05] bg-surface/70 px-4 py-5 backdrop-blur-xl lg:block"
        inert={menuOpen || undefined}
      >
        <WorkspaceSidebar />
      </aside>

      <div className="flex min-w-0 flex-col" inert={menuOpen || undefined}>
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-white/[0.05] bg-canvas/80 px-4 backdrop-blur-xl lg:px-8">
          <button
            ref={menuButtonRef}
            type="button"
            className="grid size-9 place-items-center rounded-xl border border-line text-muted lg:hidden"
            onClick={() => setMenuOpen(true)}
            aria-label="باز کردن منو"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
          >
            <Menu className="size-4" />
          </button>
          <div className="min-w-0">
            <p className="text-[11px] text-faint">مدار</p>
            <p className="truncate text-[13px] font-medium text-ink">{activeOrg?.orgName ?? "فضای کار"}</p>
          </div>
        </header>

        <main id="main" className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-6 lg:px-8 lg:py-8">
          <motion.div
            key={location.pathname}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <ViewErrorBoundary key={location.pathname}>
              <Outlet />
            </ViewErrorBoundary>
          </motion.div>
        </main>
      </div>

      {menuOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            aria-label="بستن منو"
            onClick={() => setMenuOpen(false)}
          />
          <aside
            id="mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label="منوی اصلی"
            className="absolute inset-y-0 start-0 w-[min(100%,280px)] border-e border-line bg-surface px-4 py-5 shadow-float"
          >
            <button
              ref={menuCloseRef}
              type="button"
              className="absolute end-3 top-4 grid size-8 place-items-center rounded-lg text-faint hover:text-ink"
              onClick={() => setMenuOpen(false)}
              aria-label="بستن"
            >
              <X className="size-4" />
            </button>
            <WorkspaceSidebar onNavigate={() => setMenuOpen(false)} />
          </aside>
        </div>
      ) : null}
    </div>
  );
}

export function WorkspaceLayout() {
  return (
    <OrganizationProvider>
      <ShellFrame />
    </OrganizationProvider>
  );
}

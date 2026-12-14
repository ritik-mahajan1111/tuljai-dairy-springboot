import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  FaBars,
  FaBook,
  FaChevronDown,
  FaHome,
  FaMoneyBillWave,
  FaSignOutAlt,
  FaTimes,
  FaTint,
  FaUserCircle,
  FaUserPlus,
  FaUsers,
  FaGlobeAsia,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { LANGUAGES, useLanguage } from "../../i18n/LanguageContext";
import { Avatar, Select } from "../ui";
import InstallButton from "../../pwa/InstallButton";
import { useOnline } from "../../pwa/install";

const NAV = [
  { to: "/dashboard", key: "dashboard", icon: <FaHome /> },
  { to: "/customers", key: "customers", icon: <FaUsers />, end: true },
  { to: "/customers/add", key: "addCustomer", icon: <FaUserPlus /> },
  { to: "/milk", key: "milkEntry", icon: <FaTint /> },
  { to: "/payments", key: "payments", icon: <FaMoneyBillWave /> },
  { to: "/statement", key: "statement", icon: <FaBook /> },
];

const TITLES = {
  "/dashboard": "dashboard",
  "/customers": "customers",
  "/customers/add": "addCustomer",
  "/milk": "milkEntry",
  "/payments": "payments",
  "/statement": "statement",
  "/profile": "profile",
};

export const LanguageSelect = ({ className = "lang-select" }) => {
  const { language, setLanguage } = useLanguage();
  return (
    <div className={className}>
      <Select
        size="sm"
        value={language}
        onChange={setLanguage}
        icon={<FaGlobeAsia />}
        align="right"
        options={LANGUAGES}
      />
    </div>
  );
};

const UserMenu = () => {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handler = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const go = (path) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <div className="dropdown" ref={ref}>
      <button
        type="button"
        className={`user-menu-trigger ${open ? "open" : ""}`}
        onClick={() => setOpen((o) => !o)}
      >
        <Avatar name={user?.fullName || "Owner"} size="sm" />
        <span className="who">
          <strong>{user?.fullName || t("owner")}</strong>
          <small>{user?.dairyName || "Tuljai Dairy"}</small>
        </span>
        <FaChevronDown size={11} className="muted" />
      </button>

      {open && (
        <div className="dropdown-menu">
          <button type="button" className="dropdown-item" onClick={() => go("/profile")}>
            <FaUserCircle /> {t("myProfile")}
          </button>
          <div className="dropdown-divider" />
          <button
            type="button"
            className="dropdown-item danger"
            onClick={() => {
              logout();
              navigate("/", { replace: true });
            }}
          >
            <FaSignOutAlt /> {t("logout")}
          </button>
        </div>
      )}
    </div>
  );
};

const AppLayout = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const online = useOnline();

  useEffect(() => {
    setSidebarOpen(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  const titleKey =
    TITLES[location.pathname] ||
    (location.pathname.startsWith("/customers/edit")
      ? "editCustomer"
      : location.pathname.startsWith("/customers/")
      ? "customerDetails"
      : "dashboard");

  return (
    <div className="app">
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="brand">
          <img className="brand-logo" src="/icons/pwa-192.png" alt="Tuljai Dairy" />
          <div>
            <div className="brand-name">Tuljai Dairy</div>
            <div className="brand-sub">{t("managementSystem")}</div>
          </div>
          <button
            type="button"
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <FaTimes />
          </button>
        </div>

        <div className="nav-section">{t("menu")}</div>
        <nav className="nav">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.icon}
              <span>{t(item.key)}</span>
            </NavLink>
          ))}
        </nav>

        <div className="nav-section">{t("account")}</div>
        <nav className="nav">
          <NavLink to="/profile">
            <FaUserCircle />
            <span>{t("profile")}</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-card">
            <strong>{user?.dairyName || "Tuljai Dairy"}</strong>
            {t("sidebarTagline")}
          </div>
          <InstallButton />
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <button
            type="button"
            className="btn btn-outline btn-icon topbar-menu"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <FaBars />
          </button>

          <div className="topbar-title">
            {t(titleKey)}
            <small>{t("dairyDashboard")}</small>
          </div>

          <div className="topbar-right">
            <LanguageSelect />
            <UserMenu />
          </div>
        </header>

        {!online && <div className="offline-bar">⚠️ {t("offlineNotice")}</div>}

        <main className="app-content" key={location.pathname}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;

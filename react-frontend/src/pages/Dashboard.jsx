import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaArrowRight,
  FaBook,
  FaExchangeAlt,
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaPhoneAlt,
  FaTint,
  FaUserPlus,
  FaUsers,
  FaWallet,
} from "react-icons/fa";
import toast from "react-hot-toast";
import { Avatar, Button, CardTitle, EmptyState, PageLoader, SearchBox, StatCard } from "../components/ui";
import { BalancePill, LedgerTable } from "../components/forms/shared";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../i18n/LanguageContext";
import { getCustomers, getDashboard } from "../services/dairyService";
import { errorMessage } from "../services/api";
import { formatLongDate, formatMoney, formatQty } from "../utils/format";
import { translateCustomerName } from "../utils/nameTranslator";

const greetingKey = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "goodMorning";
  if (hour < 17) return "goodAfternoon";
  return "goodEvening";
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [dashboard, setDashboard] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDashboard(), getCustomers()])
      .then(([dash, list]) => {
        setDashboard(dash.dashboard);
        setCustomers(list.customers || []);
      })
      .catch((error) => toast.error(errorMessage(error)))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) =>
      [c.fullName, c.hindiName, c.mobile, c.village, c.customerCode, translateCustomerName(c.fullName, language)]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q))
    );
  }, [customers, search, language]);

  if (loading) return <PageLoader text={t("loadingDashboard")} />;

  const quickActions = [
    { to: "/customers/add", icon: <FaUserPlus />, label: t("addCustomer"), tone: "" },
    { to: "/milk", icon: <FaTint />, label: t("milkEntry"), tone: "info" },
    { to: "/payments", icon: <FaMoneyBillWave />, label: t("payments"), tone: "success" },
    { to: "/statement", icon: <FaBook />, label: t("statement"), tone: "violet" },
  ];

  return (
    <div className="stack" style={{ gap: 24 }}>
      {/* Hero */}
      <section className="hero">
        <div>
          <span className="hero-date">{formatLongDate(new Date(), language)}</span>
          <h1>
            {t(greetingKey())}, {user?.fullName?.split(" ")[0] || t("owner")} 👋
          </h1>
          <p>{t("manageCustomersDaily")}</p>
        </div>
        <div className="hero-actions">
          {quickActions.map((a) => (
            <Link key={a.to} to={a.to} className="quick-action">
              <span className={`icon-chip ${a.tone}`}>{a.icon}</span>
              <span>{a.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Stats */}
      {dashboard && (
        <div className="grid grid-4">
          <StatCard color="blue" icon={<FaUsers />} label={t("totalCustomers")} value={dashboard.totalCustomers} sub={t("activeCustomers")} />
          <StatCard color="cyan" icon={<FaTint />} label={t("todaysMilk")} value={`${formatQty(dashboard.todayMilk)} L`} sub={t("today")} />
          <StatCard color="green" icon={<FaMoneyBillWave />} label={t("todaysPayments")} value={formatMoney(dashboard.todayPayments)} sub={t("received")} />
          <StatCard color="rose" icon={<FaWallet />} label={t("outstanding")} value={formatMoney(dashboard.outstanding, { sign: true })} sub={t("totalDue")} />
        </div>
      )}

      {/* Customers */}
      <div className="card">
        <div className="card-header">
          <CardTitle icon={<FaUsers />} title={t("myCustomers")} subtitle={t("selectCustomer")} />
          <Button variant="primary" icon={<FaUserPlus />} onClick={() => navigate("/customers/add")}>
            {t("addCustomer")}
          </Button>
        </div>
        <div className="card-body">
          <SearchBox value={search} onChange={setSearch} placeholder={t("searchCustomerPlaceholder")} />

          {filtered.length === 0 ? (
            <EmptyState
              icon={<FaUsers />}
              title={t("noCustomers")}
              text={search ? t("tryAnotherSearch") : t("addFirstCustomer")}
            />
          ) : (
            <div className="customer-grid mt-3">
              {filtered.slice(0, 9).map((c) => (
                <button type="button" key={c.id} className="customer-tile" onClick={() => navigate(`/customers/${c.id}`)}>
                  <div className="row">
                    <Avatar name={c.fullName} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="customer-name">{translateCustomerName(c.fullName, language)}</div>
                      <div className="xs muted">{c.customerCode}</div>
                    </div>
                    <FaArrowRight className="tile-arrow" />
                  </div>
                  <div className="tile-meta">
                    <span><FaPhoneAlt /> {c.mobile}</span>
                    <span><FaMapMarkerAlt /> {c.village || "-"}</span>
                  </div>
                  <BalancePill value={c.currentBalance} />
                </button>
              ))}
            </div>
          )}

          {filtered.length > 9 && (
            <div className="text-right mt-3">
              <Link to="/customers" className="btn btn-soft">
                {t("viewAllCustomers")} ({filtered.length}) <FaArrowRight />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Recent transactions */}
      <div className="card">
        <div className="card-header">
          <CardTitle icon={<FaExchangeAlt />} tone="violet" title={t("recentTransactions")} subtitle={t("recentTransactionsHint")} />
        </div>
        {dashboard?.recentTransactions?.length ? (
          <LedgerTable rows={dashboard.recentTransactions} showCustomer />
        ) : (
          <EmptyState icon={<FaExchangeAlt />} title={t("noTransactions")} />
        )}
      </div>
    </div>
  );
};

export default Dashboard;

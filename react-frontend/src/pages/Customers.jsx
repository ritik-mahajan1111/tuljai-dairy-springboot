import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FaEdit,
  FaExternalLinkAlt,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaSortAmountDown,
  FaTrashAlt,
  FaUserPlus,
  FaUsers,
} from "react-icons/fa";
import { Avatar, Badge, Button, EmptyState, PageHeader, PageLoader, SearchBox, Select } from "../components/ui";
import { useConfirm } from "../components/ui/ConfirmProvider";
import { BalancePill, useLabels } from "../components/forms/shared";
import { useLanguage } from "../i18n/LanguageContext";
import { deleteCustomer, getCustomers } from "../services/dairyService";
import { errorMessage } from "../services/api";
import { toNumber } from "../utils/format";
import { translateCustomerName } from "../utils/nameTranslator";

const Customers = () => {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const labels = useLabels();
  const { t, language } = useLanguage();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");

  const load = async () => {
    try {
      const data = await getCustomers();
      setCustomers(data.customers || []);
    } catch (error) {
      toast.error(errorMessage(error, t("unableToLoadCustomers")));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = useMemo(
    () => ({
      all: customers.length,
      due: customers.filter((c) => toNumber(c.currentBalance) > 0).length,
      advance: customers.filter((c) => toNumber(c.currentBalance) < 0).length,
      settled: customers.filter((c) => toNumber(c.currentBalance) === 0).length,
    }),
    [customers]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = customers.filter((c) => {
      const balance = toNumber(c.currentBalance);
      if (filter === "due" && !(balance > 0)) return false;
      if (filter === "advance" && !(balance < 0)) return false;
      if (filter === "settled" && balance !== 0) return false;
      if (!q) return true;
      return [c.fullName, c.hindiName, c.mobile, c.village, c.customerCode, translateCustomerName(c.fullName, language)]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q));
    });

    const sorted = [...list];
    if (sort === "name") sorted.sort((a, b) => a.fullName.localeCompare(b.fullName));
    if (sort === "due") sorted.sort((a, b) => toNumber(b.currentBalance) - toNumber(a.currentBalance));
    if (sort === "code") sorted.sort((a, b) => (a.customerCode || "").localeCompare(b.customerCode || ""));
    return sorted;
  }, [customers, search, filter, sort, language]);

  const remove = async (customer) => {
    const ok = await confirm({
      title: t("deleteCustomerTitle"),
      message: `${translateCustomerName(customer.fullName, language)} — ${t("deleteCustomerConfirm")}`,
    });
    if (!ok) return;
    try {
      await deleteCustomer(customer.id);
      toast.success(t("customerDeleted"));
      setCustomers((list) => list.filter((c) => c.id !== customer.id));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  if (loading) return <PageLoader text={t("loading")} />;

  const filters = [
    { key: "all", label: t("all") },
    { key: "due", label: t("due") },
    { key: "advance", label: t("advance") },
    { key: "settled", label: t("settled") },
  ];

  return (
    <>
      <PageHeader
        title={t("customers")}
        subtitle={t("customersCount", { count: customers.length })}
        actions={
          <Button variant="primary" icon={<FaUserPlus />} onClick={() => navigate("/customers/add")}>
            {t("addCustomer")}
          </Button>
        }
      />

      <div className="card mb-4">
        <div className="card-body stack" style={{ gap: 14 }}>
          <div className="toolbar">
            <SearchBox value={search} onChange={setSearch} placeholder={t("searchCustomerPlaceholder")} />
            <div className="toolbar-sort">
              <Select
                value={sort}
                onChange={setSort}
                icon={<FaSortAmountDown />}
                align="right"
                options={[
                  { value: "newest", label: t("sortNewest") },
                  { value: "name", label: t("sortName") },
                  { value: "due", label: t("sortDue") },
                  { value: "code", label: t("sortCode") },
                ]}
              />
            </div>
          </div>
          <div className="chips">
            {filters.map((f) => (
              <button
                type="button"
                key={f.key}
                className={`chip ${filter === f.key ? "active" : ""}`}
                onClick={() => setFilter(f.key)}
              >
                {f.label} <span className="count">{counts[f.key]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<FaUsers />}
            title={t("noCustomers")}
            text={search || filter !== "all" ? t("tryAnotherSearch") : t("addFirstCustomer")}
            action={
              !search && filter === "all" && (
                <Button variant="primary" icon={<FaUserPlus />} onClick={() => navigate("/customers/add")}>
                  {t("addCustomer")}
                </Button>
              )
            }
          />
        </div>
      ) : (
        <div className="customer-cards">
          {visible.map((c) => (
            <div key={c.id} className="card customer-card">
              <div className="row" style={{ alignItems: "flex-start" }}>
                <Avatar name={c.fullName} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="customer-name">{translateCustomerName(c.fullName, language)}</div>
                  <div className="row xs muted" style={{ gap: 6, marginTop: 2, flexWrap: "wrap" }}>
                    <Badge tone="primary">{c.customerCode}</Badge>
                    <Badge>{labels.milkType(c.milkType)}</Badge>
                  </div>
                </div>
                <BalancePill value={c.currentBalance} />
              </div>

              <div className="customer-info">
                <a href={`tel:${c.mobile}`} className="info-tile">
                  <FaPhoneAlt />
                  <div>
                    <small>{t("mobile")}</small>
                    <strong>{c.mobile}</strong>
                  </div>
                </a>
                <div className="info-tile">
                  <FaMapMarkerAlt />
                  <div>
                    <small>{t("village")}</small>
                    <strong>{c.village || "-"}</strong>
                  </div>
                </div>
              </div>

              <div className="customer-actions">
                <Button variant="primary" icon={<FaExternalLinkAlt />} onClick={() => navigate(`/customers/${c.id}`)}>
                  {t("openCustomer")}
                </Button>
                <Link to={`/customers/edit/${c.id}`} className="btn btn-soft btn-icon" title={t("edit")} aria-label={t("edit")}>
                  <FaEdit />
                </Link>
                <Button variant="soft-danger" icon={<FaTrashAlt />} onClick={() => remove(c)} title={t("delete")} aria-label={t("delete")} />
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default Customers;

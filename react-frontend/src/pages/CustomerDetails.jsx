import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FaArrowLeft,
  FaBook,
  FaEdit,
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaMoon,
  FaPhoneAlt,
  FaPrint,
  FaRupeeSign,
  FaStickyNote,
  FaSun,
  FaTint,
  FaTrashAlt,
  FaWallet,
} from "react-icons/fa";
import { Avatar, Badge, Button, EmptyState, Modal, PageLoader, StatCard } from "../components/ui";
import { useConfirm } from "../components/ui/ConfirmProvider";
import MilkForm from "../components/forms/MilkForm";
import PaymentForm from "../components/forms/PaymentForm";
import { LedgerTable, useLabels } from "../components/forms/shared";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../i18n/LanguageContext";
import {
  addMilk,
  addPayment,
  deleteMilk,
  deletePayment,
  getCustomerDetails,
  updateMilk,
  updatePayment,
} from "../services/dairyService";
import { errorMessage } from "../services/api";
import { balanceInfo, formatDate, formatMoney, formatQty } from "../utils/format";
import { translateCustomerName } from "../utils/nameTranslator";

const CustomerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const labels = useLabels();
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("milk");
  const [saving, setSaving] = useState(false);
  // modal: { kind: "milk" | "payment", entry?: existing row }
  const [modal, setModal] = useState(null);

  const load = useCallback(async () => {
    try {
      const result = await getCustomerDetails(id);
      setData(result);
    } catch (error) {
      toast.error(errorMessage(error, t("unableToLoadCustomer")));
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [id, t]);

  useEffect(() => {
    load();
  }, [load]);

  // ---------- Save handlers (return true on success so forms can reset) ----------
  const run = async (action, successKey) => {
    try {
      setSaving(true);
      await action();
      toast.success(t(successKey));
      setModal(null);
      await load();
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const saveMilk = (payload) =>
    modal?.entry
      ? run(() => updateMilk(modal.entry.id, payload), "milkUpdated")
      : run(() => addMilk(payload), "milkEntryAdded");

  const savePayment = (payload) =>
    modal?.entry
      ? run(() => updatePayment(modal.entry.id, payload), "paymentUpdated")
      : run(() => addPayment(payload), "paymentSaved");

  const removeMilk = async (entry) => {
    const ok = await confirm({
      title: t("deleteMilkTitle"),
      message: `${formatDate(entry.entryDate, language)} · ${labels.session(entry.session)} · ${formatQty(entry.quantity)} L`,
    });
    if (ok) run(() => deleteMilk(entry.id), "milkDeleted");
  };

  const removePayment = async (entry) => {
    const ok = await confirm({
      title: t("deletePaymentTitle"),
      message: `${formatDate(entry.transactionDate, language)} · ${formatMoney(entry.debit)}`,
    });
    if (ok) run(() => deletePayment(entry.id), "paymentDeleted");
  };

  if (loading) return <PageLoader text={t("loadingCustomer")} />;

  if (!data?.customer) {
    return (
      <div className="card">
        <EmptyState
          icon="🔍"
          title={t("customerNotFound")}
          action={
            <Button variant="primary" onClick={() => navigate("/customers")}>
              {t("backToCustomers")}
            </Button>
          }
        />
      </div>
    );
  }

  const { customer, summary = {}, milkHistory = [], paymentHistory = [], statement = [] } = data;
  const name = translateCustomerName(customer.fullName, language);
  const balance = balanceInfo(summary.currentBalance);
  const balanceColor = balance.tone === "danger" ? "rose" : balance.tone === "success" ? "green" : "violet";

  const tabs = [
    { key: "milk", label: t("milkHistory"), icon: <FaTint />, count: milkHistory.length },
    { key: "payments", label: t("paymentHistory"), icon: <FaMoneyBillWave />, count: paymentHistory.length },
    { key: "statement", label: t("statement"), icon: <FaBook />, count: statement.length },
  ];

  return (
    <div className="stack" style={{ gap: 22 }}>
      {/* Print header */}
      <div className="print-only print-header">
        <h2>{user?.dairyName || "Tuljai Dairy"}</h2>
        <p>
          {t("customerStatement")} — {customer.fullName} ({customer.customerCode}) · {customer.mobile}
        </p>
        <p>{formatDate(new Date().toISOString(), language)}</p>
      </div>

      {/* Top bar */}
      <div className="row-between no-print">
        <Button variant="outline" icon={<FaArrowLeft />} onClick={() => navigate("/customers")}>
          {t("back")}
        </Button>
        <div className="row">
          <Button variant="soft" icon={<FaEdit />} onClick={() => navigate(`/customers/edit/${customer.id}`)}>
            {t("edit")}
          </Button>
          <Button variant="outline" icon={<FaPrint />} onClick={() => window.print()}>
            {t("print")}
          </Button>
        </div>
      </div>

      {/* Profile */}
      <div className="card profile-hero no-print">
        <div className="profile-hero-main">
          <Avatar name={customer.fullName} size="lg" />
          <div style={{ minWidth: 0 }}>
            <h2>{name}</h2>
            {name !== customer.fullName && <div className="muted small">{customer.fullName}</div>}
            <div className="row mt-2" style={{ gap: 6, flexWrap: "wrap" }}>
              <Badge tone="primary">{customer.customerCode}</Badge>
              <Badge tone="info">🥛 {labels.milkType(customer.milkType)}</Badge>
              <Badge tone="warning">
                {customer.shift === "Evening" ? <FaMoon /> : <FaSun />} {labels.shift(customer.shift)}
              </Badge>
            </div>
          </div>
        </div>
        <div className="profile-hero-info">
          <a href={`tel:${customer.mobile}`} className="info-tile">
            <FaPhoneAlt />
            <div>
              <small>{t("mobile")}</small>
              <strong>{customer.mobile}</strong>
            </div>
          </a>
          <div className="info-tile">
            <FaMapMarkerAlt />
            <div>
              <small>{t("address")}</small>
              <strong>{[customer.village, customer.address].filter(Boolean).join(", ") || "-"}</strong>
            </div>
          </div>
          {customer.notes && (
            <div className="info-tile">
              <FaStickyNote />
              <div>
                <small>{t("notes")}</small>
                <strong>{customer.notes}</strong>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-4">
        <StatCard
          color={balanceColor}
          icon={<FaWallet />}
          label={t("balance")}
          value={formatMoney(Math.abs(balance.number))}
          sub={t(balance.key === "due" ? "amountDue" : balance.key === "advance" ? "advanceCredit" : "settled")}
        />
        <StatCard
          color="cyan"
          icon={<FaTint />}
          label={t("totalMilk")}
          value={`${formatQty(summary.totalMilkQuantity)} L`}
          sub={formatMoney(summary.totalMilkAmount)}
        />
        <StatCard
          color="green"
          icon={<FaMoneyBillWave />}
          label={t("payments")}
          value={formatMoney(summary.totalPayments)}
          sub={t("entriesCount", { count: summary.totalPaymentEntries || 0 })}
        />
        <StatCard
          color="amber"
          icon={<FaRupeeSign />}
          label={t("milkRate")}
          value={`${formatMoney(customer.defaultRate)}`}
          sub={t("perLitre")}
        />
      </div>

      {/* Big actions */}
      <div className="grid grid-2 no-print">
        <button type="button" className="action-tile milk" onClick={() => setModal({ kind: "milk" })}>
          <span className="action-icon"><FaTint /></span>
          <span>
            <strong>{t("addMilk")}</strong>
            <small>{t("addMilkHint")}</small>
          </span>
        </button>
        <button type="button" className="action-tile pay" onClick={() => setModal({ kind: "payment" })}>
          <span className="action-icon"><FaMoneyBillWave /></span>
          <span>
            <strong>{t("addPayment")}</strong>
            <small>{t("addPaymentHint")}</small>
          </span>
        </button>
      </div>

      {/* Tabs */}
      <div className="tabs no-print">
        {tabs.map((item) => (
          <button
            type="button"
            key={item.key}
            className={`tab ${tab === item.key ? "active" : ""}`}
            onClick={() => setTab(item.key)}
          >
            {item.icon} {item.label} <span className="count">{item.count}</span>
          </button>
        ))}
      </div>

      {tab === "milk" && (
        <div className="card no-print">
          {milkHistory.length === 0 ? (
            <EmptyState icon={<FaTint />} title={t("noMilkEntries")} />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t("date")}</th>
                    <th>{t("session")}</th>
                    <th className="num">{t("qty")}</th>
                    <th className="num">{t("rate")}</th>
                    <th className="num">{t("amount")}</th>
                    <th>{t("remarks")}</th>
                    <th className="actions">{t("actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {milkHistory.map((m) => (
                    <tr key={m.id}>
                      <td className="nowrap">{formatDate(m.entryDate, language)}</td>
                      <td>
                        <Badge tone={m.session === "Morning" ? "warning" : "violet"}>
                          {m.session === "Morning" ? <FaSun /> : <FaMoon />} {labels.session(m.session)}
                        </Badge>
                      </td>
                      <td className="num semibold">{formatQty(m.quantity)} L</td>
                      <td className="num">{formatMoney(m.rate)}</td>
                      <td className="num bold text-primary">{formatMoney(m.amount)}</td>
                      <td className="muted">{m.remarks || "-"}</td>
                      <td className="actions">
                        <Button size="sm" variant="soft" icon={<FaEdit />} onClick={() => setModal({ kind: "milk", entry: m })} aria-label={t("edit")} />
                        <Button size="sm" variant="soft-danger" icon={<FaTrashAlt />} onClick={() => removeMilk(m)} aria-label={t("delete")} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "payments" && (
        <div className="card no-print">
          {paymentHistory.length === 0 ? (
            <EmptyState icon={<FaMoneyBillWave />} title={t("noPayments")} />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t("date")}</th>
                    <th className="num">{t("amount")}</th>
                    <th>{t("mode")}</th>
                    <th>{t("description")}</th>
                    <th className="actions">{t("actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {paymentHistory.map((p) => (
                    <tr key={p.id}>
                      <td className="nowrap">{formatDate(p.transactionDate, language)}</td>
                      <td className="num bold text-success">{formatMoney(p.debit)}</td>
                      <td>
                        <Badge tone="success">{labels.mode(p.paymentMode)}</Badge>
                      </td>
                      <td>{p.description || "-"}</td>
                      <td className="actions">
                        <Button size="sm" variant="soft" icon={<FaEdit />} onClick={() => setModal({ kind: "payment", entry: p })} aria-label={t("edit")} />
                        <Button size="sm" variant="soft-danger" icon={<FaTrashAlt />} onClick={() => removePayment(p)} aria-label={t("delete")} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Statement: visible in its tab, and always when printing */}
      <div className={`card ${tab === "statement" ? "" : "print-only"}`}>
        {statement.length === 0 ? (
          <EmptyState icon={<FaBook />} title={t("noTransactionsFound")} />
        ) : (
          <>
            <LedgerTable rows={statement} />
            <div className="statement-total">
              <span>{t("currentBalance")}</span>
              <strong className={balance.tone === "danger" ? "text-danger" : balance.tone === "success" ? "text-success" : ""}>
                {formatMoney(Math.abs(balance.number))} · {t(balance.key)}
              </strong>
            </div>
          </>
        )}
      </div>

      {/* Milk modal */}
      <Modal
        open={modal?.kind === "milk"}
        onClose={() => setModal(null)}
        icon={<FaTint />}
        tone="info"
        title={modal?.entry ? t("editMilkEntry") : `${t("addMilk")} · ${name}`}
      >
        {modal?.kind === "milk" && (
          <MilkForm
            key={modal.entry?.id || "new"}
            customer={customer}
            initial={modal.entry}
            onSubmit={saveMilk}
            submitting={saving}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>

      {/* Payment modal */}
      <Modal
        open={modal?.kind === "payment"}
        onClose={() => setModal(null)}
        icon={<FaMoneyBillWave />}
        tone="success"
        title={modal?.entry ? t("editPayment") : `${t("addPayment")} · ${name}`}
      >
        {modal?.kind === "payment" && (
          <PaymentForm
            key={modal.entry?.id || "new"}
            customer={customer}
            initial={modal.entry}
            onSubmit={savePayment}
            submitting={saving}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>
    </div>
  );
};

export default CustomerDetails;

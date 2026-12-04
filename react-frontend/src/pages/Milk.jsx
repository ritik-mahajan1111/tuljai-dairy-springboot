import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaHistory, FaMoon, FaSun, FaTint, FaTrashAlt, FaUser } from "react-icons/fa";
import MilkForm from "../components/forms/MilkForm";
import { useCustomerOptions, useLabels } from "../components/forms/shared";
import { Badge, Button, CardTitle, EmptyState, PageHeader, Select } from "../components/ui";
import { useConfirm } from "../components/ui/ConfirmProvider";
import { useLanguage } from "../i18n/LanguageContext";
import { addMilk, deleteMilk, getCustomers, getMilkHistory } from "../services/dairyService";
import { errorMessage } from "../services/api";
import { formatDate, formatMoney, formatQty } from "../utils/format";

const Milk = () => {
  const { t, language } = useLanguage();
  const confirm = useConfirm();
  const labels = useLabels();
  const [customers, setCustomers] = useState([]);
  const [selected, setSelected] = useState("");
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const options = useCustomerOptions(customers);

  const loadCustomers = () =>
    getCustomers()
      .then((data) => setCustomers(data.customers || []))
      .catch((error) => toast.error(errorMessage(error)));

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadHistory = async (customerId) => {
    setSelected(customerId);
    if (!customerId) return setHistory([]);
    try {
      setHistoryLoading(true);
      const data = await getMilkHistory(customerId);
      setHistory(data.history || []);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setHistoryLoading(false);
    }
  };

  const save = async (payload) => {
    try {
      setSaving(true);
      await addMilk(payload);
      toast.success(t("milkEntryAdded"));
      loadHistory(payload.customerId);
      loadCustomers();
      return true;
    } catch (error) {
      toast.error(errorMessage(error, t("unableToAddMilkEntry")));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const remove = async (entry) => {
    const ok = await confirm({
      title: t("deleteMilkTitle"),
      message: `${formatDate(entry.entryDate, language)} · ${labels.session(entry.session)} · ${formatQty(entry.quantity)} L`,
    });
    if (!ok) return;
    try {
      await deleteMilk(entry.id);
      toast.success(t("milkDeleted"));
      loadHistory(selected);
      loadCustomers();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const totalQty = history.reduce((sum, m) => sum + Number(m.quantity || 0), 0);
  const totalAmount = history.reduce((sum, m) => sum + Number(m.amount || 0), 0);

  return (
    <>
      <PageHeader title={t("milkEntry")} subtitle={t("milkPageHint")} />

      <div className="split">
        <div className="card">
          <div className="card-header">
            <CardTitle icon={<FaTint />} tone="info" title={t("addMilkEntry")} subtitle={t("addMilkHint")} />
          </div>
          <div className="card-body">
            <MilkForm customers={customers} onSubmit={save} submitting={saving} />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <CardTitle icon={<FaHistory />} tone="violet" title={t("milkHistory")} subtitle={t("selectCustomerToView")} />
          </div>
          <div className="card-body">
            <Select
              value={selected}
              onChange={loadHistory}
              options={options}
              placeholder={t("selectCustomerOption")}
              searchable
              searchPlaceholder={t("searchCustomer")}
              emptyText={t("noCustomers")}
              icon={<FaUser />}
            />

            {selected && history.length > 0 && (
              <div className="mini-stats mt-3">
                <div><small>{t("entries")}</small><strong>{history.length}</strong></div>
                <div><small>{t("totalMilk")}</small><strong>{formatQty(totalQty)} L</strong></div>
                <div><small>{t("amount")}</small><strong>{formatMoney(totalAmount)}</strong></div>
              </div>
            )}
          </div>

          {!selected ? (
            <EmptyState icon={<FaUser />} title={t("selectCustomerOption")} text={t("selectCustomerToView")} />
          ) : historyLoading ? (
            <div className="page-loader" style={{ minHeight: 160 }}><span className="spinner spinner-lg" /></div>
          ) : history.length === 0 ? (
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
                    <th className="actions" />
                  </tr>
                </thead>
                <tbody>
                  {history.map((m) => (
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
                      <td className="actions">
                        <Button size="sm" variant="soft-danger" icon={<FaTrashAlt />} onClick={() => remove(m)} aria-label={t("delete")} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Milk;

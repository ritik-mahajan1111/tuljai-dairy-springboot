import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaHistory, FaMoneyBillWave, FaTrashAlt, FaUser } from "react-icons/fa";
import PaymentForm from "../components/forms/PaymentForm";
import { useCustomerOptions, useLabels } from "../components/forms/shared";
import { Badge, Button, CardTitle, EmptyState, PageHeader, Select } from "../components/ui";
import { useConfirm } from "../components/ui/ConfirmProvider";
import { useLanguage } from "../i18n/LanguageContext";
import { addPayment, deletePayment, getCustomers, getPaymentHistory } from "../services/dairyService";
import { errorMessage } from "../services/api";
import { formatDate, formatMoney } from "../utils/format";

const Payments = () => {
  const { t, language } = useLanguage();
  const confirm = useConfirm();
  const labels = useLabels();
  const [customers, setCustomers] = useState([]);
  const [selected, setSelected] = useState("");
  const [payments, setPayments] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const options = useCustomerOptions(customers);

  const loadCustomers = () =>
    getCustomers()
      .then((data) => setCustomers(data.customers || []))
      .catch((error) => toast.error(errorMessage(error)));

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadPayments = async (customerId) => {
    setSelected(customerId);
    if (!customerId) return setPayments([]);
    try {
      setHistoryLoading(true);
      const data = await getPaymentHistory(customerId);
      setPayments(data.payments || []);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setHistoryLoading(false);
    }
  };

  const save = async (payload) => {
    try {
      setSaving(true);
      await addPayment(payload);
      toast.success(t("paymentSaved"));
      loadPayments(payload.customerId);
      await loadCustomers();
      setFormKey((k) => k + 1);
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const remove = async (entry) => {
    const ok = await confirm({
      title: t("deletePaymentTitle"),
      message: `${formatDate(entry.transactionDate, language)} · ${formatMoney(entry.debit)}`,
    });
    if (!ok) return;
    try {
      await deletePayment(entry.id);
      toast.success(t("paymentDeleted"));
      loadPayments(selected);
      loadCustomers();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const total = payments.reduce((sum, p) => sum + Number(p.debit || 0), 0);

  return (
    <>
      <PageHeader title={t("payments")} subtitle={t("paymentPageHint")} />

      <div className="split">
        <div className="card">
          <div className="card-header">
            <CardTitle icon={<FaMoneyBillWave />} tone="success" title={t("addPayment")} subtitle={t("addPaymentHint")} />
          </div>
          <div className="card-body">
            <PaymentForm key={formKey} customers={customers} onSubmit={save} submitting={saving} />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <CardTitle icon={<FaHistory />} tone="violet" title={t("paymentHistory")} subtitle={t("selectCustomerToView")} />
          </div>
          <div className="card-body">
            <Select
              value={selected}
              onChange={loadPayments}
              options={options}
              placeholder={t("selectCustomerOption")}
              searchable
              searchPlaceholder={t("searchCustomer")}
              emptyText={t("noCustomers")}
              icon={<FaUser />}
            />
            {selected && payments.length > 0 && (
              <div className="mini-stats mt-3">
                <div><small>{t("entries")}</small><strong>{payments.length}</strong></div>
                <div><small>{t("totalReceived")}</small><strong className="text-success">{formatMoney(total)}</strong></div>
              </div>
            )}
          </div>

          {!selected ? (
            <EmptyState icon={<FaUser />} title={t("selectCustomerOption")} text={t("selectCustomerToView")} />
          ) : historyLoading ? (
            <div className="page-loader" style={{ minHeight: 160 }}><span className="spinner spinner-lg" /></div>
          ) : payments.length === 0 ? (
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
                    <th className="actions" />
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="nowrap">{formatDate(p.transactionDate, language)}</td>
                      <td className="num bold text-success">{formatMoney(p.debit)}</td>
                      <td><Badge tone="success">{labels.mode(p.paymentMode)}</Badge></td>
                      <td>{p.description || "-"}</td>
                      <td className="actions">
                        <Button size="sm" variant="soft-danger" icon={<FaTrashAlt />} onClick={() => remove(p)} aria-label={t("delete")} />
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

export default Payments;

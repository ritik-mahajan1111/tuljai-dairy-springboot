import { useState } from "react";
import toast from "react-hot-toast";
import {
  FaCalendarAlt,
  FaMobileAlt,
  FaMoneyBillWave,
  FaRupeeSign,
  FaStickyNote,
  FaUniversity,
  FaUser,
  FaWallet,
} from "react-icons/fa";
import { useLanguage } from "../../i18n/LanguageContext";
import { todayISO } from "../../utils/format";
import { Button, Field, Input, Segmented, Select } from "../ui";
import { BalanceText, useCustomerOptions } from "./shared";

/**
 * Add / edit payment.
 * - customers: list -> shows customer dropdown (Payments page)
 * - customer: fixed customer (Customer details page)
 * - initial: existing payment (ledger row) when editing
 */
const PaymentForm = ({ customers, customer, initial, onSubmit, onCancel, submitting }) => {
  const { t } = useLanguage();
  const customerOptions = useCustomerOptions(customers);

  const [form, setForm] = useState(() => ({
    customerId: initial?.customerId ?? customer?.id ?? "",
    paymentDate: initial?.transactionDate ?? todayISO(),
    amount: initial?.debit ?? "",
    paymentMode: initial?.paymentMode && initial.paymentMode !== "Opening" ? initial.paymentMode : "Cash",
    description: initial?.description ?? "",
  }));

  const set = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const selected = customer || customers?.find((c) => String(c.id) === String(form.customerId));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.customerId) return toast.error(t("selectCustomerFirst"));
    if (!(Number(form.amount) > 0)) return toast.error(t("enterValidAmount"));

    const ok = await onSubmit({
      customerId: Number(form.customerId),
      paymentDate: form.paymentDate,
      amount: Number(form.amount),
      paymentMode: form.paymentMode,
      description: form.description.trim() || "Payment Received",
    });

    if (ok && !initial) {
      setForm((prev) => ({ ...prev, amount: "", description: "" }));
    }
  };

  return (
    <form onSubmit={submit} className="grid grid-2">
      {customers && (
        <Field label={t("customer")} required className="span-full">
          <Select
            value={form.customerId}
            onChange={(v) => set("customerId", v)}
            options={customerOptions}
            placeholder={t("selectCustomerOption")}
            searchable
            searchPlaceholder={t("searchCustomer")}
            emptyText={t("noCustomers")}
            icon={<FaUser />}
          />
        </Field>
      )}

      {selected && !initial && (
        <div className="span-full balance-hint">
          <FaWallet />
          <span>{t("currentBalance")}:</span>
          <BalanceText value={selected.currentBalance} />
        </div>
      )}

      <Field label={t("paymentAmount")} required>
        <Input
          type="number"
          step="0.01"
          min="0"
          inputMode="decimal"
          icon={<FaRupeeSign />}
          placeholder="0.00"
          value={form.amount}
          onChange={(e) => set("amount", e.target.value)}
          autoFocus={!customers}
        />
      </Field>

      <Field label={t("date")} required>
        <Input
          type="date"
          icon={<FaCalendarAlt />}
          value={form.paymentDate}
          onChange={(e) => set("paymentDate", e.target.value)}
          required
        />
      </Field>

      <Field label={t("paymentMode")} className="span-full">
        <Segmented
          tone="success"
          value={form.paymentMode}
          onChange={(v) => set("paymentMode", v)}
          options={[
            { value: "Cash", label: t("cash"), icon: <FaMoneyBillWave /> },
            { value: "UPI", label: "UPI", icon: <FaMobileAlt /> },
            { value: "Bank", label: t("bank"), icon: <FaUniversity /> },
          ]}
        />
      </Field>

      <Field label={t("description")} className="span-full">
        <Input
          icon={<FaStickyNote />}
          placeholder={t("paymentReceived")}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
        />
      </Field>

      <div className="span-full row" style={{ justifyContent: "flex-end", flexWrap: "wrap" }}>
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            {t("cancel")}
          </Button>
        )}
        <Button type="submit" variant="success" icon={<FaMoneyBillWave />} loading={submitting}>
          {initial ? t("updatePayment") : t("savePayment")}
        </Button>
      </div>
    </form>
  );
};

export default PaymentForm;

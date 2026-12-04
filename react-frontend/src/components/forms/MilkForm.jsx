import { useState } from "react";
import toast from "react-hot-toast";
import { FaCalendarAlt, FaMoon, FaRupeeSign, FaStickyNote, FaSun, FaTint, FaUser } from "react-icons/fa";
import { useLanguage } from "../../i18n/LanguageContext";
import { formatMoney, todayISO } from "../../utils/format";
import { Button, Field, Input, Segmented, Select } from "../ui";
import { useCustomerOptions } from "./shared";

/**
 * Add / edit milk entry.
 * - customers: list -> shows customer dropdown (Milk page)
 * - customer: fixed customer (Customer details page)
 * - initial: existing entry when editing
 */
const MilkForm = ({ customers, customer, initial, onSubmit, onCancel, submitting }) => {
  const { t } = useLanguage();
  const customerOptions = useCustomerOptions(customers);

  const [form, setForm] = useState(() => ({
    customerId: initial?.customerId ?? customer?.id ?? "",
    entryDate: initial?.entryDate ?? todayISO(),
    session: initial?.session ?? (new Date().getHours() < 14 ? "Morning" : "Evening"),
    quantity: initial?.quantity ?? "",
    rate: initial?.rate ?? (Number(customer?.defaultRate) > 0 ? customer.defaultRate : ""),
    remarks: initial?.remarks ?? "",
  }));

  const set = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const chooseCustomer = (id) => {
    const selected = customers?.find((c) => String(c.id) === String(id));
    setForm((prev) => ({
      ...prev,
      customerId: id,
      rate: Number(selected?.defaultRate) > 0 ? selected.defaultRate : prev.rate,
    }));
  };

  const amount = Number(form.quantity || 0) * Number(form.rate || 0);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.customerId) return toast.error(t("selectCustomerFirst"));
    if (!(Number(form.quantity) > 0)) return toast.error(t("enterValidQuantity"));
    if (!(Number(form.rate) > 0)) return toast.error(t("enterValidRate"));

    const ok = await onSubmit({
      customerId: Number(form.customerId),
      entryDate: form.entryDate,
      session: form.session,
      quantity: Number(form.quantity),
      rate: Number(form.rate),
      remarks: form.remarks,
    });

    if (ok && !initial) {
      setForm((prev) => ({ ...prev, quantity: "", remarks: "" }));
    }
  };

  return (
    <form onSubmit={submit} className="grid grid-2">
      {customers && (
        <Field label={t("customer")} required className="span-full">
          <Select
            value={form.customerId}
            onChange={chooseCustomer}
            options={customerOptions}
            placeholder={t("selectCustomerOption")}
            searchable
            searchPlaceholder={t("searchCustomer")}
            emptyText={t("noCustomers")}
            icon={<FaUser />}
          />
        </Field>
      )}

      <Field label={t("date")} required>
        <Input
          type="date"
          icon={<FaCalendarAlt />}
          value={form.entryDate}
          onChange={(e) => set("entryDate", e.target.value)}
          required
        />
      </Field>

      <Field label={t("session")} required>
        <Segmented
          value={form.session}
          onChange={(v) => set("session", v)}
          options={[
            { value: "Morning", label: t("morning"), icon: <FaSun color="#f59e0b" /> },
            { value: "Evening", label: t("evening"), icon: <FaMoon color="#6366f1" /> },
          ]}
        />
      </Field>

      <Field label={t("quantityLiters")} required>
        <Input
          type="number"
          step="0.01"
          min="0"
          inputMode="decimal"
          icon={<FaTint />}
          suffix="L"
          placeholder="0.00"
          value={form.quantity}
          onChange={(e) => set("quantity", e.target.value)}
          autoFocus={!customers}
        />
      </Field>

      <Field label={t("ratePerLitre")} required>
        <Input
          type="number"
          step="0.01"
          min="0"
          inputMode="decimal"
          icon={<FaRupeeSign />}
          suffix="/L"
          placeholder="0.00"
          value={form.rate}
          onChange={(e) => set("rate", e.target.value)}
        />
      </Field>

      <Field label={t("remarks")}>
        <Input
          icon={<FaStickyNote />}
          placeholder={t("optional")}
          value={form.remarks}
          onChange={(e) => set("remarks", e.target.value)}
        />
      </Field>

      <Field label={t("totalAmount")}>
        <div className="input-readonly">{formatMoney(amount)}</div>
      </Field>

      <div className="span-full row" style={{ justifyContent: "flex-end", flexWrap: "wrap" }}>
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            {t("cancel")}
          </Button>
        )}
        <Button type="submit" variant="primary" icon={<FaTint />} loading={submitting}>
          {initial ? t("updateMilkEntry") : t("saveMilkEntry")}
        </Button>
      </div>
    </form>
  );
};

export default MilkForm;

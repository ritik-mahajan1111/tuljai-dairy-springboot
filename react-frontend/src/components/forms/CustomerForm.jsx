import { useState } from "react";
import toast from "react-hot-toast";
import {
  FaHome,
  FaLanguage,
  FaMapMarkerAlt,
  FaMoon,
  FaPhoneAlt,
  FaRupeeSign,
  FaSave,
  FaSun,
  FaSyncAlt,
  FaUser,
  FaWallet,
} from "react-icons/fa";
import { useLanguage } from "../../i18n/LanguageContext";
import { toDevanagari } from "../../utils/nameTranslator";
import { Button, CardTitle, Field, Input, Segmented, TextArea } from "../ui";

const CustomerForm = ({ initialData, onSubmit, submitText, submitting, onCancel }) => {
  const { t } = useLanguage();

  const [form, setForm] = useState(() => ({
    fullName: initialData?.fullName || "",
    mobile: initialData?.mobile || "",
    village: initialData?.village || "",
    address: initialData?.address || "",
    milkType: initialData?.milkType || "Cow",
    shift: initialData?.shift || "Both",
    defaultRate: initialData?.defaultRate ?? "",
    openingBalance: initialData?.openingBalance ?? "",
    notes: initialData?.notes || "",
  }));

  const set = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) return toast.error(t("nameRequired"));
    if (!/^[0-9]{10}$/.test(form.mobile.trim())) return toast.error(t("invalidMobile"));

    onSubmit({
      ...form,
      fullName: form.fullName.trim(),
      mobile: form.mobile.trim(),
      defaultRate: form.defaultRate === "" ? 0 : Number(form.defaultRate),
      openingBalance: form.openingBalance === "" ? 0 : Number(form.openingBalance),
    });
  };

  const hindiPreview = toDevanagari(form.fullName);

  return (
    <form onSubmit={submit} className="stack">
      {/* Basic details */}
      <div className="card">
        <div className="card-header">
          <CardTitle icon={<FaUser />} title={t("basicDetails")} subtitle={t("basicDetailsHint")} />
        </div>
        <div className="card-body grid grid-2">
          <Field label={t("customerName")} required>
            <Input
              icon={<FaUser />}
              value={form.fullName}
              onChange={(e) => set("fullName", e.target.value)}
              placeholder={t("enterCustomerName")}
              autoFocus
            />
            {hindiPreview && hindiPreview !== form.fullName.trim() && (
              <span className="name-preview">
                <FaLanguage /> {hindiPreview}
              </span>
            )}
          </Field>

          <Field label={t("mobileNumber")} required>
            <Input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              icon={<FaPhoneAlt />}
              value={form.mobile}
              onChange={(e) => set("mobile", e.target.value.replace(/\D/g, ""))}
              placeholder={t("enterMobile")}
            />
          </Field>

          <Field label={t("village")}>
            <Input
              icon={<FaMapMarkerAlt />}
              value={form.village}
              onChange={(e) => set("village", e.target.value)}
              placeholder={t("enterVillage")}
            />
          </Field>

          <Field label={t("address")}>
            <Input
              icon={<FaHome />}
              value={form.address}
              onChange={(e) => set("address", e.target.value)}
              placeholder={t("enterAddress")}
            />
          </Field>
        </div>
      </div>

      {/* Milk settings */}
      <div className="card">
        <div className="card-header">
          <CardTitle icon="🥛" tone="info" title={t("milkSettings")} subtitle={t("milkSettingsHint")} />
        </div>
        <div className="card-body grid grid-2">
          <Field label={t("milkType")}>
            <Segmented
              value={form.milkType}
              onChange={(v) => set("milkType", v)}
              options={[
                { value: "Cow", label: t("cow"), icon: <span>🐄</span> },
                { value: "Buffalo", label: t("buffalo"), icon: <span>🐃</span> },
                { value: "Mixed", label: t("mixed"), icon: <span>🔀</span> },
              ]}
            />
          </Field>

          <Field label={t("shift")}>
            <Segmented
              value={form.shift}
              onChange={(v) => set("shift", v)}
              options={[
                { value: "Morning", label: t("morning"), icon: <FaSun color="#f59e0b" /> },
                { value: "Evening", label: t("evening"), icon: <FaMoon color="#6366f1" /> },
                { value: "Both", label: t("bothShort"), icon: <FaSyncAlt /> },
              ]}
            />
          </Field>

          <Field label={t("defaultRate")} hint={t("defaultRateHint")}>
            <Input
              type="number"
              step="0.01"
              min="0"
              inputMode="decimal"
              icon={<FaRupeeSign />}
              suffix="/L"
              value={form.defaultRate}
              onChange={(e) => set("defaultRate", e.target.value)}
              placeholder="0.00"
            />
          </Field>

          <Field label={t("openingBalance")} hint={t("openingBalanceHint")}>
            <Input
              type="number"
              step="0.01"
              inputMode="decimal"
              icon={<FaWallet />}
              value={form.openingBalance}
              onChange={(e) => set("openingBalance", e.target.value)}
              placeholder="0.00"
            />
          </Field>

          <Field label={t("notes")} className="span-full">
            <TextArea
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              placeholder={t("optional")}
            />
          </Field>
        </div>
      </div>

      <div className="row form-actions">
        {onCancel && (
          <Button variant="outline" size="lg" onClick={onCancel}>
            {t("cancel")}
          </Button>
        )}
        <Button type="submit" variant="primary" size="lg" icon={<FaSave />} loading={submitting}>
          {submitText}
        </Button>
      </div>
    </form>
  );
};

export default CustomerForm;

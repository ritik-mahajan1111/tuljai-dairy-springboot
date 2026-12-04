import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FaArrowRight, FaEnvelope, FaLock, FaMapMarkerAlt, FaPhoneAlt, FaStore, FaUser } from "react-icons/fa";
import AuthShell from "./AuthShell";
import { Button, Field, Input, PasswordInput, TextArea } from "../components/ui";
import { useLanguage } from "../i18n/LanguageContext";
import { registerUser } from "../services/dairyService";
import { errorMessage } from "../services/api";

const EMPTY = {
  fullName: "",
  dairyName: "",
  mobile: "",
  email: "",
  password: "",
  confirmPassword: "",
  address: "",
};

const Register = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(EMPTY);

  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!/^[0-9]{10}$/.test(form.mobile)) return toast.error(t("invalidMobile"));
    if (form.password.length < 6) return toast.error(t("minimumPassword"));
    if (form.password !== form.confirmPassword) return toast.error(t("passwordsDontMatch"));

    try {
      setLoading(true);
      const data = await registerUser({
        fullName: form.fullName.trim(),
        dairyName: form.dairyName.trim(),
        mobile: form.mobile,
        email: form.email.trim() || null,
        password: form.password,
        address: form.address.trim(),
      });
      if (data.success) {
        toast.success(t("accountCreated"));
        setForm(EMPTY);
        navigate("/", { replace: true });
      }
    } catch (error) {
      toast.error(errorMessage(error, t("registrationFailed")));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell wide>
      <h2>{t("createDairyAccount")}</h2>
      <p className="sub">{t("registerAsOwner")}</p>

      <form onSubmit={submit} className="grid grid-2">
        <Field label={t("ownerName")} required>
          <Input icon={<FaUser />} placeholder={t("enterFullName")} value={form.fullName} onChange={set("fullName")} required />
        </Field>

        <Field label={t("dairyName")} required>
          <Input icon={<FaStore />} placeholder={t("enterDairyName")} value={form.dairyName} onChange={set("dairyName")} required />
        </Field>

        <Field label={t("mobileNumber")} required>
          <Input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            icon={<FaPhoneAlt />}
            placeholder={t("tenDigitMobile")}
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value.replace(/\D/g, "") })}
            required
          />
        </Field>

        <Field label={`${t("emailAddress")} (${t("optional")})`}>
          <Input type="email" icon={<FaEnvelope />} placeholder={t("enterEmail")} value={form.email} onChange={set("email")} />
        </Field>

        <Field label={t("password")} required>
          <PasswordInput icon={<FaLock />} placeholder={t("minimumPassword")} value={form.password} onChange={set("password")} required />
        </Field>

        <Field label={t("confirmPassword")} required>
          <PasswordInput
            icon={<FaLock />}
            placeholder={t("confirmNewPassword")}
            value={form.confirmPassword}
            onChange={set("confirmPassword")}
            required
          />
        </Field>

        <Field label={t("dairyAddress")} className="span-full">
          <div className="input-wrap has-icon">
            <span className="input-icon" style={{ top: 15, alignSelf: "flex-start" }}>
              <FaMapMarkerAlt />
            </span>
            <TextArea
              rows={2}
              style={{ paddingLeft: 42 }}
              placeholder={t("enterAddress")}
              value={form.address}
              onChange={set("address")}
            />
          </div>
        </Field>

        <div className="span-full">
          <Button type="submit" variant="primary" size="lg" block loading={loading}>
            {loading ? t("creatingAccount") : t("createDairyAccount")}
            {!loading && <FaArrowRight />}
          </Button>
        </div>
      </form>

      <p className="auth-switch">
        {t("alreadyHaveAccount")} <Link to="/">{t("login")}</Link>
      </p>
    </AuthShell>
  );
};

export default Register;

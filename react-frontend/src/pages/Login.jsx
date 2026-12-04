import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FaArrowRight, FaLock, FaMobileAlt } from "react-icons/fa";
import AuthShell from "./AuthShell";
import { Button, Field, Input, PasswordInput } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../i18n/LanguageContext";
import { loginUser } from "../services/dairyService";
import { errorMessage } from "../services/api";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ mobile: "", password: "" });

  const submit = async (e) => {
    e.preventDefault();
    if (loading) return;
    try {
      setLoading(true);
      const data = await loginUser({ mobile: form.mobile.trim(), password: form.password });
      if (!data?.token || !data?.user) throw new Error(t("loginFailed"));
      login(data.token, data.user);
      toast.success(t("loginSuccessful"));
      navigate("/dashboard", { replace: true });
    } catch (error) {
      toast.error(errorMessage(error, t("loginFailed")));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <h2>{t("welcomeBack")} 👋</h2>
      <p className="sub">{t("loginToAccount")}</p>

      <form onSubmit={submit} className="stack">
        <Field label={t("mobileNumber")} required>
          <Input
            type="tel"
            inputMode="numeric"
            icon={<FaMobileAlt />}
            placeholder={t("enterMobile")}
            maxLength={10}
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value.replace(/\D/g, "") })}
            autoComplete="username"
            required
            autoFocus
          />
        </Field>

        <Field label={t("password")} required>
          <PasswordInput
            icon={<FaLock />}
            placeholder={t("enterPassword")}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            autoComplete="current-password"
            required
          />
        </Field>

        <Button type="submit" variant="primary" size="lg" block loading={loading} className="mt-2">
          {loading ? t("signingIn") : t("loginDashboard")}
          {!loading && <FaArrowRight />}
        </Button>
      </form>

      <p className="auth-switch">
        {t("newToTuljai")} <Link to="/register">{t("createAccount")} →</Link>
      </p>
    </AuthShell>
  );
};

export default Login;

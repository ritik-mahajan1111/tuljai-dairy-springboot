import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaEnvelope, FaKey, FaLock, FaMapMarkerAlt, FaPhoneAlt, FaSave, FaShieldAlt, FaStore, FaUser } from "react-icons/fa";
import { Avatar, Badge, Button, CardTitle, Field, Input, PageHeader, PageLoader, PasswordInput } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../i18n/LanguageContext";
import { changePassword, getProfile, updateProfile } from "../services/dairyService";
import { errorMessage } from "../services/api";

const EMPTY_PASSWORD = { currentPassword: "", newPassword: "", confirmPassword: "" };

const Profile = () => {
  const { updateUser } = useAuth();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changing, setChanging] = useState(false);
  const [form, setForm] = useState({ fullName: "", dairyName: "", email: "", mobile: "", address: "" });
  const [passwords, setPasswords] = useState(EMPTY_PASSWORD);

  useEffect(() => {
    getProfile()
      .then((data) =>
        setForm({
          fullName: data.user?.fullName || "",
          dairyName: data.user?.dairyName || "",
          email: data.user?.email || "",
          mobile: data.user?.mobile || "",
          address: data.user?.address || "",
        })
      )
      .catch((error) => toast.error(errorMessage(error, t("unableToLoadProfile"))))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });
  const setPwd = (name) => (e) => setPasswords({ ...passwords, [name]: e.target.value });

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const data = await updateProfile({ ...form, email: form.email.trim() || null });
      if (data.user) updateUser(data.user);
      toast.success(t("profileUpdated"));
    } catch (error) {
      toast.error(errorMessage(error, t("unableToUpdateProfile")));
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 6) return toast.error(t("minimumPassword"));
    if (passwords.newPassword !== passwords.confirmPassword) return toast.error(t("passwordsDontMatch"));
    try {
      setChanging(true);
      await changePassword(passwords);
      toast.success(t("passwordChanged"));
      setPasswords(EMPTY_PASSWORD);
    } catch (error) {
      toast.error(errorMessage(error, t("unableToChangePassword")));
    } finally {
      setChanging(false);
    }
  };

  if (loading) return <PageLoader text={t("loadingProfile")} />;

  return (
    <>
      <PageHeader title={t("myProfile")} subtitle={t("manageOwnerAccount")} />

      <div className="profile-banner card mb-4">
        <Avatar name={form.fullName} size="lg" />
        <div>
          <h2>{form.fullName}</h2>
          <div className="muted">{form.dairyName}</div>
          <div className="row mt-2" style={{ gap: 6, flexWrap: "wrap" }}>
            <Badge tone="primary"><FaShieldAlt /> {t("ownerAccount")}</Badge>
            <Badge><FaPhoneAlt /> {form.mobile}</Badge>
          </div>
        </div>
      </div>

      <div className="split split-wide">
        <form className="card" onSubmit={saveProfile}>
          <div className="card-header">
            <CardTitle icon={<FaUser />} title={t("personalInformation")} subtitle={t("updateOwnerDetails")} />
          </div>
          <div className="card-body grid grid-2">
            <Field label={t("fullName")} required>
              <Input icon={<FaUser />} value={form.fullName} onChange={set("fullName")} placeholder={t("enterFullName")} required />
            </Field>
            <Field label={t("dairyName")}>
              <Input icon={<FaStore />} value={form.dairyName} onChange={set("dairyName")} placeholder={t("enterDairyName")} />
            </Field>
            <Field label={t("mobileNumber")} required>
              <Input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                icon={<FaPhoneAlt />}
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value.replace(/\D/g, "") })}
                required
              />
            </Field>
            <Field label={t("emailAddress")}>
              <Input type="email" icon={<FaEnvelope />} value={form.email} onChange={set("email")} placeholder={t("enterEmail")} />
            </Field>
            <Field label={t("address")} className="span-full">
              <Input icon={<FaMapMarkerAlt />} value={form.address} onChange={set("address")} placeholder={t("enterAddress")} />
            </Field>
            <div className="span-full text-right">
              <Button type="submit" variant="primary" icon={<FaSave />} loading={saving}>
                {saving ? t("saving") : t("saveChanges")}
              </Button>
            </div>
          </div>
        </form>

        <form className="card" onSubmit={savePassword}>
          <div className="card-header">
            <CardTitle icon={<FaKey />} tone="warning" title={t("changePassword")} subtitle={t("securityMessage")} />
          </div>
          <div className="card-body stack">
            <Field label={t("currentPassword")} required>
              <PasswordInput icon={<FaLock />} value={passwords.currentPassword} onChange={setPwd("currentPassword")} required />
            </Field>
            <Field label={t("newPassword")} required hint={t("minimumPassword")}>
              <PasswordInput icon={<FaLock />} value={passwords.newPassword} onChange={setPwd("newPassword")} required />
            </Field>
            <Field label={t("confirmPassword")} required>
              <PasswordInput icon={<FaLock />} value={passwords.confirmPassword} onChange={setPwd("confirmPassword")} required />
            </Field>
            <Button type="submit" variant="outline" icon={<FaKey />} loading={changing} block>
              {t("changePassword")}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
};

export default Profile;

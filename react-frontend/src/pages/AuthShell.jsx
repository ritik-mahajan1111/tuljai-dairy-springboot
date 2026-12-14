import { FaBook, FaTint, FaUsers } from "react-icons/fa";
import { useLanguage } from "../i18n/LanguageContext";
import { LanguageSelect } from "../components/layout/AppLayout";
import InstallButton from "../pwa/InstallButton";

/** Two-column layout shared by Login and Register. */
const AuthShell = ({ children, wide }) => {
  const { t } = useLanguage();

  const features = [
    { icon: <FaUsers />, title: t("featureCustomers"), text: t("featureCustomersText") },
    { icon: <FaTint />, title: t("featureMilk"), text: t("featureMilkText") },
    { icon: <FaBook />, title: t("featureStatement"), text: t("featureStatementText") },
  ];

  return (
    <div className="auth">
      <section className="auth-hero">
        <div className="brand">
          <img className="brand-logo" src="/icons/pwa-192.png" alt="Tuljai Dairy" />
          <div>
            <div className="brand-name">Tuljai Dairy</div>
            <div className="brand-sub">{t("managementSystem")}</div>
          </div>
        </div>

        <div className="auth-hero-body">
          <h1>
            {t("heroTitle")} <span>{t("heroHighlight")}</span>
          </h1>
          <p>{t("heroText")}</p>

          <div className="auth-features">
            {features.map((f) => (
              <div className="auth-feature" key={f.title}>
                <div className="icon">{f.icon}</div>
                <div>
                  {f.title}
                  <small>{f.text}</small>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="auth-hero-foot">© {new Date().getFullYear()} Tuljai Dairy · {t("secureDairy")}</div>
      </section>

      <section className="auth-panel">
        <div className="auth-panel-top">
          <div className="brand">
            <img className="brand-logo" src="/icons/pwa-192.png" alt="Tuljai Dairy" />
            <div className="brand-name">Tuljai Dairy</div>
          </div>
          <LanguageSelect />
        </div>
        <div className={`auth-card ${wide ? "wide" : ""}`}>{children}</div>
        <div className={`auth-install ${wide ? "wide" : ""}`}>
          <InstallButton />
        </div>
      </section>
    </div>
  );
};

export default AuthShell;

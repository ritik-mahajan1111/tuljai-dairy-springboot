import toast from "react-hot-toast";
import { FaDownload } from "react-icons/fa";
import { useLanguage } from "../i18n/LanguageContext";
import { useInstallPrompt } from "./install";

/** Shows "Install App" only when the browser allows installing (hidden once installed). */
const InstallButton = ({ className = "install-btn" }) => {
  const { t } = useLanguage();
  const { canInstall, ios, install } = useInstallPrompt();
  if (!canInstall) return null;

  const onClick = async () => {
    if (ios) {
      toast(t("installIosHint"), { icon: "📲", duration: 7000 });
      return;
    }
    if (await install()) toast.success(t("installDone"));
  };

  return (
    <button type="button" className={className} onClick={onClick}>
      <FaDownload /> {t("installApp")}
    </button>
  );
};

export default InstallButton;

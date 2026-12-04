import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FaArrowLeft } from "react-icons/fa";
import CustomerForm from "../components/forms/CustomerForm";
import { Button, PageHeader } from "../components/ui";
import { useLanguage } from "../i18n/LanguageContext";
import { addCustomer } from "../services/dairyService";
import { errorMessage } from "../services/api";

const AddCustomer = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [saving, setSaving] = useState(false);

  const save = async (form) => {
    try {
      setSaving(true);
      const data = await addCustomer(form);
      toast.success(t("customerAdded"));
      navigate(data.customer?.id ? `/customers/${data.customer.id}` : "/customers");
    } catch (error) {
      toast.error(errorMessage(error, t("unableToAddCustomer")));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="narrow">
      <PageHeader
        back={<Button variant="outline" icon={<FaArrowLeft />} onClick={() => navigate("/customers")} aria-label={t("back")} />}
        title={t("addCustomer")}
        subtitle={t("createNewCustomer")}
      />
      <CustomerForm
        onSubmit={save}
        submitting={saving}
        submitText={t("saveCustomer")}
        onCancel={() => navigate("/customers")}
      />
    </div>
  );
};

export default AddCustomer;

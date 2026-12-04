import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { FaArrowLeft } from "react-icons/fa";
import CustomerForm from "../components/forms/CustomerForm";
import { Button, PageHeader, PageLoader } from "../components/ui";
import { useLanguage } from "../i18n/LanguageContext";
import { getCustomerById, updateCustomer } from "../services/dairyService";
import { errorMessage } from "../services/api";

const EditCustomer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [customer, setCustomer] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getCustomerById(id)
      .then((data) => setCustomer(data.customer))
      .catch((error) => {
        toast.error(errorMessage(error));
        navigate("/customers");
      });
  }, [id, navigate]);

  const save = async (form) => {
    try {
      setSaving(true);
      await updateCustomer(id, form);
      toast.success(t("customerUpdated"));
      navigate(`/customers/${id}`);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (!customer) return <PageLoader text={t("loading")} />;

  return (
    <div className="narrow">
      <PageHeader
        back={<Button variant="outline" icon={<FaArrowLeft />} onClick={() => navigate(-1)} aria-label={t("back")} />}
        title={t("editCustomer")}
        subtitle={`${customer.customerCode} · ${customer.fullName}`}
      />
      <CustomerForm
        initialData={customer}
        onSubmit={save}
        submitting={saving}
        submitText={t("updateCustomer")}
        onCancel={() => navigate(-1)}
      />
    </div>
  );
};

export default EditCustomer;

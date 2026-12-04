import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaBook, FaExchangeAlt, FaFlag, FaPrint, FaUser, FaWallet } from "react-icons/fa";
import { LedgerTable, useCustomerOptions } from "../components/forms/shared";
import { Button, CardTitle, EmptyState, PageHeader, PageLoader, Select, StatCard } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../i18n/LanguageContext";
import { getCustomers, getStatement } from "../services/dairyService";
import { errorMessage } from "../services/api";
import { balanceInfo, formatDate, formatMoney, todayISO } from "../utils/format";
import { translateCustomerName } from "../utils/nameTranslator";

const Statement = () => {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [selected, setSelected] = useState("");
  const [statement, setStatement] = useState(null);
  const [loading, setLoading] = useState(false);
  const options = useCustomerOptions(customers);

  useEffect(() => {
    getCustomers()
      .then((data) => setCustomers(data.customers || []))
      .catch((error) => toast.error(errorMessage(error)));
  }, []);

  const load = async (customerId) => {
    setSelected(customerId);
    setStatement(null);
    if (!customerId) return;
    try {
      setLoading(true);
      setStatement(await getStatement(customerId));
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const balance = balanceInfo(statement?.currentBalance);

  return (
    <>
      <PageHeader
        title={t("customerStatement")}
        subtitle={t("statementPageHint")}
        actions={
          statement && (
            <Button variant="primary" icon={<FaPrint />} onClick={() => window.print()} className="no-print">
              {t("printStatement")}
            </Button>
          )
        }
      />

      <div className="card mb-4 no-print">
        <div className="card-body">
          <div style={{ maxWidth: 520 }}>
            <Select
              value={selected}
              onChange={load}
              options={options}
              placeholder={t("selectCustomerOption")}
              searchable
              searchPlaceholder={t("searchCustomer")}
              emptyText={t("noCustomers")}
              icon={<FaUser />}
            />
          </div>
        </div>
      </div>

      {loading && <PageLoader text={t("loading")} />}

      {!selected && !loading && (
        <div className="card">
          <EmptyState icon={<FaBook />} title={t("selectCustomerOption")} text={t("selectCustomerToView")} />
        </div>
      )}

      {statement && (
        <div className="stack" style={{ gap: 22 }}>
          <div className="print-only print-header">
            <h2>{user?.dairyName || "Tuljai Dairy"}</h2>
            <p>
              {t("customerStatement")} — {statement.customer.fullName} · {statement.customer.mobile}
              {statement.customer.village ? ` · ${statement.customer.village}` : ""}
            </p>
            <p>{formatDate(todayISO(), language)}</p>
          </div>

          <div className="grid grid-4">
            <StatCard color="blue" icon={<FaUser />} label={t("name")} value={<span className="stat-name">{translateCustomerName(statement.customer.fullName, language)}</span>} sub={statement.customer.mobile} />
            <StatCard color="violet" icon={<FaFlag />} label={t("openingBalance")} value={formatMoney(statement.openingBalance, { sign: true })} />
            <StatCard
              color={balance.tone === "danger" ? "rose" : "green"}
              icon={<FaWallet />}
              label={t("currentBalance")}
              value={formatMoney(Math.abs(balance.number))}
              sub={t(balance.key)}
            />
            <StatCard color="cyan" icon={<FaExchangeAlt />} label={t("transactions")} value={statement.totalTransactions} />
          </div>

          <div className="card">
            <div className="card-header">
              <CardTitle icon={<FaBook />} title={t("completeStatement")} subtitle={t("statementLegend")} />
            </div>
            {statement.transactions.length === 0 ? (
              <EmptyState icon={<FaBook />} title={t("noTransactionsFound")} />
            ) : (
              <LedgerTable rows={statement.transactions} />
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Statement;

import { useMemo } from "react";
import { FaArrowDown, FaArrowUp, FaFlag } from "react-icons/fa";
import { useLanguage } from "../../i18n/LanguageContext";
import { translateCustomerName } from "../../utils/nameTranslator";
import { avatarStyle, balanceInfo, formatDate, formatMoney, initials } from "../../utils/format";
import { Badge } from "../ui";

export const MiniAvatar = ({ name }) => (
  <span className="mini-avatar" style={avatarStyle(name)}>
    {initials(name)}
  </span>
);

/** Options for the customer dropdown: translated name + code / village / mobile. */
export const useCustomerOptions = (customers) => {
  const { language } = useLanguage();
  return useMemo(
    () =>
      (customers || []).map((c) => {
        const name = translateCustomerName(c.fullName, language);
        return {
          value: c.id,
          label: name,
          description: [c.customerCode, c.village, c.mobile].filter(Boolean).join(" • "),
          icon: <MiniAvatar name={c.fullName} />,
          keywords: [c.fullName, c.hindiName, c.mobile, c.village, c.customerCode].join(" "),
        };
      }),
    [customers, language]
  );
};

export const useLabels = () => {
  const { t } = useLanguage();
  return {
    session: (s) => (s === "Morning" ? t("morning") : s === "Evening" ? t("evening") : s),
    mode: (m) =>
      m === "Cash" ? t("cash") : m === "Bank" ? t("bank") : m === "Opening" ? t("opening") : m,
    type: (type) =>
      type === "Milk" ? t("milk") : type === "Payment" ? t("payment") : type === "Opening" ? t("opening") : type,
    milkType: (m) => (m === "Cow" ? t("cow") : m === "Buffalo" ? t("buffalo") : m === "Mixed" ? t("mixed") : m),
    shift: (s) =>
      s === "Morning" ? t("morning") : s === "Evening" ? t("evening") : s === "Both" ? t("both") : s,
  };
};

export const BalanceText = ({ value, showLabel = true, className = "" }) => {
  const { t } = useLanguage();
  const info = balanceInfo(value);
  const color = info.tone === "danger" ? "text-danger" : info.tone === "success" ? "text-success" : "muted";
  return (
    <span className={className}>
      <span className={`bold ${color}`}>{formatMoney(Math.abs(info.number))}</span>
      {showLabel && <span className="xs muted"> {t(info.key)}</span>}
    </span>
  );
};

export const BalancePill = ({ value }) => {
  const { t } = useLanguage();
  const info = balanceInfo(value);
  const tone = info.tone === "neutral" ? "" : info.tone;
  return (
    <Badge tone={tone} dot>
      {formatMoney(Math.abs(info.number))} · {t(info.key)}
    </Badge>
  );
};

export const TypeBadge = ({ type }) => {
  const labels = useLabels();
  const map = {
    Milk: { tone: "info", icon: <FaArrowUp size={9} /> },
    Payment: { tone: "success", icon: <FaArrowDown size={9} /> },
    Opening: { tone: "violet", icon: <FaFlag size={9} /> },
  };
  const style = map[type] || { tone: "" };
  return (
    <Badge tone={style.tone}>
      {style.icon}
      {labels.type(type)}
    </Badge>
  );
};

/** Ledger / statement table (credit = milk, debit = payment). */
export const LedgerTable = ({ rows, showCustomer = false }) => {
  const { t, language } = useLanguage();
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>{t("date")}</th>
            {showCustomer && <th>{t("customer")}</th>}
            <th>{t("type")}</th>
            <th>{t("description")}</th>
            <th className="num">{t("credit")}</th>
            <th className="num">{t("debit")}</th>
            <th className="num">{t("balance")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="nowrap">{formatDate(row.transactionDate, language)}</td>
              {showCustomer && (
                <td className="nowrap semibold">{translateCustomerName(row.customerName, language) || "-"}</td>
              )}
              <td>
                <TypeBadge type={row.type} />
              </td>
              <td>{row.description || "-"}</td>
              <td className="num text-danger semibold">
                {Number(row.credit) > 0 ? formatMoney(row.credit) : "—"}
              </td>
              <td className="num text-success semibold">
                {Number(row.debit) > 0 ? formatMoney(row.debit) : "—"}
              </td>
              <td className="num bold">{formatMoney(row.balance, { sign: true })}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

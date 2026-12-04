const LOCALES = { en: "en-IN", hi: "hi-IN", mr: "mr-IN" };

export const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

/** ₹1,23,456.50 (Indian grouping) */
export const formatMoney = (value, { sign = false } = {}) => {
  const number = toNumber(value);
  const text = Math.abs(number).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (sign && number < 0) return `- ₹${text}`;
  return `₹${text}`;
};

export const formatQty = (value) =>
  toNumber(value).toLocaleString("en-IN", { maximumFractionDigits: 2 });

/** "2026-12-01" -> "01 Dec 2026" in the selected language. */
export const formatDate = (value, language = "en") => {
  if (!value) return "-";
  const [y, m, d] = String(value).slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return String(value);
  return new Date(y, m - 1, d).toLocaleDateString(LOCALES[language] || "en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const formatLongDate = (date, language = "en") =>
  date.toLocaleDateString(LOCALES[language] || "en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/** Local date as yyyy-mm-dd (not UTC). */
export const todayISO = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

/** Positive balance = customer owes money, negative = advance. */
export const balanceInfo = (value) => {
  const number = toNumber(value);
  if (number > 0) return { tone: "danger", key: "due", number };
  if (number < 0) return { tone: "success", key: "advance", number };
  return { tone: "neutral", key: "settled", number };
};

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg,#4361ee,#3a86ff)",
  "linear-gradient(135deg,#06b6d4,#0ea5e9)",
  "linear-gradient(135deg,#10b981,#059669)",
  "linear-gradient(135deg,#8b5cf6,#6d28d9)",
  "linear-gradient(135deg,#f59e0b,#ea580c)",
  "linear-gradient(135deg,#f43f5e,#e11d48)",
  "linear-gradient(135deg,#14b8a6,#0f766e)",
];

export const avatarStyle = (seed = "") => {
  let hash = 0;
  for (const ch of String(seed)) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return { background: AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length] };
};

export const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => [...part][0] || "")
    .join("")
    .toUpperCase() || "?";

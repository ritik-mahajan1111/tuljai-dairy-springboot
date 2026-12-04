import { useEffect, useId, useMemo, useRef, useState } from "react";
import { FaCheck, FaChevronDown, FaSearch } from "react-icons/fa";

/**
 * Modern dropdown used everywhere instead of the native <select>.
 *
 * options: [{ value, label, description?, icon?, keywords? }]
 */
const Select = ({
  value,
  onChange,
  options = [],
  placeholder = "Select",
  searchable = false,
  searchPlaceholder = "Search...",
  emptyText = "No results",
  icon,
  disabled = false,
  size,
  align,
  className = "",
  id,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [dropUp, setDropUp] = useState(false);
  const rootRef = useRef(null);
  const searchRef = useRef(null);
  const listRef = useRef(null);
  const autoId = useId();
  const listId = `${id || autoId}-list`;

  const selected = options.find((o) => String(o.value) === String(value));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) =>
      [o.label, o.description, o.keywords]
        .filter(Boolean)
        .some((text) => String(text).toLowerCase().includes(q))
    );
  }, [options, query]);

  // Close on outside click
  useEffect(() => {
    if (!open) return undefined;
    const handler = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, [open]);

  // On open: focus search, highlight selected, decide direction
  useEffect(() => {
    if (!open) return;
    setQuery("");
    const index = options.findIndex((o) => String(o.value) === String(value));
    setActive(index >= 0 ? index : 0);
    const rect = rootRef.current?.getBoundingClientRect();
    if (rect) setDropUp(window.innerHeight - rect.bottom < 320 && rect.top > 340);
    if (searchable) setTimeout(() => searchRef.current?.focus(), 10);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Keep highlighted option visible
  useEffect(() => {
    const node = listRef.current?.children[active];
    node?.scrollIntoView?.({ block: "nearest" });
  }, [active]);

  const choose = (option) => {
    onChange?.(option.value);
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (disabled) return;
    if (!open && ["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      setOpen(true);
      return;
    }
    if (!open) return;
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[active]) choose(filtered[active]);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div
      ref={rootRef}
      className={`select ${open ? "open" : ""} ${size === "sm" ? "select-sm" : ""} ${className}`}
      onKeyDown={onKeyDown}
    >
      <button
        type="button"
        id={id}
        className="select-trigger"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
      >
        {(selected?.icon || icon) && (
          <span className="select-lead">{selected?.icon || icon}</span>
        )}
        <span className={`select-value ${selected ? "" : "placeholder"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <span className="select-chevron">
          <FaChevronDown size={12} />
        </span>
      </button>

      {open && (
        <div className={`select-menu ${dropUp ? "drop-up" : ""} ${align === "right" ? "align-right" : ""}`}>
          {searchable && (
            <div className="select-search">
              <FaSearch />
              <input
                ref={searchRef}
                value={query}
                placeholder={searchPlaceholder}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
              />
            </div>
          )}

          <div className="select-options" role="listbox" id={listId} ref={listRef}>
            {filtered.length === 0 && <div className="select-empty">{emptyText}</div>}
            {filtered.map((option, index) => {
              const isSelected = String(option.value) === String(value);
              return (
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  key={option.value}
                  className={`select-option ${isSelected ? "selected" : ""} ${index === active ? "active" : ""}`}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => choose(option)}
                >
                  {option.icon && <span className="opt-icon">{option.icon}</span>}
                  <span className="opt-text">
                    <div className="opt-label">{option.label}</div>
                    {option.description && <div className="opt-desc">{option.description}</div>}
                  </span>
                  {isSelected && (
                    <span className="opt-check">
                      <FaCheck size={12} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Select;

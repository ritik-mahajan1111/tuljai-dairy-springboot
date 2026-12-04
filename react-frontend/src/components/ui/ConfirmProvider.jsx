import { createContext, useCallback, useContext, useRef, useState } from "react";
import { FaTrashAlt } from "react-icons/fa";
import { Button, Modal } from "./index";
import { useLanguage } from "../../i18n/LanguageContext";

const ConfirmContext = createContext(null);

/**
 * Promise based confirm dialog that replaces window.confirm():
 *   const confirm = useConfirm();
 *   if (await confirm({ title, message })) { ... }
 */
export const ConfirmProvider = ({ children }) => {
  const { t } = useLanguage();
  const [state, setState] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        resolver.current = resolve;
        setState(options);
      }),
    []
  );

  const close = (result) => {
    resolver.current?.(result);
    resolver.current = null;
    setState(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal
        open={Boolean(state)}
        onClose={() => close(false)}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => close(false)}>
              {state?.cancelText || t("cancel")}
            </Button>
            <Button variant="danger" icon={state?.icon || <FaTrashAlt />} onClick={() => close(true)}>
              {state?.confirmText || t("delete")}
            </Button>
          </>
        }
      >
        <div style={{ textAlign: "center", paddingTop: 8 }}>
          <div className="confirm-icon">{state?.icon || <FaTrashAlt />}</div>
          <h3 style={{ fontSize: 19 }}>{state?.title || t("areYouSure")}</h3>
          {state?.message && (
            <p className="muted mt-2" style={{ fontSize: 14.5 }}>
              {state.message}
            </p>
          )}
        </div>
      </Modal>
    </ConfirmContext.Provider>
  );
};

export const useConfirm = () => useContext(ConfirmContext);

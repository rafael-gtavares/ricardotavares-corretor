import { Modal } from "./Modal";
import { Button } from "./Button";

// Renderizado pelo FeedbackProvider; use o hook useConfirm() nas telas.
export function ConfirmDialog({ dialog, onClose }) {
  if (!dialog) return null;
  const { title = "Confirmar ação", message, confirmLabel = "Confirmar", cancelLabel = "Cancelar", tone = "primary" } = dialog;
  return (
    <Modal open onClose={() => onClose(false)} title={title} size="sm">
      {message && <p className="text-sm leading-relaxed text-ink-soft">{message}</p>}
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outline" onClick={() => onClose(false)}>
          {cancelLabel}
        </Button>
        <Button variant={tone === "danger" ? "danger" : "primary"} onClick={() => onClose(true)} autoFocus>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

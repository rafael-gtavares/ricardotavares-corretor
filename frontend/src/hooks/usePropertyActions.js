import { useCallback, useState } from "react";
import { adminPropertyApi } from "../api/propertyApi";
import { useConfirm, useToast } from "../context/FeedbackContext";
import { STATUS_LABELS } from "../helpers/propertyLabels";

// Ações rápidas sobre imóveis com confirmação e notificações.
// `onChange(id, patch | null)` atualiza a lista local (null = removido).
export function usePropertyActions(onChange) {
  const toast = useToast();
  const confirm = useConfirm();
  const [busyId, setBusyId] = useState(null);

  const run = useCallback(
    async (id, action, successMessage) => {
      setBusyId(id);
      try {
        const result = await action();
        toast.success(successMessage);
        return result;
      } catch (err) {
        toast.error(err.message);
        return undefined;
      } finally {
        setBusyId(null);
      }
    },
    [toast]
  );

  const changeStatus = async (property, status) => {
    const result = await run(property._id, () => adminPropertyApi.setStatus(property._id, status), `Status alterado para "${STATUS_LABELS[status]}".`);
    if (result) onChange(property._id, { status: result.status });
  };

  const toggleFeatured = async (property, featured) => {
    const result = await run(property._id, () => adminPropertyApi.setFeatured(property._id, featured), featured ? "Imóvel adicionado aos destaques." : "Imóvel removido dos destaques.");
    if (result) onChange(property._id, { featured: result.featured });
  };

  const remove = async (property) => {
    const ok = await confirm({
      title: "Excluir imóvel",
      message: `Excluir definitivamente "${property.title}" (${property.code}) e todas as suas fotos? Esta ação não pode ser desfeita.`,
      confirmLabel: "Excluir",
      tone: "danger",
    });
    if (!ok) return false;
    const result = await run(property._id, () => adminPropertyApi.remove(property._id), "Imóvel excluído.");
    if (result) onChange(property._id, null);
    return Boolean(result);
  };

  return { busyId, changeStatus, toggleFeatured, remove };
}

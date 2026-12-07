import { useState } from "react";
import { adminPropertyApi } from "../api/propertyApi";
import { useConfirm, useToast } from "../context/FeedbackContext";

const MAX_SIZE = 8 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

// Upload, remoção, capa e ordenação das fotos de um imóvel.
export function usePropertyImages(propertyId, initialImages = []) {
  const [images, setImages] = useState(initialImages);
  const [progress, setProgress] = useState(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();

  async function run(action, success) {
    setBusy(true);
    try {
      setImages(await action());
      if (success) toast.success(success);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  function upload(fileList) {
    const files = Array.from(fileList || []);
    const invalid = files.filter((f) => !TYPES.includes(f.type) || f.size > MAX_SIZE);
    if (invalid.length) {
      toast.error(`Ignorado(s) ${invalid.length} arquivo(s): use JPG, PNG ou WebP de até 8 MB.`);
    }
    const valid = files.filter((f) => !invalid.includes(f));
    if (!valid.length) return;
    setProgress(0);
    run(() => adminPropertyApi.uploadImages(propertyId, valid, setProgress), `${valid.length} foto(s) enviada(s).`);
  }

  async function remove(image) {
    const ok = await confirm({ title: "Remover foto", message: "A foto será excluída definitivamente.", confirmLabel: "Remover", tone: "danger" });
    if (ok) run(() => adminPropertyApi.removeImage(propertyId, image._id), "Foto removida.");
  }

  const setCover = (image) => run(() => adminPropertyApi.setCover(propertyId, image._id), "Foto de capa atualizada.");

  function move(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= images.length) return;
    const ids = images.map((img) => img._id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    run(() => adminPropertyApi.reorderImages(propertyId, ids));
  }

  return { images, progress, busy, upload, remove, setCover, move };
}

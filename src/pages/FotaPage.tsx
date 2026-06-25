import { useState } from "react";
import UploadFirmwareForm from "../components/firmware/UploadFirmwareForm";

// Toast Component
interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

const Toast = ({ toast, onClose }: { toast: Toast; onClose: () => void }) => {
  const bgColor =
    toast.type === "success" ? "bg-success" : toast.type === "error" ? "bg-error" : "bg-info";

  return (
    <div className={`alert ${bgColor} text-white shadow-lg animate-fade-in`}>
      <div className="flex items-center gap-2">
        {toast.type === "success" && <span className="text-lg">✓</span>}
        {toast.type === "error" && <span className="text-lg">✕</span>}
        {toast.type === "info" && <span className="text-lg">ℹ</span>}
        <span>{toast.message}</span>
      </div>
      <button onClick={onClose} className="ml-auto hover:opacity-70">
        ✕
      </button>
    </div>
  );
};

export default function FotaPage() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: "success" | "error" | "info" = "info") => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Toast Container */}
      <div className="fixed right-4 top-4 z-50 space-y-3">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
        ))}
      </div>

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Upload Firmware FOTA</h1>
        <p className="mt-2 text-sm text-base-content/60">
          Unggah firmware terbaru ke cloud storage dan trigger OTA update untuk node yang dipilih.
        </p>
      </div>

      {/* Upload Form */}
      <UploadFirmwareForm onShowToast={showToast} />

      {/* Info Section */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="alert alert-info">
          <span>
            ℹ️ Proses upload firmware akan dikirim ke cloud storage dan secara otomatis
            mentrigger OTA update pada node target.
          </span>
        </div>
        <div className="alert alert-warning">
          <span>
            ⚠️ Jangan menutup browser saat proses upload berlangsung. Proses bisa memakan waktu
            beberapa menit tergantung ukuran file.
          </span>
        </div>
      </div>
    </div>
  );
}

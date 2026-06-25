import { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { ApiResponse } from "../types/api";
import FirmwareCard from "../components/firmware/FirmwareCard";
import DeployModal from "../components/firmware/DeployModal";
import LoadingSpinner from "../components/common/LoadingSpinner";

export interface Firmware {
  id: string;
  version: string;
  file_size: number;
  release_notes: string;
  uploaded_at: string;
  file_name?: string;
}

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

export default function FirmwareLibraryPage() {
  const [firmwares, setFirmwares] = useState<Firmware[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Modal state
  const [selectedFirmware, setSelectedFirmware] = useState<Firmware | null>(null);
  const [showDeployModal, setShowDeployModal] = useState(false);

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

  const fetchFirmwares = async () => {
    try {
      setLoading(true);
      const response = await api.get<ApiResponse<Firmware[]>>("/api/v1/firmwares");
      if (response.data.success) {
        // Sort by uploaded_at descending (newest first)
        const sorted = response.data.data.sort(
          (a, b) => new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime()
        );
        setFirmwares(sorted);
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal memuat firmware library";
      showToast(msg, "error");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFirmwares();
  }, []);

  const handleCardClick = (firmware: Firmware) => {
    setSelectedFirmware(firmware);
    setShowDeployModal(true);
  };

  const handleCloseModal = () => {
    setShowDeployModal(false);
    setSelectedFirmware(null);
  };

  const handleDeploySuccess = () => {
    showToast("OTA deployment berhasil dipicu!", "success");
    handleCloseModal();
    // Optionally refresh firmware list
    fetchFirmwares();
  };

  const handleDeleteFirmware = async (id: string, version: string) => {
    const isConfirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus firmware versi v${version}? Menghapus firmware ini juga akan melepaskan data firmware dari node dan menghapus log riwayat OTA terkait.`
    );
    if (!isConfirmed) return;

    try {
      const response = await api.delete(`/api/v1/firmware/delete?id=${id}`);
      if (response.data.success) {
        showToast(response.data.message || `Firmware versi v${version} berhasil dihapus.`, "success");
        fetchFirmwares();
      } else {
        showToast(response.data.message || "Gagal menghapus firmware", "error");
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal menghapus firmware";
      showToast(msg, "error");
      console.error(error);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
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
        <h1 className="text-3xl font-bold">📚 Firmware Library</h1>
        <p className="mt-2 text-sm text-base-content/60">
          Kelola dan deploy semua versi firmware yang telah diunggah. Pilih firmware untuk
          mengakses opsi pembaruan atau rollback perangkat IoT.
        </p>
      </div>

      {/* Stats */}
      {firmwares.length > 0 && (
        <div className="stats shadow bg-base-100 w-full">
          <div className="stat">
            <div className="stat-title">Total Firmware</div>
            <div className="stat-value text-primary">{firmwares.length}</div>
          </div>
          <div className="stat">
            <div className="stat-title">Latest Version</div>
            <div className="stat-value text-lg">v{firmwares[0].version}</div>
          </div>
          <div className="stat">
            <div className="stat-title">Total Size</div>
            <div className="stat-value text-lg">
              {formatFileSize(
                firmwares.reduce((sum, fw) => sum + fw.file_size, 0)
              )}
            </div>
          </div>
        </div>
      )}

      {/* Firmware Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner label="Memuat firmware library..." />
        </div>
      ) : firmwares.length === 0 ? (
        <div className="card bg-base-100 shadow-sm">
          <div className="card-body items-center text-center">
            <p className="text-base-content/60 mb-2">📭 Belum ada firmware</p>
            <p className="text-sm text-base-content/50">
              Mulai dengan mengunggah firmware baru di halaman Upload Firmware.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {firmwares.map((firmware) => (
            <FirmwareCard
              key={firmware.id}
              firmware={firmware}
              formatFileSize={formatFileSize}
              formatDate={formatDate}
              onClick={() => handleCardClick(firmware)}
              onDelete={handleDeleteFirmware}
            />
          ))}
        </div>
      )}

      {/* Deploy Modal */}
      {selectedFirmware && (
        <DeployModal
          isOpen={showDeployModal}
          firmware={selectedFirmware}
          onClose={handleCloseModal}
          onSuccess={handleDeploySuccess}
          onShowToast={showToast}
        />
      )}

      {/* Info Box */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="alert alert-info">
          <span>
            ℹ️ Klik pada kartu firmware untuk membuka opsi deployment ke perangkat IoT tertentu.
            Proses OTA akan dimulai secara otomatis setelah konfirmasi.
          </span>
        </div>
        <div className="alert alert-warning">
          <span>
            ⚠️ Pastikan perangkat target memiliki koneksi yang stabil sebelum memicu OTA
            deployment untuk menghindari firmware corruption.
          </span>
        </div>
      </div>
    </div>
  );
}

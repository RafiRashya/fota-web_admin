import { useEffect, useState } from "react";
import { api, BASE_URL } from "../lib/api";
import type { ApiResponse, OtaLog } from "../types/api";
import { getAccessToken } from "../lib/auth";
import LoadingSpinner from "../components/common/LoadingSpinner";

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

export default function OtaLogsPage() {
  const [logs, setLogs] = useState<OtaLog[]>([]);
  const [loading, setLoading] = useState(true);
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

  const fetchOtaLogs = async () => {
    try {
      setLoading(true);
      const response = await api.get<ApiResponse<OtaLog[]>>("/api/v1/dashboard/ota-logs");
      if (response.data.success) {
        setLogs(response.data.data);
      }
    } catch (error) {
      showToast("Gagal memuat OTA logs", "error");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Connect to SSE for real-time OTA log updates
  useEffect(() => {
    fetchOtaLogs();

    const token = getAccessToken();
    const eventSource = new EventSource(`${BASE_URL}/api/v1/dashboard/ota-logs/stream?token=${token || ""}`);

    eventSource.onmessage = (event) => {
      try {
        const response = JSON.parse(event.data) as ApiResponse<OtaLog[]>;
        if (response.success && response.data) {
          setLogs(response.data);
          setLoading(false);
        }
      } catch (err) {
        console.error("Error parsing OTA logs stream data:", err);
      }
    };

    eventSource.onerror = (err) => {
      console.error("EventSource error (OTA logs stream):", err);
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return "badge-success";
      case "FAILED":
        return "badge-error";
      case "IN_PROGRESS":
        return "badge-warning";
      default:
        return "badge-info";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return "✓";
      case "FAILED":
        return "✕";
      case "IN_PROGRESS":
        return "⏳";
      default:
        return "ℹ";
    }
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
        <h1 className="text-3xl font-bold">Riwayat OTA Update</h1>
        <p className="mt-2 text-sm text-base-content/60">
          Pantau semua aktivitas Over-The-Air (OTA) firmware update untuk setiap node.
        </p>
      </div>

      {/* OTA Logs Section */}
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="card-title text-xl">📋 Daftar Update OTA</h3>
            <div className="flex items-center gap-2">
              {loading && <LoadingSpinner label="Memuat..." />}
              <button
                onClick={fetchOtaLogs}
                className="btn btn-sm btn-ghost gap-1"
                disabled={loading}
              >
                🔄 Refresh
              </button>
            </div>
          </div>

          {/* Stats */}
          {logs.length > 0 && (
            <div className="grid gap-2 mb-4 md:grid-cols-4">
              <div className="stat bg-success/10 rounded-lg p-3">
                <div className="stat-title text-sm">Sukses</div>
                <div className="stat-value text-lg text-success">
                  {logs.filter((l) => l.status === "SUCCESS").length}
                </div>
              </div>
              <div className="stat bg-error/10 rounded-lg p-3">
                <div className="stat-title text-sm">Gagal</div>
                <div className="stat-value text-lg text-error">
                  {logs.filter((l) => l.status === "FAILED").length}
                </div>
              </div>
              <div className="stat bg-warning/10 rounded-lg p-3">
                <div className="stat-title text-sm">Proses</div>
                <div className="stat-value text-lg text-warning">
                  {logs.filter((l) => l.status === "IN_PROGRESS").length}
                </div>
              </div>
              <div className="stat bg-info/10 rounded-lg p-3">
                <div className="stat-title text-sm">Total</div>
                <div className="stat-value text-lg text-info">{logs.length}</div>
              </div>
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto rounded-lg border border-base-200">
            <table className="w-full">
              <thead>
                <tr className="border-b border-base-200 bg-base-200">
                  <th className="px-4 py-3 text-left font-semibold">Status</th>
                  <th className="px-4 py-3 text-left font-semibold">Node</th>
                  <th className="px-4 py-3 text-left font-semibold">Firmware</th>
                  <th className="px-4 py-3 text-left font-semibold">Dimulai</th>
                  <th className="px-4 py-3 text-left font-semibold">Selesai</th>
                  <th className="px-4 py-3 text-left font-semibold">Durasi</th>
                  <th className="px-4 py-3 text-left font-semibold">Admin</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-base-content/50">
                      {loading ? "Memuat data..." : "Belum ada riwayat OTA update"}
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => {
                    const startTime = new Date(log.started_at).getTime();
                    const endTime = log.completed_at ? new Date(log.completed_at).getTime() : null;
                    const duration = endTime ? Math.round((endTime - startTime) / 1000) : null;

                    return (
                      <tr key={log.id} className="border-b border-base-200 hover:bg-base-50">
                        <td className="px-4 py-3">
                          <div className={`badge badge-sm gap-1 ${getStatusColor(log.status)}`}>
                            {getStatusIcon(log.status)} {log.status}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium">{log.node?.name ?? "-"}</div>
                          <div className="text-xs text-base-content/50 font-mono">
                            {log.node?.mac_address ?? "-"}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono">v{log.target_firmware?.version ?? "-"}</td>
                        <td className="px-4 py-3 text-sm whitespace-nowrap">
                          {new Date(log.started_at).toLocaleString("id-ID")}
                        </td>
                        <td className="px-4 py-3 text-sm whitespace-nowrap">
                          {log.completed_at
                            ? new Date(log.completed_at).toLocaleString("id-ID")
                            : "-"}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {duration ? `${duration}s` : "-"}
                        </td>
                        <td className="px-4 py-3">{log.admin?.email ?? "-"}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Info Box */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="alert alert-info">
          <span>
            ℹ️ Halaman ini diperbarui secara real-time via Server-Sent Events (SSE). Klik tombol Refresh untuk update manual.
          </span>
        </div>
        <div className="alert alert-info">
          <span>
            📊 Statistik status di atas menunjukkan ringkasan dari semua aktivitas OTA yang telah
            dilakukan.
          </span>
        </div>
      </div>
    </div>
  );
}

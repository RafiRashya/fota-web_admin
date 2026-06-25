import { useEffect, useState } from "react";
import { api, BASE_URL } from "../lib/api";
import type { NodeItem, ApiResponse } from "../types/api";
import { getAccessToken } from "../lib/auth";

// Skeleton Loader Component
function NodeSkeleton() {
  return (
    <div className="rounded-lg border border-base-300 bg-base-100 p-6">
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="skeleton mb-2 h-5 w-48" />
            <div className="skeleton h-4 w-40" />
          </div>
          <div className="skeleton h-4 w-12" />
        </div>
        <div className="flex items-center gap-2">
          <div className="skeleton h-4 w-4 rounded-full" />
          <div className="skeleton h-4 w-20" />
        </div>
        <div className="space-y-2">
          <div className="skeleton h-4 w-32" />
          <div className="skeleton h-4 w-24" />
          <div className="skeleton h-4 w-28" />
        </div>
      </div>
    </div>
  );
}

// Helper functions
const formatRelativeTime = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "Baru saja";
    if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} menit yang lalu`;
    }
    if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} jam yang lalu`;
    }
    if (diffInSeconds < 604800) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} hari yang lalu`;
    }

    return date.toLocaleDateString("id-ID");
  } catch {
    return "Tidak diketahui";
  }
};

const getBatteryStatus = (voltage: number | null): { color: string; label: string; icon: string } => {
  if (voltage === null) return { color: "text-base-content/40", label: "N/A", icon: "🔋" };

  if (voltage >= 3.8) return { color: "text-success", label: "Baik", icon: "🔋" };
  if (voltage >= 3.5) return { color: "text-warning", label: "Sedang", icon: "🪫" };
  return { color: "text-error", label: "Rendah", icon: "🪫" };
};

const NodeCard = ({ node }: { node: NodeItem }) => {
  const isOnline = node.status === "ONLINE";
  const batteryStatus = getBatteryStatus(node.last_vbatt);
  const relativeTime = formatRelativeTime(node.updated_at);

  return (
    <div className="group rounded-lg border border-base-300 bg-base-100 p-6 transition-all hover:border-primary hover:shadow-lg">
      <div className="mb-4 flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-base-content group-hover:text-primary">{node.name}</h3>
          <p className="text-xs text-base-content/60">MAC: {node.mac_address}</p>
        </div>
        <div
          className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
            isOnline ? "bg-success/10 text-success" : "bg-error/10 text-error"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${isOnline ? "bg-success" : "bg-error"} ${
              isOnline ? "animate-pulse" : ""
            }`}
          />
          {node.status}
        </div>
      </div>

      {/* Baterai */}
      <div className="mb-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-base-content/70">Tegangan Baterai</span>
          <span className={`text-sm font-semibold ${batteryStatus.color}`}>
            {node.last_vbatt?.toFixed(2) || "N/A"} V
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xl">{batteryStatus.icon}</span>
          <div className="flex-1 overflow-hidden rounded-full bg-base-300">
            <div
              className={`h-2 transition-all ${
                node.last_vbatt === null
                  ? "w-0"
                  : node.last_vbatt >= 4.0
                    ? "w-full bg-success"
                    : node.last_vbatt >= 3.5
                      ? "w-3/4 bg-warning"
                      : "w-1/2 bg-error"
              }`}
            />
          </div>
          <span className={`text-xs font-medium ${batteryStatus.color}`}>{batteryStatus.label}</span>
        </div>
      </div>

      {/* Info */}
      <div className="space-y-2 border-t border-base-200 pt-4 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-base-content/60">Terakhir aktif</span>
          <span className="font-medium">{relativeTime}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-base-content/60">Firmware</span>
          <span className="font-medium">{node.current_firmware?.version || "Belum ada"}</span>
        </div>
      </div>
    </div>
  );
};

export default function NodesPage() {
  const [nodes, setNodes] = useState<NodeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>("Memuat...");

  const fetchNodes = async () => {
    try {
      setRefreshing(true);
      const response = await api.get<ApiResponse<NodeItem[]>>("/api/v1/dashboard/nodes");
      if (response.data.success) {
        setNodes(response.data.data);
        setLastUpdate(new Date().toLocaleTimeString("id-ID"));
      }
    } catch (error) {
      console.error("Failed to fetch nodes:", error);
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  };

  // Connect to SSE for real-time node updates
  useEffect(() => {
    fetchNodes();

    const token = getAccessToken();
    const eventSource = new EventSource(`${BASE_URL}/api/v1/dashboard/nodes/stream?token=${token || ""}`);

    eventSource.onmessage = (event) => {
      try {
        const response = JSON.parse(event.data) as ApiResponse<NodeItem[]>;
        if (response.success && response.data) {
          setNodes(response.data);
          setLastUpdate(new Date().toLocaleTimeString("id-ID"));
          setLoading(false);
        }
      } catch (err) {
        console.error("Error parsing nodes stream data:", err);
      }
    };

    eventSource.onerror = (err) => {
      console.error("EventSource error (Nodes stream):", err);
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const onlineCount = nodes.filter((n) => n.status === "ONLINE").length;
  const offlineCount = nodes.filter((n) => n.status === "OFFLINE").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">Status Alat</h1>
          <p className="mt-2 text-sm text-base-content/60">
            Pantau status dan kesehatan semua perangkat IoT secara real-time.
          </p>
        </div>
        <button
          onClick={fetchNodes}
          disabled={refreshing}
          className="btn btn-sm btn-outline gap-2"
        >
          {refreshing && <span className="loading loading-spinner loading-sm" />}
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-base-300 bg-base-100 p-4">
          <p className="text-xs uppercase text-base-content/60">Total Node</p>
          <p className="mt-1 text-2xl font-bold">{nodes.length}</p>
        </div>
        <div className="rounded-lg border border-success/20 bg-success/5 p-4">
          <p className="text-xs uppercase text-success">Online</p>
          <p className="mt-1 text-2xl font-bold text-success">{onlineCount}</p>
        </div>
        <div className="rounded-lg border border-error/20 bg-error/5 p-4">
          <p className="text-xs uppercase text-error">Offline</p>
          <p className="mt-1 text-2xl font-bold text-error">{offlineCount}</p>
        </div>
      </div>

      {/* Last Update Info */}
      <div className="flex items-center justify-between rounded-lg bg-base-200/50 p-3 text-sm">
        <span className="text-base-content/70">
          Pembaruan terakhir: <span className="font-semibold">{lastUpdate}</span>
        </span>
        <span className="text-xs text-success font-medium flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
          Real-time (SSE) terhubung
        </span>
      </div>

      {/* Nodes Grid */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <NodeSkeleton key={i} />
          ))}
        </div>
      ) : nodes.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-base-300 bg-base-100 py-16">
          <span className="text-4xl mb-4">📡</span>
          <h3 className="font-semibold">Tidak ada perangkat</h3>
          <p className="mt-1 text-sm text-base-content/60">Belum ada node yang terdaftar dalam sistem.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {nodes.map((node) => (
            <NodeCard key={node.id} node={node} />
          ))}
        </div>
      )}

      {/* Info Box */}
      <div className="rounded-lg bg-info/10 p-4 text-sm text-info">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-lg">ℹ️</span>
          <span className="font-semibold">Informasi Monitoring</span>
        </div>
        <ul className="ml-8 space-y-1 list-disc text-info/80">
          <li>Status Online: Node aktif dan terhubung ke jaringan</li>
          <li>Tegangan Baterai: Hijau (≥3.8V), Kuning (3.5-3.8V), Merah (&lt;3.5V)</li>
          <li>Data diperbarui secara real-time via Server-Sent Events (SSE)</li>
          <li>Klik tombol Refresh untuk update manual</li>
        </ul>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { api, BASE_URL } from "../lib/api";
import type { ApiResponse, NodeItem, TelemetryPoint } from "../types/api";
import { getAccessToken } from "../lib/auth";
import LoadingSpinner from "../components/common/LoadingSpinner";

const TELEMETRY_LIMIT = 100;

export default function OverviewPage() {
  const [nodes, setNodes] = useState<NodeItem[]>([]);
  const [selectedMac, setSelectedMac] = useState("");
  const [telemetry, setTelemetry] = useState<TelemetryPoint[]>([]);
  const [loadingNodes, setLoadingNodes] = useState(true);
  const [loadingTelemetry, setLoadingTelemetry] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Connect to nodes stream for real-time node & battery status updates
  useEffect(() => {
    async function loadNodes() {
      setLoadingNodes(true);
      setError(null);
      try {
        const response = await api.get<ApiResponse<NodeItem[]>>("/api/v1/dashboard/nodes");
        const fetchedNodes = response.data.data;
        setNodes(fetchedNodes);
        if (fetchedNodes.length > 0) {
          setSelectedMac(fetchedNodes[0].mac_address);
        }
      } catch (err) {
        setError("Gagal mengambil daftar node");
        console.error(err);
      } finally {
        setLoadingNodes(false);
      }
    }

    loadNodes();

    const token = getAccessToken();
    const eventSource = new EventSource(`${BASE_URL}/api/v1/dashboard/nodes/stream?token=${token || ""}`);

    eventSource.onmessage = (event) => {
      try {
        const response = JSON.parse(event.data) as ApiResponse<NodeItem[]>;
        if (response.success && response.data) {
          setNodes(response.data);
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

  // Connect to telemetry stream for real-time accelerometer chart updates
  useEffect(() => {
    async function loadTelemetry() {
      if (!selectedMac) {
        return;
      }

      setLoadingTelemetry(true);
      setError(null);
      try {
        const response = await api.get<ApiResponse<TelemetryPoint[]>>(
          `/api/v1/dashboard/telemetry?node_mac=${encodeURIComponent(selectedMac)}&limit=${TELEMETRY_LIMIT}`
        );
        setTelemetry(response.data.data);
      } catch (err) {
        setError("Gagal mengambil data telemetry");
        console.error(err);
      } finally {
        setLoadingTelemetry(false);
      }
    }

    loadTelemetry();

    if (!selectedMac) {
      return;
    }

    const token = getAccessToken();
    const eventSource = new EventSource(
      `${BASE_URL}/api/v1/dashboard/telemetry/stream?node_mac=${encodeURIComponent(selectedMac)}&limit=${TELEMETRY_LIMIT}&token=${token || ""}`
    );

    eventSource.onmessage = (event) => {
      try {
        const response = JSON.parse(event.data) as ApiResponse<TelemetryPoint[]>;
        if (response.success && response.data) {
          setTelemetry(response.data);
          setLoadingTelemetry(false);
        }
      } catch (err) {
        console.error("Error parsing telemetry stream data:", err);
      }
    };

    eventSource.onerror = (err) => {
      console.error("EventSource error (Telemetry stream):", err);
    };

    return () => {
      eventSource.close();
    };
  }, [selectedMac]);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.mac_address === selectedMac) ?? null,
    [nodes, selectedMac]
  );

  const chartData = useMemo(
    () =>
      telemetry.map((item) => ({
        ...item,
        timeLabel: new Date(item.time).toLocaleTimeString()
      })),
    [telemetry]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            Overview & Telemetry
            <span className="badge badge-success badge-sm gap-1 font-normal text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              Live SSE
            </span>
          </h2>
          <p className="text-sm text-base-content/70">Pantau status node dan grafik getaran secara real-time via Server-Sent Events (SSE).</p>
        </div>

        <label className="form-control w-full md:w-80">
          <span className="label-text mb-1">Pilih Node</span>
          <select
            className="select select-bordered"
            value={selectedMac}
            onChange={(e) => setSelectedMac(e.target.value)}
            disabled={loadingNodes || nodes.length === 0}
          >
            {nodes.length === 0 && <option value="">Tidak ada node</option>}
            {nodes.map((node) => (
              <option key={node.id} value={node.mac_address}>
                {node.name} ({node.mac_address})
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loadingNodes ? (
        <LoadingSpinner label="Mengambil daftar node..." />
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card bg-base-100 shadow-sm">
            <div className="card-body">
              <p className="text-sm text-base-content/70">Node Name</p>
              <p className="text-lg font-semibold">{selectedNode?.name ?? "-"}</p>
            </div>
          </div>
          <div className="card bg-base-100 shadow-sm">
            <div className="card-body">
              <p className="text-sm text-base-content/70">Status</p>
              <p className="text-lg font-semibold">{selectedNode?.status ?? "UNKNOWN"}</p>
            </div>
          </div>
          <div className="card bg-base-100 shadow-sm">
            <div className="card-body">
              <p className="text-sm text-base-content/70">Last Vbatt</p>
              <p className="text-lg font-semibold">
                {selectedNode?.last_vbatt != null ? `${selectedNode.last_vbatt.toFixed(2)} V` : "N/A"}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="card bg-base-100 shadow-sm">
        <div className="card-body">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="card-title">Grafik Accelerometer (Ax, Ay, Az)</h3>
            {loadingTelemetry && <LoadingSpinner label="Memuat telemetry..." />}
          </div>

          <div className="h-[380px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="timeLabel" minTickGap={24} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="ax" stroke="#047857" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="ay" stroke="#2563eb" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="az" stroke="#d97706" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

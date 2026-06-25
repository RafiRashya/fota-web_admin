import { FormEvent, useEffect, useState } from "react";
import { api } from "../lib/api";
import type { Gateway, NodeItem, ApiResponse } from "../types/api";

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

// Modal Component
interface ModalProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

const Modal = ({ isOpen, title, onClose, children }: ModalProps) => {
  if (!isOpen) return null;

  return (
    <dialog className="modal modal-open">
      <div className="modal-box max-w-md">
        <h3 className="text-lg font-bold">{title}</h3>
        <div className="py-4">{children}</div>
        <div className="modal-action">
          <button onClick={onClose} className="btn btn-ghost">
            Batal
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button onClick={onClose}>close</button>
      </form>
    </dialog>
  );
};

// Confirmation Modal
interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  isDangerous?: boolean;
}

const ConfirmModal = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  loading = false,
  isDangerous = false,
}: ConfirmModalProps) => {
  if (!isOpen) return null;

  return (
    <dialog className="modal modal-open">
      <div className="modal-box max-w-sm">
        <h3 className="text-lg font-bold">{title}</h3>
        <p className="py-4 text-sm text-base-content/70">{message}</p>
        <div className="modal-action gap-2">
          <button onClick={onCancel} className="btn btn-ghost" disabled={loading}>
            Batal
          </button>
          <button
            onClick={onConfirm}
            className={`btn ${isDangerous ? "btn-error" : "btn-primary"}`}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="loading loading-spinner loading-sm" />
                Menghapus...
              </>
            ) : (
              "Hapus"
            )}
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button onClick={onCancel}>close</button>
      </form>
    </dialog>
  );
};

// Validation
const validateMacAddress = (mac: string): boolean => {
  const macRegex = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;
  return macRegex.test(mac);
};

const TableSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <div className="space-y-2">
    {[...Array(rows)].map((_, i) => (
      <div key={i} className="skeleton h-12 w-full rounded-lg" />
    ))}
  </div>
);

// Gateway Table
const GatewayTable = ({
  gateways,
  loading,
  onEdit,
  onDelete,
}: {
  gateways: Gateway[];
  loading: boolean;
  onEdit: (gateway: Gateway) => void;
  onDelete: (gateway: Gateway) => void;
}) => {
  if (loading) return <TableSkeleton />;

  return (
    <div className="overflow-x-auto rounded-lg border border-base-300 bg-base-100">
      <table className="w-full">
        <thead>
          <tr className="border-b border-base-300 bg-base-200">
            <th className="px-4 py-3 text-left font-semibold">Nama</th>
            <th className="px-4 py-3 text-left font-semibold">MAC Address</th>
            <th className="px-4 py-3 text-left font-semibold">Lokasi</th>
            <th className="px-4 py-3 text-left font-semibold">Status</th>
            <th className="px-4 py-3 text-center font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {gateways.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center text-base-content/50">
                Tidak ada gateway
              </td>
            </tr>
          ) : (
            gateways.map((gateway) => (
              <tr key={gateway.id} className="border-b border-base-200 hover:bg-base-50">
                <td className="px-4 py-3 font-medium">{gateway.name}</td>
                <td className="px-4 py-3 font-mono text-sm">{gateway.mac_address}</td>
                <td className="px-4 py-3">{gateway.location}</td>
                <td className="px-4 py-3">
                  <div
                    className={`badge badge-sm ${
                      gateway.status === "ONLINE" ? "badge-success" : "badge-error"
                    }`}
                  >
                    {gateway.status}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => onEdit(gateway)}
                      className="btn btn-xs btn-ghost gap-1"
                      title="Edit Gateway"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => onDelete(gateway)}
                      className="btn btn-xs btn-ghost gap-1 text-error"
                      title="Hapus Gateway"
                    >
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

// Node Table
const NodeTable = ({
  nodes,
  loading,
  onEdit,
  onDelete,
}: {
  nodes: NodeItem[];
  loading: boolean;
  onEdit: (node: NodeItem) => void;
  onDelete: (node: NodeItem) => void;
}) => {
  if (loading) return <TableSkeleton />;

  return (
    <div className="overflow-x-auto rounded-lg border border-base-300 bg-base-100">
      <table className="w-full">
        <thead>
          <tr className="border-b border-base-300 bg-base-200">
            <th className="px-4 py-3 text-left font-semibold">Nama</th>
            <th className="px-4 py-3 text-left font-semibold">MAC Address</th>
            <th className="px-4 py-3 text-left font-semibold">Status</th>
            <th className="px-4 py-3 text-left font-semibold">Baterai</th>
            <th className="px-4 py-3 text-center font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {nodes.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center text-base-content/50">
                Tidak ada node
              </td>
            </tr>
          ) : (
            nodes.map((node) => (
              <tr key={node.id} className="border-b border-base-200 hover:bg-base-50">
                <td className="px-4 py-3 font-medium">{node.name}</td>
                <td className="px-4 py-3 font-mono text-sm">{node.mac_address}</td>
                <td className="px-4 py-3">
                  <div
                    className={`badge badge-sm ${
                      node.status === "ONLINE" ? "badge-success" : "badge-error"
                    }`}
                  >
                    {node.status}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm">
                  {node.last_vbatt ? `${node.last_vbatt.toFixed(2)}V` : "N/A"}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => onEdit(node)}
                      className="btn btn-xs btn-ghost gap-1"
                      title="Edit Node"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => onDelete(node)}
                      className="btn btn-xs btn-ghost gap-1 text-error"
                      title="Hapus Node"
                    >
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

// Add Gateway Form
const AddGatewayForm = ({
  onSubmit,
  loading,
}: {
  onSubmit: (data: { name: string; mac_address: string; location: string }) => Promise<void>;
  loading: boolean;
}) => {
  const [name, setName] = useState("");
  const [mac, setMac] = useState("");
  const [location, setLocation] = useState("");
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!name.trim()) newErrors.name = "Nama tidak boleh kosong";
    if (!mac.trim()) newErrors.mac_address = "MAC Address tidak boleh kosong";
    if (mac.trim() && !validateMacAddress(mac)) newErrors.mac_address = "Format MAC tidak valid";
    if (!location.trim()) newErrors.location = "Lokasi tidak boleh kosong";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await onSubmit({ name: name.trim(), mac_address: mac.trim(), location: location.trim() });
      setName("");
      setMac("");
      setLocation("");
      setErrors({});
    } catch {
      // Error handled by parent
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <label className="form-control w-full">
        <span className="label-text mb-1 font-medium">Nama Gateway</span>
        <input
          type="text"
          className={`input input-bordered w-full ${errors.name ? "input-error" : ""}`}
          placeholder="Contoh: Gateway Ruang 1"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors({ ...errors, name: "" });
          }}
          disabled={loading}
        />
        {errors.name && <span className="label-text-alt mt-1 text-error text-sm">{errors.name}</span>}
      </label>

      <label className="form-control w-full">
        <span className="label-text mb-1 font-medium">MAC Address</span>
        <input
          type="text"
          className={`input input-bordered w-full font-mono ${errors.mac_address ? "input-error" : ""}`}
          placeholder="AA:BB:CC:DD:EE:FF"
          value={mac}
          onChange={(e) => {
            setMac(e.target.value);
            if (errors.mac_address) setErrors({ ...errors, mac_address: "" });
          }}
          disabled={loading}
        />
        {errors.mac_address && (
          <span className="label-text-alt mt-1 text-error text-sm">{errors.mac_address}</span>
        )}
      </label>

      <label className="form-control w-full">
        <span className="label-text mb-1 font-medium">Lokasi</span>
        <input
          type="text"
          className={`input input-bordered w-full ${errors.location ? "input-error" : ""}`}
          placeholder="Contoh: Lantai 2, Ruang Server"
          value={location}
          onChange={(e) => {
            setLocation(e.target.value);
            if (errors.location) setErrors({ ...errors, location: "" });
          }}
          disabled={loading}
        />
        {errors.location && (
          <span className="label-text-alt mt-1 text-error text-sm">{errors.location}</span>
        )}
      </label>

      <button className="btn btn-primary w-full" type="submit" disabled={loading}>
        {loading ? (
          <>
            <span className="loading loading-spinner loading-sm" />
            Menambahkan...
          </>
        ) : (
          "Tambah Gateway"
        )}
      </button>
    </form>
  );
};

// Edit Gateway Form
const EditGatewayForm = ({
  gateway,
  onSubmit,
  loading,
}: {
  gateway: Gateway;
  onSubmit: (data: { id: string; name: string; location: string }) => Promise<void>;
  loading: boolean;
}) => {
  const [name, setName] = useState(gateway.name);
  const [location, setLocation] = useState(gateway.location);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!name.trim()) newErrors.name = "Nama tidak boleh kosong";
    if (!location.trim()) newErrors.location = "Lokasi tidak boleh kosong";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await onSubmit({ id: gateway.id, name: name.trim(), location: location.trim() });
      setErrors({});
    } catch {
      // Error handled by parent
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <label className="form-control w-full">
        <span className="label-text mb-1 font-medium">Nama Gateway</span>
        <input
          type="text"
          className={`input input-bordered w-full ${errors.name ? "input-error" : ""}`}
          placeholder="Nama Gateway"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors({ ...errors, name: "" });
          }}
          disabled={loading}
        />
        {errors.name && <span className="label-text-alt mt-1 text-error text-sm">{errors.name}</span>}
      </label>

      <div className="form-control w-full">
        <span className="label-text mb-1 font-medium">MAC Address</span>
        <div className="input input-bordered input-disabled w-full">{gateway.mac_address}</div>
        <span className="label-text-alt mt-1 text-xs text-base-content/50">MAC Address tidak dapat diubah</span>
      </div>

      <label className="form-control w-full">
        <span className="label-text mb-1 font-medium">Lokasi</span>
        <input
          type="text"
          className={`input input-bordered w-full ${errors.location ? "input-error" : ""}`}
          placeholder="Lokasi"
          value={location}
          onChange={(e) => {
            setLocation(e.target.value);
            if (errors.location) setErrors({ ...errors, location: "" });
          }}
          disabled={loading}
        />
        {errors.location && (
          <span className="label-text-alt mt-1 text-error text-sm">{errors.location}</span>
        )}
      </label>

      <button className="btn btn-primary w-full" type="submit" disabled={loading}>
        {loading ? (
          <>
            <span className="loading loading-spinner loading-sm" />
            Menyimpan...
          </>
        ) : (
          "Simpan Perubahan"
        )}
      </button>
    </form>
  );
};

// Add Node Form
const AddNodeForm = ({
  gateways,
  onSubmit,
  loading,
  gatewaysLoading,
}: {
  gateways: Gateway[];
  onSubmit: (data: { name: string; mac_address: string; gateway_id: string }) => Promise<void>;
  loading: boolean;
  gatewaysLoading: boolean;
}) => {
  const [name, setName] = useState("");
  const [mac, setMac] = useState("");
  const [gatewayId, setGatewayId] = useState("");
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!name.trim()) newErrors.name = "Nama tidak boleh kosong";
    if (!mac.trim()) newErrors.mac_address = "MAC Address tidak boleh kosong";
    if (mac.trim() && !validateMacAddress(mac)) newErrors.mac_address = "Format MAC tidak valid";
    if (!gatewayId) newErrors.gateway_id = "Pilih gateway";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await onSubmit({ name: name.trim(), mac_address: mac.trim(), gateway_id: gatewayId });
      setName("");
      setMac("");
      setGatewayId("");
      setErrors({});
    } catch {
      // Error handled by parent
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <label className="form-control w-full">
        <span className="label-text mb-1 font-medium">Nama Node</span>
        <input
          type="text"
          className={`input input-bordered w-full ${errors.name ? "input-error" : ""}`}
          placeholder="Contoh: Sensor Suhu Ruang 1"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors({ ...errors, name: "" });
          }}
          disabled={loading}
        />
        {errors.name && <span className="label-text-alt mt-1 text-error text-sm">{errors.name}</span>}
      </label>

      <label className="form-control w-full">
        <span className="label-text mb-1 font-medium">MAC Address</span>
        <input
          type="text"
          className={`input input-bordered w-full font-mono ${errors.mac_address ? "input-error" : ""}`}
          placeholder="AA:BB:CC:DD:EE:FF"
          value={mac}
          onChange={(e) => {
            setMac(e.target.value);
            if (errors.mac_address) setErrors({ ...errors, mac_address: "" });
          }}
          disabled={loading}
        />
        {errors.mac_address && (
          <span className="label-text-alt mt-1 text-error text-sm">{errors.mac_address}</span>
        )}
      </label>

      <label className="form-control w-full">
        <span className="label-text mb-1 font-medium">Pilih Gateway</span>
        <select
          className={`select select-bordered w-full ${errors.gateway_id ? "select-error" : ""}`}
          value={gatewayId}
          onChange={(e) => {
            setGatewayId(e.target.value);
            if (errors.gateway_id) setErrors({ ...errors, gateway_id: "" });
          }}
          disabled={loading || gatewaysLoading || gateways.length === 0}
        >
          <option value="">Pilih gateway...</option>
          {gateways.map((gateway) => (
            <option key={gateway.id} value={gateway.id}>
              {gateway.name} ({gateway.location})
            </option>
          ))}
        </select>
        {errors.gateway_id && (
          <span className="label-text-alt mt-1 text-error text-sm">{errors.gateway_id}</span>
        )}
      </label>

      <button className="btn btn-primary w-full" type="submit" disabled={loading}>
        {loading ? (
          <>
            <span className="loading loading-spinner loading-sm" />
            Menambahkan...
          </>
        ) : (
          "Tambah Node"
        )}
      </button>
    </form>
  );
};

// Edit Node Form
const EditNodeForm = ({
  node,
  onSubmit,
  loading,
}: {
  node: NodeItem;
  onSubmit: (data: { id: string; name: string }) => Promise<void>;
  loading: boolean;
}) => {
  const [name, setName] = useState(node.name);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!name.trim()) newErrors.name = "Nama tidak boleh kosong";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await onSubmit({ id: node.id, name: name.trim() });
      setErrors({});
    } catch {
      // Error handled by parent
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <label className="form-control w-full">
        <span className="label-text mb-1 font-medium">Nama Node</span>
        <input
          type="text"
          className={`input input-bordered w-full ${errors.name ? "input-error" : ""}`}
          placeholder="Nama Node"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors({ ...errors, name: "" });
          }}
          disabled={loading}
        />
        {errors.name && <span className="label-text-alt mt-1 text-error text-sm">{errors.name}</span>}
      </label>

      <div className="form-control w-full">
        <span className="label-text mb-1 font-medium">MAC Address</span>
        <div className="input input-bordered input-disabled w-full">{node.mac_address}</div>
        <span className="label-text-alt mt-1 text-xs text-base-content/50">MAC Address tidak dapat diubah</span>
      </div>

      <button className="btn btn-primary w-full" type="submit" disabled={loading}>
        {loading ? (
          <>
            <span className="loading loading-spinner loading-sm" />
            Menyimpan...
          </>
        ) : (
          "Simpan Perubahan"
        )}
      </button>
    </form>
  );
};

// Main Component
export default function DeviceManagementPage() {
  const [tab, setTab] = useState<"gateways" | "nodes">("gateways");
  const [gateways, setGateways] = useState<Gateway[]>([]);
  const [nodes, setNodes] = useState<NodeItem[]>([]);
  const [loadingGateways, setLoadingGateways] = useState(true);
  const [loadingNodes, setLoadingNodes] = useState(true);
  const [submittingGateway, setSubmittingGateway] = useState(false);
  const [submittingNode, setSubmittingNode] = useState(false);
  const [submittingDelete, setSubmittingDelete] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [showGatewayModal, setShowGatewayModal] = useState(false);
  const [showNodeModal, setShowNodeModal] = useState(false);
  const [editingGateway, setEditingGateway] = useState<Gateway | null>(null);
  const [editingNode, setEditingNode] = useState<NodeItem | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    type: "gateway" | "node";
    id: string;
    name: string;
  } | null>(null);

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

  const fetchGateways = async () => {
    try {
      setLoadingGateways(true);
      const response = await api.get<ApiResponse<Gateway[]>>("/api/v1/admin/gateways");
      if (response.data.success) {
        setGateways(response.data.data);
      }
    } catch (error) {
      showToast("Gagal mengambil data gateway", "error");
      console.error(error);
    } finally {
      setLoadingGateways(false);
    }
  };

  const fetchNodes = async () => {
    try {
      setLoadingNodes(true);
      const response = await api.get<ApiResponse<NodeItem[]>>("/api/v1/dashboard/nodes");
      if (response.data.success) {
        setNodes(response.data.data);
      }
    } catch (error) {
      showToast("Gagal mengambil data node", "error");
      console.error(error);
    } finally {
      setLoadingNodes(false);
    }
  };

  useEffect(() => {
    fetchGateways();
    fetchNodes();
  }, []);

  const handleAddGateway = async (data: {
    name: string;
    mac_address: string;
    location: string;
  }) => {
    try {
      setSubmittingGateway(true);
      const response = await api.post<ApiResponse<Gateway>>("/api/v1/admin/gateways", data);
      if (response.data.success) {
        showToast(response.data.message || "Gateway berhasil ditambahkan", "success");
        setShowGatewayModal(false);
        await fetchGateways();
      } else {
        showToast(response.data.message || "Gagal menambahkan gateway", "error");
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal menambahkan gateway";
      showToast(msg, "error");
    } finally {
      setSubmittingGateway(false);
    }
  };

  const handleEditGateway = async (data: {
    id: string;
    name: string;
    location: string;
  }) => {
    try {
      setSubmittingGateway(true);
      const response = await api.put<ApiResponse<Gateway>>("/api/v1/admin/gateways", data);
      if (response.data.success) {
        showToast(response.data.message || "Gateway berhasil diperbarui", "success");
        setShowGatewayModal(false);
        setEditingGateway(null);
        await fetchGateways();
      } else {
        showToast(response.data.message || "Gagal memperbarui gateway", "error");
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal memperbarui gateway";
      showToast(msg, "error");
    } finally {
      setSubmittingGateway(false);
    }
  };

  const handleAddNode = async (data: {
    name: string;
    mac_address: string;
    gateway_id: string;
  }) => {
    try {
      setSubmittingNode(true);
      const response = await api.post<ApiResponse<NodeItem>>("/api/v1/admin/nodes", data);
      if (response.data.success) {
        showToast(response.data.message || "Node berhasil ditambahkan", "success");
        setShowNodeModal(false);
        await fetchNodes();
      } else {
        showToast(response.data.message || "Gagal menambahkan node", "error");
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal menambahkan node";
      showToast(msg, "error");
    } finally {
      setSubmittingNode(false);
    }
  };

  const handleEditNode = async (data: { id: string; name: string }) => {
    try {
      setSubmittingNode(true);
      const response = await api.put<ApiResponse<NodeItem>>("/api/v1/admin/nodes", data);
      if (response.data.success) {
        showToast(response.data.message || "Node berhasil diperbarui", "success");
        setShowNodeModal(false);
        setEditingNode(null);
        await fetchNodes();
      } else {
        showToast(response.data.message || "Gagal memperbarui node", "error");
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal memperbarui node";
      showToast(msg, "error");
    } finally {
      setSubmittingNode(false);
    }
  };

  const handleDeleteGateway = async () => {
    if (!deleteTarget || deleteTarget.type !== "gateway") return;

    try {
      setSubmittingDelete(true);
      const response = await api.delete<ApiResponse<null>>(
        `/api/v1/admin/gateways?id=${deleteTarget.id}`
      );
      if (response.data.success) {
        showToast(response.data.message || "Gateway berhasil dihapus", "success");
        setShowDeleteConfirm(false);
        setDeleteTarget(null);
        await fetchGateways();
      } else {
        showToast(response.data.message || "Gagal menghapus gateway", "error");
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal menghapus gateway";
      showToast(msg, "error");
    } finally {
      setSubmittingDelete(false);
    }
  };

  const handleDeleteNode = async () => {
    if (!deleteTarget || deleteTarget.type !== "node") return;

    try {
      setSubmittingDelete(true);
      const response = await api.delete<ApiResponse<null>>(
        `/api/v1/admin/nodes?id=${deleteTarget.id}`
      );
      if (response.data.success) {
        showToast(response.data.message || "Node berhasil dihapus", "success");
        setShowDeleteConfirm(false);
        setDeleteTarget(null);
        await fetchNodes();
      } else {
        showToast(response.data.message || "Gagal menghapus node", "error");
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal menghapus node";
      showToast(msg, "error");
    } finally {
      setSubmittingDelete(false);
    }
  };

  const openDeleteConfirm = (type: "gateway" | "node", id: string, name: string) => {
    setDeleteTarget({ type, id, name });
    setShowDeleteConfirm(true);
  };

  return (
    <div className="space-y-6">
      <div className="fixed right-4 top-4 z-50 space-y-3">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
        ))}
      </div>

      <div>
        <h1 className="text-3xl font-bold">Device Management</h1>
        <p className="mt-2 text-sm text-base-content/60">
          Kelola gateway dan node IoT yang terhubung dalam sistem
        </p>
      </div>

      <div className="tabs tabs-lifted border-b border-base-300">
        <button
          className={`tab ${tab === "gateways" ? "tab-active" : ""}`}
          onClick={() => setTab("gateways")}
        >
          🌐 Gateway ({gateways.length})
        </button>
        <button
          className={`tab ${tab === "nodes" ? "tab-active" : ""}`}
          onClick={() => setTab("nodes")}
        >
          📡 Nodes ({nodes.length})
        </button>
      </div>

      <div className="rounded-lg border border-base-300 bg-base-100 p-6">
        {tab === "gateways" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Daftar Gateway</h2>
              <button
                className="btn btn-primary btn-sm gap-2"
                onClick={() => {
                  setEditingGateway(null);
                  setShowGatewayModal(true);
                }}
              >
                ➕ Tambah Gateway
              </button>
            </div>
            <GatewayTable
              gateways={gateways}
              loading={loadingGateways}
              onEdit={(gateway) => {
                setEditingGateway(gateway);
                setShowGatewayModal(true);
              }}
              onDelete={(gateway) => openDeleteConfirm("gateway", gateway.id, gateway.name)}
            />
          </div>
        )}

        {tab === "nodes" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Daftar Node</h2>
              <button
                className="btn btn-primary btn-sm gap-2"
                onClick={() => {
                  setEditingNode(null);
                  setShowNodeModal(true);
                }}
              >
                ➕ Tambah Node
              </button>
            </div>
            <NodeTable
              nodes={nodes}
              loading={loadingNodes}
              onEdit={(node) => {
                setEditingNode(node);
                setShowNodeModal(true);
              }}
              onDelete={(node) => openDeleteConfirm("node", node.id, node.name)}
            />
          </div>
        )}
      </div>

      <Modal
        isOpen={showGatewayModal}
        title={editingGateway ? "Edit Gateway" : "Tambah Gateway Baru"}
        onClose={() => {
          setShowGatewayModal(false);
          setEditingGateway(null);
        }}
      >
        {editingGateway ? (
          <EditGatewayForm
            gateway={editingGateway}
            onSubmit={handleEditGateway}
            loading={submittingGateway}
          />
        ) : (
          <AddGatewayForm onSubmit={handleAddGateway} loading={submittingGateway} />
        )}
      </Modal>

      <Modal
        isOpen={showNodeModal}
        title={editingNode ? "Edit Node" : "Tambah Node Baru"}
        onClose={() => {
          setShowNodeModal(false);
          setEditingNode(null);
        }}
      >
        {editingNode ? (
          <EditNodeForm
            node={editingNode}
            onSubmit={handleEditNode}
            loading={submittingNode}
          />
        ) : (
          <AddNodeForm
            gateways={gateways}
            onSubmit={handleAddNode}
            loading={submittingNode}
            gatewaysLoading={loadingGateways}
          />
        )}
      </Modal>

      <ConfirmModal
        isOpen={showDeleteConfirm}
        title="Hapus Perangkat"
        message={`Apakah Anda yakin ingin menghapus ${
          deleteTarget?.type === "gateway" ? "gateway" : "node"
        } "${deleteTarget?.name}"? Tindakan ini tidak dapat dibatalkan.`}
        onConfirm={deleteTarget?.type === "gateway" ? handleDeleteGateway : handleDeleteNode}
        onCancel={() => {
          setShowDeleteConfirm(false);
          setDeleteTarget(null);
        }}
        loading={submittingDelete}
        isDangerous={true}
      />

      <div className="alert alert-info">
        <span>
          ℹ️ Gateway adalah pusat kontrol perangkat IoT. Setiap Node harus terhubung ke Gateway
          untuk dapat berkomunikasi dengan sistem.
        </span>
      </div>
    </div>
  );
}

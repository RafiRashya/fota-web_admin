import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { ApiResponse, NodeItem } from "../../types/api";
import type { Firmware } from "../../pages/FirmwareLibraryPage";

interface DeployModalProps {
  isOpen: boolean;
  firmware: Firmware;
  onClose: () => void;
  onSuccess: () => void;
  onShowToast: (message: string, type: "success" | "error" | "info") => void;
}

export default function DeployModal({
  isOpen,
  firmware,
  onClose,
  onSuccess,
  onShowToast,
}: DeployModalProps) {
  const [nodes, setNodes] = useState<NodeItem[]>([]);
  const [loadingNodes, setLoadingNodes] = useState(true);
  const [deploying, setDeploying] = useState(false);
  const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (isOpen) {
      fetchNodes();
      setSelectedNodeIds([]);
      setSearchQuery("");
    }
  }, [isOpen]);

  const fetchNodes = async () => {
    try {
      setLoadingNodes(true);
      const response = await api.get<ApiResponse<NodeItem[]>>("/api/v1/dashboard/nodes");
      if (response.data.success) {
        setNodes(response.data.data);
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal memuat daftar node";
      onShowToast(msg, "error");
      console.error(error);
    } finally {
      setLoadingNodes(false);
    }
  };

  const handleDeploy = async () => {
    if (selectedNodeIds.length === 0) {
      onShowToast("Pilih setidaknya satu node target", "error");
      return;
    }

    setDeploying(true);
    try {
      const response = await api.post<ApiResponse<{ message?: string }>>(
        "/api/v1/firmware/bulk-trigger",
        {
          node_ids: selectedNodeIds,
          firmware_id: firmware.id,
        }
      );

      if (response.data.success) {
        onShowToast(
          response.data.message || `Berhasil mendaftarkan antrean bulk OTA untuk ${selectedNodeIds.length} node!`,
          "success"
        );
        setSelectedNodeIds([]);
        onSuccess();
      } else {
        onShowToast(response.data.message || "Gagal memicu bulk OTA deployment", "error");
      }
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "Gagal memicu bulk OTA deployment. Coba lagi.";
      onShowToast(msg, "error");
      console.error(error);
    } finally {
      setDeploying(false);
    }
  };

  if (!isOpen) return null;

  const filteredNodes = nodes.filter(
    (node) =>
      node.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      node.mac_address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isAllSelected =
    filteredNodes.length > 0 &&
    filteredNodes.every((node) => selectedNodeIds.includes(node.id));

  const handleSelectAllChange = () => {
    if (isAllSelected) {
      // Deselect all filtered nodes
      setSelectedNodeIds((prev) =>
        prev.filter((id) => !filteredNodes.some((node) => node.id === id))
      );
    } else {
      // Select all filtered nodes
      const idsToAdd = filteredNodes
        .map((node) => node.id)
        .filter((id) => !selectedNodeIds.includes(id));
      setSelectedNodeIds((prev) => [...prev, ...idsToAdd]);
    }
  };

  const handleToggleNode = (id: string) => {
    setSelectedNodeIds((prev) =>
      prev.includes(id)
        ? prev.filter((nodeId) => nodeId !== id)
        : [...prev, id]
    );
  };

  return (
    <dialog className="modal modal-open">
      <div className="modal-box max-w-xl shadow-2xl rounded-2xl border border-base-200">
        {/* Header */}
        <h3 className="font-bold text-xl flex items-center gap-2 text-primary">
          🚀 Deploy Firmware v{firmware.version}
        </h3>
        <p className="py-2 text-sm text-base-content/60">
          Pilih satu atau beberapa perangkat Node target untuk mendaftarkan proses pembaruan firmware (Bulk Update). Pembaruan akan dijalankan secara sekuensial untuk melindungi memori Gateway.
        </p>

        {/* Divider */}
        <div className="divider my-2"></div>

        {/* Firmware Info */}
        <div className="bg-base-200 rounded-xl p-4 mb-4">
          <div className="text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-base-content/60">Target Versi:</span>
              <span className="font-mono font-semibold text-primary">v{firmware.version}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-base-content/60">Ukuran File:</span>
              <span className="font-mono font-semibold">
                {(firmware.file_size / 1024 / 1024).toFixed(2)} MB
              </span>
            </div>
            {firmware.release_notes && (
              <div className="mt-2">
                <span className="text-base-content/60 block mb-1">Catatan Rilis:</span>
                <p className="text-xs text-base-content/70 bg-base-100 p-2 rounded-lg line-clamp-3 font-medium">
                  {firmware.release_notes}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Node Selection Checklist */}
        <div className="form-control w-full mt-4">
          <span className="label-text mb-2 font-semibold text-sm">Pilih Node Target</span>
          
          {/* Search and Select All Bar */}
          <div className="flex gap-2 mb-3 items-center">
            <div className="relative flex-grow">
              <input
                type="text"
                placeholder="Cari Node (Nama / MAC)..."
                className="input input-bordered input-sm w-full pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                disabled={loadingNodes || deploying}
              />
              <svg
                className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-base-content/40"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            
            {filteredNodes.length > 0 && (
              <button
                type="button"
                onClick={handleSelectAllChange}
                className="btn btn-outline btn-xs h-8 text-xs font-semibold px-3"
                disabled={loadingNodes || deploying}
              >
                {isAllSelected ? "Deselect All" : "Select All"}
              </button>
            )}
          </div>

          {/* Node Checklist Container */}
          <div className="border border-base-300 rounded-xl max-h-60 overflow-y-auto bg-base-100 divide-y divide-base-200">
            {loadingNodes ? (
              <div className="p-8 text-center text-sm text-base-content/50 flex flex-col items-center justify-center gap-2">
                <span className="loading loading-spinner loading-md text-primary"></span>
                Memuat daftar node...
              </div>
            ) : filteredNodes.length === 0 ? (
              <div className="p-8 text-center text-sm text-base-content/50">
                {nodes.length === 0 ? "Tidak ada node terdaftar." : "Tidak ada node yang cocok dengan pencarian."}
              </div>
            ) : (
              filteredNodes.map((node) => {
                const isSelected = selectedNodeIds.includes(node.id);
                return (
                  <label
                    key={node.id}
                    className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-base-200/40 transition-colors ${
                      isSelected ? "bg-primary/5" : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="checkbox checkbox-primary checkbox-sm rounded"
                      checked={isSelected}
                      onChange={() => handleToggleNode(node.id)}
                      disabled={deploying}
                    />
                    <div className="flex-grow min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm truncate">{node.name}</span>
                        <span className={`badge badge-sm font-semibold ${
                          node.status === "ONLINE" ? "badge-success text-success-content text-xs" : "badge-ghost text-base-content/50 text-xs"
                        }`}>
                          {node.status}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-base-content/60 mt-0.5">
                        <span className="font-mono text-base-content/40">{node.mac_address}</span>
                        {node.current_firmware?.version && (
                          <span>
                            Versi: <span className="font-mono text-primary font-medium">{node.current_firmware.version}</span>
                          </span>
                        )}
                        {node.last_vbatt !== null && node.last_vbatt !== undefined && (
                          <span className="flex items-center gap-0.5 text-orange-500 font-medium">
                            🔋 {node.last_vbatt.toFixed(2)}V
                          </span>
                        )}
                      </div>
                    </div>
                  </label>
                );
              })
            )}
          </div>
        </div>

        {/* Selection Summary Alert */}
        {selectedNodeIds.length > 0 && (
          <div className="alert alert-info mt-4 py-2 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              <svg className="h-5 w-5 stroke-current shrink-0" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm">
                <strong>{selectedNodeIds.length}</strong> node terpilih untuk pembaruan.
              </span>
            </div>
            <button 
              type="button" 
              onClick={() => setSelectedNodeIds([])} 
              className="btn btn-ghost btn-xs text-xs underline normal-case"
              disabled={deploying}
            >
              Clear
            </button>
          </div>
        )}

        {/* Actions */}
        <div className="modal-action gap-2 mt-6">
          <button
            onClick={onClose}
            className="btn btn-ghost"
            disabled={deploying}
          >
            Batal
          </button>
          <button
            onClick={handleDeploy}
            className="btn btn-primary px-6"
            disabled={deploying || selectedNodeIds.length === 0 || loadingNodes || nodes.length === 0}
          >
            {deploying ? (
              <>
                <span className="loading loading-spinner loading-sm" />
                Mengantrekan...
              </>
            ) : (
              "🚀 Trigger Bulk OTA"
            )}
          </button>
        </div>
      </div>

      {/* Modal Backdrop */}
      <form method="dialog" className="modal-backdrop">
        <button onClick={onClose}>close</button>
      </form>
    </dialog>
  );
}

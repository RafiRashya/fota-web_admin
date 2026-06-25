import { useEffect, useState } from "react";
import { api } from "../lib/api";
import LoadingSpinner from "../components/common/LoadingSpinner";
import type { User, ApiResponse } from "../types/api";

// Toast Component
interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

const Toast = ({ toast, onClose }: { toast: Toast; onClose: () => void }) => {
  const bgColor =
    toast.type === "success"
      ? "bg-success"
      : toast.type === "error"
        ? "bg-error"
        : "bg-info";

  return (
    <div className={`alert ${bgColor} text-white shadow-lg animate-fade-in`}>
      <div className="flex items-center gap-2">
        {toast.type === "success" && <span className="text-lg">✓</span>}
        {toast.type === "error" && <span className="text-lg">✕</span>}
        {toast.type === "info" && <span className="text-lg">ℹ</span>}
        <span>{toast.message}</span>
      </div>
      <button
        onClick={onClose}
        className="ml-auto hover:opacity-70"
      >
        ✕
      </button>
    </div>
  );
};

// Confirmation Modal Component
const ConfirmModal = ({
  isOpen,
  title,
  message,
  confirmText = "Konfirmasi",
  cancelText = "Batal",
  isDangerous = false,
  onConfirm,
  onCancel,
  isLoading = false
}: {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDangerous?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}) => {
  if (!isOpen) return null;

  return (
    <dialog className="modal modal-open">
      <div className="modal-box">
        <h3 className="text-lg font-bold">{title}</h3>
        <p className="py-4 text-sm">{message}</p>
        <div className="modal-action">
          <button
            onClick={onCancel}
            className="btn btn-ghost"
            disabled={isLoading}
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`btn ${isDangerous ? "btn-error" : "btn-primary"} text-white`}
            disabled={isLoading}
          >
            {isLoading ? <span className="loading loading-spinner loading-sm" /> : confirmText}
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button onClick={onCancel} disabled={isLoading}>
          close
        </button>
      </form>
    </dialog>
  );
};

export default function UserManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    isDangerous: false,
    action: null as (() => Promise<void>) | null
  });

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

  const openConfirm = (
    title: string,
    message: string,
    isDangerous: boolean,
    action: () => Promise<void>
  ) => {
    setConfirmModal({
      isOpen: true,
      title,
      message,
      isDangerous,
      action
    });
  };

  const closeConfirm = () => {
    setConfirmModal({ ...confirmModal, isOpen: false });
  };

  const handleConfirmAction = async () => {
    if (confirmModal.action) {
      try {
        setSubmitting(true);
        await confirmModal.action();
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : "Terjadi kesalahan";
        showToast(errMsg, "error");
      } finally {
        setSubmitting(false);
        closeConfirm();
      }
    }
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get<ApiResponse<User[]>>("/api/v1/admin/users");
      if (response.data.success) {
        setUsers(response.data.data);
      } else {
        showToast(response.data.message || "Gagal memuat data pengguna", "error");
      }
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Gagal memuat data pengguna";
      showToast(errMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChangeRole = (user: User) => {
    const newRole = user.role === "ADMIN" ? "USER" : "ADMIN";
    openConfirm(
      "Ubah Role Pengguna",
      `Ubah role ${user.email} dari ${user.role} menjadi ${newRole}?`,
      false,
      async () => {
        try {
          const response = await api.put<ApiResponse<null>>(
            "/api/v1/admin/users/role",
            { user_id: user.id, role: newRole }
          );
          if (response.data.success) {
            showToast(response.data.message || "Role berhasil diubah", "success");
            await fetchUsers();
          } else {
            showToast(response.data.message || "Gagal mengubah role", "error");
          }
        } catch (error) {
          const errMsg = error instanceof Error ? error.message : "Gagal mengubah role";
          showToast(errMsg, "error");
        }
      }
    );
  };

  const handleForceLogout = (user: User) => {
    openConfirm(
      "Force Logout Pengguna",
      `Putuskan sesi ${user.email}? Pengguna akan dipaksa logout.`,
      false,
      async () => {
        try {
          const response = await api.post<ApiResponse<null>>(
            "/api/v1/admin/users/revoke",
            { user_id: user.id }
          );
          if (response.data.success) {
            showToast(response.data.message || "Sesi pengguna berhasil diputus", "success");
            await fetchUsers();
          } else {
            showToast(response.data.message || "Gagal memutus sesi", "error");
          }
        } catch (error) {
          const errMsg = error instanceof Error ? error.message : "Gagal memutus sesi";
          showToast(errMsg, "error");
        }
      }
    );
  };

  const handleDeleteUser = (user: User) => {
    openConfirm(
      "Hapus Pengguna",
      `Apakah Anda yakin ingin menghapus pengguna ${user.email} secara permanen? Tindakan ini tidak dapat dibatalkan.`,
      true,
      async () => {
        try {
          const response = await api.delete<ApiResponse<null>>(
            `/api/v1/admin/users?id=${user.id}`
          );
          if (response.data.success) {
            showToast(response.data.message || "Pengguna berhasil dihapus", "success");
            await fetchUsers();
          } else {
            showToast(response.data.message || "Gagal menghapus pengguna", "error");
          }
        } catch (error) {
          const errMsg = error instanceof Error ? error.message : "Gagal menghapus pengguna";
          showToast(errMsg, "error");
        }
      }
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">User Management</h1>
        <p className="mt-2 text-sm text-base-content/60">
          Kelola pengguna sistem dan atur role akses.
        </p>
      </div>

      {/* Toast Notifications */}
      <div className="fixed right-4 top-4 z-50 space-y-3">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            toast={toast}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>

      {/* Data Table */}
      <div className="overflow-x-auto rounded-lg border border-base-300 bg-base-100">
        <table className="w-full">
          <thead>
            <tr className="border-b border-base-300 bg-base-200">
              <th className="px-6 py-4 text-left font-semibold">Email</th>
              <th className="px-6 py-4 text-left font-semibold">Role</th>
              <th className="px-6 py-4 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-base-content/50">
                  Tidak ada data pengguna.
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-base-200 hover:bg-base-50 transition-colors"
                >
                  <td className="px-6 py-4 font-medium">{user.email}</td>
                  <td className="px-6 py-4">
                    <div className="badge badge-lg font-semibold" style={{
                      backgroundColor: user.role === "ADMIN" ? "#dc2626" : "#16a34a",
                      color: "white"
                    }}>
                      {user.role}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="dropdown dropdown-end flex justify-end">
                      <button
                        tabIndex={0}
                        className="btn btn-ghost btn-xs"
                        disabled={submitting}
                      >
                        ⋮
                      </button>
                      <ul
                        tabIndex={0}
                        className="dropdown-content menu rounded-box border border-base-200 bg-base-100 w-52 p-0 shadow"
                      >
                        <li>
                          <a
                            onClick={() => handleChangeRole(user)}
                            className="hover:bg-base-200 rounded-none"
                          >
                            <span>Ubah Role</span>
                            <span className="text-xs opacity-60">
                              {user.role === "ADMIN" ? "→ USER" : "→ ADMIN"}
                            </span>
                          </a>
                        </li>
                        <li>
                          <a
                            onClick={() => handleForceLogout(user)}
                            className="hover:bg-base-200 rounded-none"
                          >
                            Force Logout
                          </a>
                        </li>
                        <li>
                          <a
                            onClick={() => handleDeleteUser(user)}
                            className="text-error hover:bg-error/10 rounded-none"
                          >
                            Hapus Akun
                          </a>
                        </li>
                      </ul>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        isDangerous={confirmModal.isDangerous}
        onConfirm={handleConfirmAction}
        onCancel={closeConfirm}
        isLoading={submitting}
      />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-base-300 bg-base-100 p-6">
          <p className="text-sm text-base-content/60">Total Pengguna</p>
          <p className="text-3xl font-bold">{users.length}</p>
        </div>
        <div className="rounded-lg border border-base-300 bg-base-100 p-6">
          <p className="text-sm text-base-content/60">Admin</p>
          <p className="text-3xl font-bold">{users.filter((u) => u.role === "ADMIN").length}</p>
        </div>
        <div className="rounded-lg border border-base-300 bg-base-100 p-6">
          <p className="text-sm text-base-content/60">User Reguler</p>
          <p className="text-3xl font-bold">{users.filter((u) => u.role === "USER").length}</p>
        </div>
      </div>
    </div>
  );
}

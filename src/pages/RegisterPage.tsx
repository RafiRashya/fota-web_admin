import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import type { ApiResponse } from "../types/api";

// Toast Component
interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

const Toast = ({ toast, onClose }: { toast: Toast; onClose: () => void }) => {
  const bgColor = toast.type === "success" ? "bg-success" : "bg-error";

  return (
    <div className={`alert ${bgColor} text-white shadow-lg animate-fade-in`}>
      <div className="flex items-center gap-2">
        {toast.type === "success" && <span className="text-lg">✓</span>}
        {toast.type === "error" && <span className="text-lg">✕</span>}
        <span>{toast.message}</span>
      </div>
      <button onClick={onClose} className="ml-auto hover:opacity-70">
        ✕
      </button>
    </div>
  );
};

// Validation helpers
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password: string): boolean => {
  return password.length >= 6;
};

const validatePasswordMatch = (password: string, confirmPassword: string): boolean => {
  return password === confirmPassword && password.length > 0;
};

interface FormErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export default function RegisterPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Show toast notification
  const showToast = (message: string, type: "success" | "error" | "info" = "info") => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Remove toast
  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!email.trim()) {
      newErrors.email = "Email tidak boleh kosong";
    } else if (!validateEmail(email)) {
      newErrors.email = "Format email tidak valid";
    }

    if (!password) {
      newErrors.password = "Password tidak boleh kosong";
    } else if (!validatePassword(password)) {
      newErrors.password = "Password minimal 6 karakter";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Konfirmasi password tidak boleh kosong";
    } else if (!validatePasswordMatch(password, confirmPassword)) {
      newErrors.confirmPassword = "Password tidak cocok";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const response = await api.post<ApiResponse<null>>("/api/v1/auth/register", {
        email: email.trim(),
        password: password
      });

      if (response.data.success) {
        showToast(response.data.message || "Registrasi berhasil! Silakan login.", "success");

        // Clear form
        setEmail("");
        setPassword("");
        setConfirmPassword("");
        setErrors({});

        // Auto redirect after 1.5 seconds
        setTimeout(() => {
          navigate("/login", { replace: true });
        }, 1500);
      } else {
        showToast(response.data.message || "Registrasi gagal", "error");
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Terjadi kesalahan saat registrasi";
      showToast(errorMessage, "error");
      console.error("Register error:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-100 via-teal-50 to-cyan-100 p-4">
      {/* Toast Container */}
      <div className="fixed right-4 top-4 z-50 space-y-3">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
        ))}
      </div>

      {/* Main Card */}
      <div className="card w-full max-w-md bg-base-100 shadow-2xl">
        <div className="card-body">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Daftar Akun</h1>
            <p className="mt-2 text-sm text-base-content/70">
              Buat akun baru untuk mengakses dashboard SHM
            </p>
          </div>

          {/* Form */}
          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Email Input */}
            <label className="form-control w-full">
              <span className="label-text mb-2 font-medium">Email</span>
              <input
                type="email"
                className={`input input-bordered w-full transition-colors ${
                  errors.email ? "input-error" : "focus:input-primary"
                }`}
                placeholder="user@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  // Clear error when user starts typing
                  if (errors.email) {
                    setErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                disabled={loading}
              />
              {errors.email && (
                <span className="label-text-alt mt-1 text-error font-medium">{errors.email}</span>
              )}
            </label>

            {/* Password Input */}
            <label className="form-control w-full">
              <span className="label-text mb-2 font-medium">Password</span>
              <input
                type="password"
                className={`input input-bordered w-full transition-colors ${
                  errors.password ? "input-error" : "focus:input-primary"
                }`}
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  // Clear error when user starts typing
                  if (errors.password || errors.confirmPassword) {
                    setErrors((prev) => ({
                      ...prev,
                      password: undefined,
                      confirmPassword: undefined
                    }));
                  }
                }}
                disabled={loading}
              />
              {errors.password && (
                <span className="label-text-alt mt-1 text-error font-medium">{errors.password}</span>
              )}
            </label>

            {/* Confirm Password Input */}
            <label className="form-control w-full">
              <span className="label-text mb-2 font-medium">Konfirmasi Password</span>
              <input
                type="password"
                className={`input input-bordered w-full transition-colors ${
                  errors.confirmPassword ? "input-error" : "focus:input-primary"
                }`}
                placeholder="Ulangi password Anda"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  // Clear error when user starts typing
                  if (errors.confirmPassword) {
                    setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                  }
                }}
                disabled={loading}
              />
              {errors.confirmPassword && (
                <span className="label-text-alt mt-1 text-error font-medium">
                  {errors.confirmPassword}
                </span>
              )}
            </label>

            {/* Submit Button */}
            <button
              className="btn btn-primary w-full mt-6 text-white"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Mendaftar...
                </>
              ) : (
                "Daftar Akun"
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="divider my-4">atau</div>

          {/* Login Link */}
          <p className="text-center text-sm text-base-content/70">
            Sudah punya akun?{" "}
            <a
              href="/login"
              className="link link-primary font-semibold hover:link-hover"
            >
              Masuk di sini
            </a>
          </p>

          {/* Info Box */}
          <div className="alert alert-info mt-6 text-sm">
            <span>
              ℹ️ Password Anda akan di-enkripsi dan disimpan dengan aman di server kami.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

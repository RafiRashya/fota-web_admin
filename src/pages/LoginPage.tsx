import { FormEvent, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../contexts/AuthContext";
import type { ApiResponse, LoginData } from "../types/api";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await api.post<ApiResponse<LoginData>>("/api/v1/auth/login", {
        email,
        password
      });

      const payload = response.data.data;
      const accessToken = payload.token ?? payload.access_token;
      if (!accessToken) {
        throw new Error("Token tidak tersedia pada response login");
      }

      login(payload.user, accessToken, payload.refresh_token);
      navigate(from ?? "/dashboard/overview", { replace: true });
    } catch (err) {
      setError("Login gagal. Cek email/password Anda.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-100 via-teal-50 to-cyan-100 p-4">
      <div className="card w-full max-w-md bg-base-100 shadow-xl">
        <div className="card-body">
          <h1 className="text-2xl font-bold">Admin Login</h1>
          <p className="text-sm text-base-content/70">Masuk untuk memantau SHM dan mengelola FOTA</p>

          <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
            <label className="form-control w-full">
              <span className="label-text mb-1">Email</span>
              <input
                type="email"
                className="input input-bordered w-full"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label className="form-control w-full">
              <span className="label-text mb-1">Password</span>
              <input
                type="password"
                className="input input-bordered w-full"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            {error && <div className="alert alert-error text-sm">{error}</div>}

            <button className="btn btn-primary w-full" type="submit" disabled={loading}>
              {loading ? <span className="loading loading-spinner loading-sm" /> : "Login"}
            </button>
          </form>

          {/* Register Link */}
          <p className="mt-4 text-center text-sm text-base-content/70">
            Belum punya akun?{" "}
            <a
              href="/register"
              className="link link-primary font-semibold hover:link-hover"
            >
              Daftar di sini
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

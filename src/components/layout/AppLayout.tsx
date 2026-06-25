import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { api } from "../../lib/api";
import { useAuth } from "../../contexts/AuthContext";

export default function AppLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  async function handleLogout() {
    const refreshToken = localStorage.getItem("shm_refresh_token");

    try {
      await api.post("/api/v1/auth/logout", { 
        refresh_token: refreshToken 
      });
    } catch {
      // Do nothing, local logout is still needed
    } finally {
      logout();
      navigate("/login", { replace: true });
    }
  }

  const isAdmin = user?.role === "ADMIN";

  return (
    <div className="min-h-screen bg-base-200">
      <div className="drawer lg:drawer-open">
        <input id="dashboard-drawer" type="checkbox" className="drawer-toggle" />
        <div className="drawer-content flex flex-col">
          <header className="navbar border-b border-base-300 bg-base-100 px-4">
            <div className="flex-none lg:hidden">
              <label htmlFor="dashboard-drawer" className="btn btn-square btn-ghost">
                <span className="text-xl">☰</span>
              </label>
            </div>
            <div className="flex-1">
              <h1 className="text-lg font-semibold">SHM & FOTA Admin Dashboard</h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-end gap-1">
                <span className="hidden text-sm font-medium md:inline">{user?.email}</span>
                <span className="badge badge-sm" style={{
                  backgroundColor: user?.role === "ADMIN" ? "#dc2626" : "#16a34a",
                  color: "white"
                }}>
                  {user?.role}
                </span>
              </div>
              <button onClick={handleLogout} className="btn btn-sm btn-error text-white">
                Logout
              </button>
            </div>
          </header>

          <main className="p-4 md:p-6">
            <Outlet />
          </main>
        </div>

        <aside className="drawer-side z-20">
          <label htmlFor="dashboard-drawer" className="drawer-overlay" />
          <div className="min-h-full w-72 border-r border-base-300 bg-base-100 p-4">
            <div className="mb-6 rounded-box bg-gradient-to-r from-emerald-500 to-teal-500 p-4 text-white">
              <p className="text-xs uppercase tracking-wide opacity-80">Control Center</p>
              <h2 className="text-xl font-bold">Remote Maintenance</h2>
            </div>

            {/* Public Menu */}
            <div className="mb-6">
              <p className="px-4 text-xs font-semibold uppercase text-base-content/50">Menu Utama</p>
              <ul className="menu gap-1 p-0">
                <li>
                  <NavLink
                    to="/dashboard/overview"
                    className={({ isActive }) => (isActive ? "active" : "")}
                  >
                    📊 Overview & Telemetry
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/dashboard/nodes"
                    className={({ isActive }) => (isActive ? "active" : "")}
                  >
                    📡 Status Alat
                  </NavLink>
                </li>
              </ul>
            </div>

            {/* Admin Only Menu */}
            {isAdmin && (
              <div>
                <p className="px-4 text-xs font-semibold uppercase text-base-content/50">Area Admin</p>
                <ul className="menu gap-1 p-0">
                  <li>
                    <NavLink
                      to="/dashboard/devices"
                      className={({ isActive }) => (isActive ? "active" : "")}
                    >
                      🖥️ Device Management
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/dashboard/fota"
                      className={({ isActive }) => (isActive ? "active" : "")}
                    >
                      ⬆️ Upload Firmware
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/dashboard/ota-logs"
                      className={({ isActive }) => (isActive ? "active" : "")}
                    >
                      📜 Riwayat OTA
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/dashboard/firmware-library"
                      className={({ isActive }) => (isActive ? "active" : "")}
                    >
                      📚 Firmware Library
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/dashboard/users"
                      className={({ isActive }) => (isActive ? "active" : "")}
                    >
                      👥 User Management
                    </NavLink>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

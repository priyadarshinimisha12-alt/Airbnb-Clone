import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { verifyAdminSession } from "../../services/adminService";
import AdminSidebar from "../components/AdminSidebar";
import AdminHeader from "../components/AdminHeader";

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sessionVerified, setSessionVerified] = useState(false);

  useEffect(() => {
    let active = true;

    verifyAdminSession()
      .then(() => {
        if (active) setSessionVerified(true);
      })
      .catch((err) => {
        if (!active) return;
        const status = err.response?.status;
        if (status === 401) {
          logout();
          navigate("/admin/login", { replace: true });
        } else if (status === 403) {
          navigate("/", { replace: true });
        }
      });

    return () => {
      active = false;
    };
  }, [logout, navigate]);

  const handleLogout = () => {
    logout({ redirectTo: "/" });
  };

  return (
    <div className="min-h-screen flex bg-neutral-50 dark:bg-[#121212] text-neutral-900 dark:text-neutral-100 transition-colors duration-200">
      <AdminSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          user={user}
          onOpenSidebar={() => setSidebarOpen(true)}
          onLogout={handleLogout}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet context={{ sessionVerified }} />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

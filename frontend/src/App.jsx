import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { WishlistProvider } from "./context/WishlistContext";
import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import WelcomePage from "./pages/WelcomePage";
import UserAuthPage from "./pages/UserAuthPage";
import Home from "./pages/Home";
import PropertyDetails from "./pages/PropertyDetails";
import SearchResults from "./pages/SearchResults";
import Wishlist from "./pages/Wishlist";
import BookingPage from "./pages/BookingPage";
import MyBookings from "./pages/MyBookings";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import AdminLayout from "./admin/layouts/AdminLayout";
import AdminLogin from "./admin/pages/AdminLogin";
import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminProperties from "./admin/pages/AdminProperties";
import AdminPropertyForm from "./admin/pages/AdminPropertyForm";
import AdminBookings from "./admin/pages/AdminBookings";
import AdminBookingDetails from "./admin/pages/AdminBookingDetails";
import AdminAvailability from "./admin/pages/AdminAvailability";
import AdminGuests from "./admin/pages/AdminGuests";
import AdminReviews from "./admin/pages/AdminReviews";
import AdminProfile from "./admin/pages/AdminProfile";

const RootEntry = () => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <WelcomePage />;
  }

  if (user?.role === "host") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return (
    <MainLayout>
      <Home />
    </MainLayout>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WishlistProvider>
          <BrowserRouter>
          <Routes>
            {/* Initial Entry Point & User / Admin Auth */}
            <Route path="/" element={<RootEntry />} />
            <Route path="/user/login" element={<UserAuthPage key="user-login" initialMode="login" />} />
            <Route path="/login" element={<UserAuthPage key="login" initialMode="login" />} />
            <Route path="/signup" element={<UserAuthPage key="signup" initialMode="signup" />} />
            <Route path="/admin/login" element={<AdminLogin key="admin-login" initialMode="login" />} />
            <Route path="/admin/register" element={<AdminLogin key="admin-register" initialMode="signup" />} />

            {/* Customer Website Routes */}
            <Route element={<MainLayout />}>
              <Route path="/search" element={<SearchResults />} />
              <Route path="/property/:id" element={<PropertyDetails />} />
              <Route
                path="/wishlist"
                element={
                  <ProtectedRoute
                    allowedRoles={["customer"]}
                    unauthenticatedRedirect="/user/login"
                    unauthorizedRedirect="/admin/dashboard"
                  >
                    <Wishlist />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/book/:id"
                element={
                  <ProtectedRoute
                    allowedRoles={["customer"]}
                    unauthenticatedRedirect="/user/login"
                    unauthorizedRedirect="/admin/dashboard"
                  >
                    <BookingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/booking/:id"
                element={
                  <ProtectedRoute
                    allowedRoles={["customer"]}
                    unauthenticatedRedirect="/user/login"
                    unauthorizedRedirect="/admin/dashboard"
                  >
                    <BookingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-bookings"
                element={
                  <ProtectedRoute
                    allowedRoles={["customer"]}
                    unauthenticatedRedirect="/user/login"
                    unauthorizedRedirect="/admin/dashboard"
                  >
                    <MyBookings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute
                    allowedRoles={["customer"]}
                    unauthenticatedRedirect="/user/login"
                    unauthorizedRedirect="/admin/dashboard"
                  >
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Route>

            {/* Property Owner (Admin) Portal Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute
                  allowedRoles={["host"]}
                  unauthenticatedRedirect="/admin/login"
                  unauthorizedRedirect="/"
                >
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="properties" element={<AdminProperties />} />
              <Route
                path="properties/new"
                element={<AdminPropertyForm key="create-property" mode="create" />}
              />
              <Route
                path="properties/:id/edit"
                element={<AdminPropertyForm key="edit-property" mode="edit" />}
              />
              <Route path="bookings" element={<AdminBookings />} />
              <Route path="bookings/:id" element={<AdminBookingDetails />} />
              <Route path="availability" element={<AdminAvailability />} />
              <Route path="guests" element={<AdminGuests />} />
              <Route path="reviews" element={<AdminReviews />} />
              <Route path="profile" element={<AdminProfile />} />
              <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
            </Route>
          </Routes>
          </BrowserRouter>
        </WishlistProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { ToastProvider } from './context/ToastContext';
import { Toast } from './components/Toast';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { ProductDetail } from './pages/ProductDetail';
import { Login } from './pages/Login';
import { AdminLogin } from './pages/AdminLogin';
import { MyOrders } from './pages/MyOrders';
import { CustomerProfile } from './pages/CustomerProfile';
import { AdminLayout } from './pages/admin/AdminLayout';
import { ManageOrders } from './pages/admin/ManageOrders';
import { ManageProducts } from './pages/admin/ManageProducts';
import { ManageCategories } from './pages/admin/ManageCategories';
import { ManageBanners } from './pages/admin/ManageBanners';
import { ManageAdmins } from './pages/admin/ManageAdmins';
import { ManageUsers } from './pages/admin/ManageUsers';
import { AdminProfile } from './pages/admin/AdminProfile';

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/login" element={<Login />} />
                <Route path="/admin-login" element={<AdminLogin />} />
                <Route
                  path="/orders"
                  element={
                    <ProtectedRoute requiredRole="customer">
                      <MyOrders />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute requiredRole="customer">
                      <CustomerProfile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<ManageOrders />} />
                  <Route path="products" element={<ManageProducts />} />
                  <Route path="categories" element={<ManageCategories />} />
                  <Route path="banners" element={<ManageBanners />} />
                  <Route path="users" element={<ManageUsers />} />
                  <Route path="admins" element={<ManageAdmins />} />
                  <Route path="settings" element={<AdminProfile />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              <Toast />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;

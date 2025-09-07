import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { LoginPage } from "@/pages/auth/LoginPage";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { POSPage } from "./pages/pos/POSPage";
import { SalesInvoicesPage } from "./pages/sales/SalesInvoicesPage";
import { ProductsPage } from "./pages/inventory/ProductsPage";
import { ReturnsPage } from "./pages/returns/ReturnsPage";
import { InventoryDashboard } from "./pages/inventory/InventoryDashboard";
import { CategoriesPage } from "./pages/inventory/CategoriesPage";
import { PurchaseInvoicesPage } from "./pages/purchases/PurchaseInvoicesPage";
import { SuppliersPage } from "./pages/suppliers/SuppliersPage";
import { ExpensesPage } from "./pages/expenses/ExpensesPage";
import { ReportsPage } from "./pages/reports/ReportsPage";
import { UsersPage } from "./pages/users/UsersPage";
import { SettingsPage } from "./pages/settings/SettingsPage";
import { AuditPage } from "./pages/audit/AuditPage";

const queryClient = new QueryClient();

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  
  console.log('ProtectedRoute: user =', user);
  console.log('ProtectedRoute: isLoading =', isLoading);
  
  if (isLoading) {
    console.log('ProtectedRoute: إظهار شاشة التحميل');
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  if (!user) {
    console.log('ProtectedRoute: لا يوجد مستخدم، إعادة توجيه إلى /login');
    return <Navigate to="/login" replace />;
  }
  
  console.log('ProtectedRoute: مستخدم موثق، إظهار المحتوى');
  return <DashboardLayout>{children}</DashboardLayout>;
}

// App Routes Component - This must be inside AuthProvider
function AppRoutes() {
  const { user } = useAuth();
  
  console.log('AppRoutes: المستخدم الحالي =', user);
  console.log('AppRoutes: المسار الحالي =', window.location.pathname);
  
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      
      {/* Simplified root route - direct redirect without ProtectedRoute wrapper */}
      <Route path="/" element={
        user?.role === 'admin' ? <Navigate to="/dashboard" replace /> : 
        user?.role === 'pos' ? <Navigate to="/pos" replace /> :
        <Navigate to="/login" replace />
      } />
      
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Index />
        </ProtectedRoute>
      } />
      
      <Route path="/pos" element={
        <ProtectedRoute>
          <POSPage />
        </ProtectedRoute>
      } />

      <Route path="/sales/invoices" element={
        <ProtectedRoute>
          <SalesInvoicesPage />
        </ProtectedRoute>
      } />

      <Route path="/inventory/products" element={
        <ProtectedRoute>
          <ProductsPage />
        </ProtectedRoute>
      } />

      <Route path="/returns" element={
        <ProtectedRoute>
          <ReturnsPage />
        </ProtectedRoute>
      } />

      <Route path="/inventory/dashboard" element={
        <ProtectedRoute>
          <InventoryDashboard />
        </ProtectedRoute>
      } />

      <Route path="/categories" element={
        <ProtectedRoute>
          <CategoriesPage />
        </ProtectedRoute>
      } />

      <Route path="/purchase-invoices" element={
        <ProtectedRoute>
          <PurchaseInvoicesPage />
        </ProtectedRoute>
      } />

      <Route path="/suppliers" element={
        <ProtectedRoute>
          <SuppliersPage />
        </ProtectedRoute>
      } />

      <Route path="/expenses" element={
        <ProtectedRoute>
          <ExpensesPage />
        </ProtectedRoute>
      } />

      <Route path="/reports" element={
        <ProtectedRoute>
          <ReportsPage />
        </ProtectedRoute>
      } />

      <Route path="/users" element={
        <ProtectedRoute>
          <UsersPage />
        </ProtectedRoute>
      } />

      <Route path="/settings" element={
        <ProtectedRoute>
          <SettingsPage />
        </ProtectedRoute>
      } />

      <Route path="/audit" element={
        <ProtectedRoute>
          <AuditPage />
        </ProtectedRoute>
      } />
      
      {/* Catch-all route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="system" storageKey="store-ui-theme">
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import ProtectedRoute from "./auth/ProtectedRoute";

import ClientLayout from "./layouts/ClientLayout";
import AdminLayout from "./layouts/AdminLayout";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import LandingPage from "./pages/public/LandingPage";

import ClientProfile from "./pages/client/ClientProfile";
import Products from "./pages/client/Products";
import Cart from "./pages/client/Cart";
import Orders from "./pages/client/Orders";
import Payments from "./pages/client/Payments";
import Recommendations from "./pages/client/Recommendations";
import SemanticSearch from "./pages/client/SemanticSearch";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminPayments from "./pages/admin/AdminPayments";
import FraudAlerts from "./pages/admin/FraudAlerts";
import SmartBI from "./pages/admin/SmartBI";
import ChurnAnalysis from "./pages/admin/ChurnAnalysis";
import FraudAnalysis from "./pages/admin/FraudAnalysis";
import EventLogs from "./pages/admin/EventLogs";
import KafkaMonitoring from "./pages/admin/KafkaMonitoring";
import AnalyticsPipeline from "./pages/admin/AnalyticsPipeline";
import MLTrainingData from "./pages/admin/MLTrainingData";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/client/profile"
            element={
              <ProtectedRoute role="client">
                <ClientLayout>
                  <ClientProfile />
                </ClientLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/products"
            element={
              <ProtectedRoute role="client">
                <ClientLayout>
                  <Products />
                </ClientLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/cart"
            element={
              <ProtectedRoute role="client">
                <ClientLayout>
                  <Cart />
                </ClientLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/orders"
            element={
              <ProtectedRoute role="client">
                <ClientLayout>
                  <Orders />
                </ClientLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/payments"
            element={
              <ProtectedRoute role="client">
                <ClientLayout>
                  <Payments />
                </ClientLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/client/recommendations"
            element={
              <ProtectedRoute role="client">
                <ClientLayout>
                  <Recommendations />
                </ClientLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/client/semantic-search"
            element={
              <ProtectedRoute role="client">
                <ClientLayout>
                  <SemanticSearch />
                </ClientLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute role="admin">
                <AdminLayout>
                  <AdminDashboard />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/orders"
            element={
              <ProtectedRoute role="admin">
                <AdminLayout>
                  <AdminOrders />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/products"
            element={
              <ProtectedRoute role="admin">
                <AdminLayout>
                  <AdminProducts />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/customers"
            element={
              <ProtectedRoute role="admin">
                <AdminLayout>
                  <AdminCustomers />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/payments"
            element={
              <ProtectedRoute role="admin">
                <AdminLayout>
                  <AdminPayments />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/events"
            element={
              <ProtectedRoute role="admin">
                <AdminLayout>
                  <EventLogs />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/kafka-monitoring"
            element={
              <ProtectedRoute role="admin">
                <AdminLayout>
                  <KafkaMonitoring />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/pipeline"
            element={
              <ProtectedRoute role="admin">
                <AdminLayout>
                  <AnalyticsPipeline />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/ml-training-data"
            element={
              <ProtectedRoute role="admin">
                <AdminLayout>
                  <MLTrainingData />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/smartbi"
            element={
              <ProtectedRoute role="admin">
                <AdminLayout>
                  <SmartBI />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/fraud-alerts"
            element={
              <ProtectedRoute role="admin">
                <AdminLayout>
                  <FraudAlerts />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/churn"
            element={
              <ProtectedRoute role="admin">
                <AdminLayout>
                  <ChurnAnalysis />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/fraud-analysis"
            element={
              <ProtectedRoute role="admin">
                <AdminLayout>
                  <FraudAnalysis />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
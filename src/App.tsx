import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "@/components/Layout/MainLayout";
import ProtectedRoute from "@/components/Common/ProtectedRoute";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import BatchesList from "@/pages/Batches/List";
import BatchesNew from "@/pages/Batches/New";
import BatchesDetail from "@/pages/Batches/Detail";
import InspectionList from "@/pages/Inspection/List";
import InspectionNew from "@/pages/Inspection/New";
import HarvestList from "@/pages/Harvest/List";
import HarvestNew from "@/pages/Harvest/New";
import Processing from "@/pages/Processing";
import Supplies from "@/pages/Supplies";
import SystemUsers from "@/pages/System/Users";
import SystemConfig from "@/pages/System/Config";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={
            <ProtectedRoute allowedRoles={['owner', 'worker']}>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="batches">
            <Route index element={
              <ProtectedRoute allowedRoles={['owner', 'worker']}>
                <BatchesList />
              </ProtectedRoute>
            } />
            <Route path="new" element={
              <ProtectedRoute allowedRoles={['owner']}>
                <BatchesNew />
              </ProtectedRoute>
            } />
            <Route path=":id" element={
              <ProtectedRoute allowedRoles={['owner', 'worker']}>
                <BatchesDetail />
              </ProtectedRoute>
            } />
          </Route>
          <Route path="inspection">
            <Route index element={
              <ProtectedRoute allowedRoles={['owner', 'worker']}>
                <InspectionList />
              </ProtectedRoute>
            } />
            <Route path="new" element={
              <ProtectedRoute allowedRoles={['owner', 'worker']}>
                <InspectionNew />
              </ProtectedRoute>
            } />
          </Route>
          <Route path="harvest">
            <Route index element={
              <ProtectedRoute allowedRoles={['owner', 'worker']}>
                <HarvestList />
              </ProtectedRoute>
            } />
            <Route path="new" element={
              <ProtectedRoute allowedRoles={['owner', 'worker']}>
                <HarvestNew />
              </ProtectedRoute>
            } />
          </Route>
          <Route path="processing" element={
            <ProtectedRoute allowedRoles={['owner', 'worker']}>
              <Processing />
            </ProtectedRoute>
          } />
          <Route path="supplies" element={
            <ProtectedRoute allowedRoles={['owner', 'worker']}>
              <Supplies />
            </ProtectedRoute>
          } />
          <Route path="system">
            <Route path="users" element={
              <ProtectedRoute allowedRoles={['owner']}>
                <SystemUsers />
              </ProtectedRoute>
            } />
            <Route path="config" element={
              <ProtectedRoute allowedRoles={['owner']}>
                <SystemConfig />
              </ProtectedRoute>
            } />
          </Route>
        </Route>
      </Routes>
    </Router>
  );
}

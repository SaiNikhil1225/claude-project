import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { SidebarProvider } from './contexts/SidebarContext';
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import SignIn from './pages/SignIn/SignIn';
import Navbar from './components/Navbar/Navbar';
import Sidebar from './components/Sidebar/Sidebar';
import Dashboard from './pages/Dashboard';
import Companies from './pages/Companies/Companies';
import Subscriptions from './pages/Subscriptions/Subscriptions';
import Packages from './pages/Packages/Packages';
import Domain from './pages/Domain/Domain';
import PurchaseTransaction from './pages/PurchaseTransaction/PurchaseTransaction';

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <AuthProvider>
          <SidebarProvider>
            <Routes>
              {/* Public Route - Sign In */}
              <Route path="/signin" element={<SignIn />} />

              {/* Protected Routes */}
              <Route
                path="/*"
                element={
                  <ProtectedRoute>
                    <div className="flex h-screen bg-gray-50 overflow-hidden">
                      <Sidebar />
                      <div className="flex flex-col flex-1 overflow-hidden">
                        <Navbar />
                        <main className="flex-1 overflow-y-auto overflow-x-hidden">
                          <ErrorBoundary>
                            <Routes>
                              <Route path="/" element={<Dashboard />} />
                              <Route path="/companies" element={<Companies />} />
                              <Route path="/subscriptions" element={<Subscriptions />} />
                              <Route path="/packages" element={<Packages />} />
                              <Route path="/domain" element={<Domain />} />
                              <Route path="/transactions" element={<PurchaseTransaction />} />
                              <Route path="*" element={<Navigate to="/" replace />} />
                            </Routes>
                          </ErrorBoundary>
                        </main>
                      </div>
                    </div>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </SidebarProvider>
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  );
}

export default App;

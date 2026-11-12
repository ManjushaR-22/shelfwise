/**
 * App.tsx
 * Master routing tree, Layout wrapper, and Context providers.
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';

// Pages
import { LoginPage } from './pages/auth/LoginPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { CatalogPage } from './pages/CatalogPage';
import { BookDetailPage } from './pages/BookDetailPage';
import { IssueReturnPage } from './pages/admin/IssueReturnPage';
import { ReservationsPage } from './pages/admin/ReservationsPage';
import { OverdueFinesPage } from './pages/admin/OverdueFinesPage';
import { ManageMembersPage } from './pages/admin/ManageMembersPage';
import { ReportsPage } from './pages/admin/ReportsPage';
import { DsaLabPage } from './pages/admin/DsaLabPage';

import { StudentDashboard } from './pages/student/StudentDashboard';
import { MyBorrowingsPage } from './pages/student/MyBorrowingsPage';
import { StudentReservationsPage } from './pages/student/StudentReservationsPage';
import { StudentRecentlyViewedPage } from './pages/student/StudentRecentlyViewedPage';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

const RootRedirect: React.FC = () => {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} replace />;
};

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Direct Librarian Dashboard on Root */}
            <Route path="/" element={<Layout><AdminDashboard /></Layout>} />
            <Route path="/dashboard" element={<Layout><AdminDashboard /></Layout>} />

            {/* Main Library Management Routes */}
            <Route path="/books" element={<Layout><CatalogPage /></Layout>} />
            <Route path="/book/:id" element={<Layout><BookDetailPage /></Layout>} />
            <Route path="/circulation" element={<Layout><IssueReturnPage /></Layout>} />
            <Route path="/reservations" element={<Layout><ReservationsPage /></Layout>} />
            <Route path="/overdue" element={<Layout><OverdueFinesPage /></Layout>} />
            <Route path="/members" element={<Layout><ManageMembersPage /></Layout>} />
            <Route path="/reports" element={<Layout><ReportsPage /></Layout>} />

            {/* Legacy/Admin Aliases */}
            <Route path="/catalog" element={<Layout><CatalogPage /></Layout>} />
            <Route path="/admin/dashboard" element={<Layout><AdminDashboard /></Layout>} />
            <Route path="/admin/issue-return" element={<Layout><IssueReturnPage /></Layout>} />
            <Route path="/admin/reservations" element={<Layout><ReservationsPage /></Layout>} />
            <Route path="/admin/overdue" element={<Layout><OverdueFinesPage /></Layout>} />
            <Route path="/admin/members" element={<Layout><ManageMembersPage /></Layout>} />
            <Route path="/admin/reports" element={<Layout><ReportsPage /></Layout>} />
            <Route path="/admin/dsa-lab" element={<Layout><DsaLabPage /></Layout>} />

            {/* Student View Routes */}
            <Route path="/student/dashboard" element={<Layout><StudentDashboard /></Layout>} />
            <Route path="/student/history" element={<Layout><MyBorrowingsPage /></Layout>} />
            <Route path="/student/reservations" element={<Layout><StudentReservationsPage /></Layout>} />
            <Route path="/student/recently-viewed" element={<Layout><StudentRecentlyViewedPage /></Layout>} />

            {/* Auth / Login Route if requested */}
            <Route path="/login" element={<LoginPage />} />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;

// now i have library where i have 4-5 componet 1 thing
// i can also add seprarte component in our ishan-ui
// change happen in package index.ts and vite.config.ts
// now i want config file 



import { AnimatePresence } from 'framer-motion';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider } from './context/AuthContext';
import RequireAuth from './components/RequireAuth';
import GuestOnly from './components/GuestOnly';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import EmailSentPage from './pages/EmailSentPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import DashboardPage from './pages/DashboardPage';
import NotFoundPage from './pages/NotFoundPage';
import Home from '../src/pages/Home'

// things to add first alignment fix if i start it come in 
// start all things then how i can use this as i want we have
// to fix this then second adjusting shape of pils 
// can adjust font size  

function AnimatedRoutes() {
  const location = useLocation();
  const navigate = useNavigate();
  const { pathname } = useLocation();


  return (
    <>

      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route
            path="/login"
            element={
              <GuestOnly>
                <LoginPage />
              </GuestOnly>
            }
          />
          <Route
            path="/register"
            element={
              <GuestOnly>
                <RegisterPage />
              </GuestOnly>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <GuestOnly>
                <ForgotPasswordPage />
              </GuestOnly> // not access when login 
            }
          />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          <Route path="/email-sent" element={<EmailSentPage />} />
          <Route path="/verify-email/:token" element={<VerifyEmailPage />} />

          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <DashboardPage />
              </RequireAuth> // access only when login
            }
          />

          <Route path="/" element={<LoginPage/>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'rgba(15,15,26,0.9)',
            color: '#F5F5FA',
            border: '1px solid rgba(255,255,255,0.08)',
            backdropFilter: 'blur(12px)',
            fontSize: '13px',
          },
          success: { iconTheme: { primary: '#33F2E0', secondary: '#0F0F1A' } },
          error: { iconTheme: { primary: '#FF5C8A', secondary: '#0F0F1A' } },
        }}
      />
      <AnimatedRoutes />
    </AuthProvider>
  );
}

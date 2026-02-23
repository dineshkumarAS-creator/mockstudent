import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { PredictionProvider } from './context/PredictionContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Upload from './pages/Upload';
import Results from './pages/Results';
import History from './pages/History';

/** Inner component so AnimatePresence can access location via hook */
function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected */}
        <Route path="/upload" element={<ProtectedRoute><Upload /></ProtectedRoute>} />
        <Route path="/results" element={<ProtectedRoute><Results /></ProtectedRoute>} />
        <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <AuthProvider>
      <PredictionProvider>
        <Router>
          <div className="min-h-screen flex flex-col animated-bg">
            <Navbar />
            <main className="flex-grow relative z-10">
              <AnimatedRoutes />
            </main>

            {/* Footer */}
            <footer
              className="relative z-10 py-6 px-4 border-t text-center"
              style={{ borderColor: 'rgba(32,72,140,0.2)' }}
            >
              <p className="text-label text-slate-700">
                © {new Date().getFullYear()} IrisAI Medical Diagnostics ·
                Built for clinical education · Not a diagnostic device
              </p>
            </footer>
          </div>
        </Router>
      </PredictionProvider>
    </AuthProvider>
  );
}

export default App;

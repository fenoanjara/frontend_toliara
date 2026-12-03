import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Etudiants from './pages/Etudiants';
import Inscriptions from './pages/Inscriptions';
import Bourses from './pages/Bourses';
import PassageNiveau from './pages/PassageNiveau';
import Utilisateurs from './pages/Utilisateurs';
import Rapports from './pages/Rapports';
import Parametres from './pages/Parametres'; // ⚠️ NOUVEL IMPORT

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Route publique */}
          <Route path="/login" element={<Login />} />

          {/* Routes protégées par le Layout */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/etudiants" element={<Etudiants />} />
              <Route path="/inscriptions" element={<Inscriptions />} />
              <Route path="/bourses" element={<Bourses />} />
              <Route path="/passage-niveau" element={<PassageNiveau />} />
              <Route path="/rapports" element={<Rapports />} />
              <Route path="/utilisateurs" element={<Utilisateurs />} />
              <Route path="/parametres" element={<Parametres />} /> {/* ⚠️ NOUVELLE ROUTE */}
            </Route>
          </Route>

          {/* Redirection par défaut */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import ClientDashboard from './pages/ClientDashboard';
import AgentDashboard from './pages/AgentDashboard';
import ProtectedRoute from './components/ProtectedRoute';

function App() {

    return (
        <BrowserRouter>
            <Routes>
                {/* Pages Publiques */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* --- ZONE SÉCURISÉE CLIENT --- */}
                <Route
                    path="/client"
                    element={
                        <ProtectedRoute allowedRoles={['CLIENT']}>
                            <ClientDashboard />
                        </ProtectedRoute>
                    }
                />

                {/* --- ZONE SÉCURISÉE AGENT (ADMIN) --- */}
                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute allowedRoles={['AGENT_GUICHET']}>
                            <AgentDashboard />
                        </ProtectedRoute>
                    }
                />

                {/* Redirection par défaut */}
                <Route path="/" element={<Navigate to="/login" />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
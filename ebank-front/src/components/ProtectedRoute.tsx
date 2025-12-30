import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react'; // <--- AJOUT IMPORTANT

interface ProtectedRouteProps {
  children: ReactNode; // <--- CORRECTION (au lieu de JSX.Element)
  allowedRoles: string[];
}

const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const token = localStorage.getItem('token');
  const roles = JSON.parse(localStorage.getItem('roles') || "[]");

  // 1. Pas connecté ? -> Retour à la case Login
  if (!token) {
    return <Navigate to="/login" />;
  }

  // 2. Connecté mais mauvais rôle ? -> Message d'erreur "Accès Interdit"
  const hasRole = roles.some((role: string) => allowedRoles.includes(role));
  if (!hasRole) {
    return (
        <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
          <div className="alert alert-danger text-center shadow p-5">
            <h4 className="alert-heading fw-bold">⛔ Accès Refusé</h4>
            <p className="lead mt-3">
              Vous n’avez pas le droit d’accéder à cette fonctionnalité. <br/>
              Veuillez contacter votre administrateur.
            </p>
            <button className="btn btn-outline-danger mt-3" onClick={() => window.history.back()}>
              Retour
            </button>
          </div>
        </div>
    );
  }

  // 3. Tout est OK ? -> On affiche la page demandée
  return <>{children}</>; // <--- Utilisation de fragments pour être sûr de retourner un noeud valide
};

export default ProtectedRoute;
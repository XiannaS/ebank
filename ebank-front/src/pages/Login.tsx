import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/api';
import { Lock, User, LogIn } from 'lucide-react';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            const data = await authService.login({ login: username, password });

            localStorage.setItem('token', data.token);
            localStorage.setItem('roles', JSON.stringify(data.roles));
            localStorage.setItem('login', data.login);

            // Redirection selon le rôle (RG_3 : Client par défaut, Agent pour Admin)
            if (data.roles.includes('AGENT_GUICHET')) {
                navigate('/admin');
            } else {
                navigate('/client');
            }

        } catch (err) {
            setError("Identifiant ou mot de passe incorrect");
        }
    };

    return (
        // FIX CENTRAGE : Utilisation de position-fixed pour garantir le plein écran
        <div className="d-flex justify-content-center align-items-center min-vh-100 w-100 bg-light position-fixed top-0 start-0">
            <div className="card shadow-lg border-0" style={{ width: '400px', maxWidth: '90%' }}>
                <div className="card-body p-5">
                    <div className="text-center mb-4">
                        <div className="bg-primary text-white rounded-circle d-inline-flex p-3 mb-3">
                            <LogIn size={32} />
                        </div>
                        <h3 className="fw-bold text-primary">Connexion eBank</h3>
                        <p className="text-muted">Accédez à votre espace sécurisé</p>
                    </div>

                    {error && <div className="alert alert-danger text-center" role="alert">{error}</div>}

                    <form onSubmit={handleLogin}>
                        <div className="mb-3">
                            <label className="form-label fw-bold">Identifiant</label>
                            <div className="input-group">
                                <span className="input-group-text bg-light"><User size={18} /></span>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Votre login"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="mb-4">
                            <label className="form-label fw-bold">Mot de passe</label>
                            <div className="input-group">
                                <span className="input-group-text bg-light"><Lock size={18} /></span>
                                <input
                                    type="password"
                                    className="form-control"
                                    placeholder="Votre mot de passe"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary w-100 py-2 fw-bold shadow-sm mb-3">
                            Se connecter
                        </button>

                        <div className="text-center">
                            <p className="text-muted small mb-0">Pas encore de compte ?</p>
                            <Link to="/register" className="text-primary fw-bold text-decoration-none">
                                Créer un compte Client
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;
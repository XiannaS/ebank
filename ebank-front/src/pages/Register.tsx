import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/api';
import { UserPlus, Lock, User, ArrowLeft } from 'lucide-react';

const Register = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            await authService.register({ login: username, password });
            setSuccess(true);
            setTimeout(() => navigate('/login'), 2000);
        } catch (err: any) {
            if (err.response && err.response.data) {
                setError(err.response.data);
            } else {
                setError("Erreur lors de l'inscription. Réessayez.");
            }
        }
    };

    return (
        // MEME CORRECTION QUE LOGIN : Centrage parfait
        <div className="d-flex align-items-center justify-content-center min-vh-100">
            <div className="card shadow-lg border-0" style={{ width: '400px', maxWidth: '90%' }}>
                <div className="card-body p-5">

                    <Link to="/login" className="text-decoration-none text-muted mb-3 d-inline-block">
                        <ArrowLeft size={16} /> Retour
                    </Link>

                    <div className="text-center mb-4">
                        <div className="bg-success text-white rounded-circle d-inline-flex p-3 mb-3">
                            <UserPlus size={32} />
                        </div>
                        <h3 className="fw-bold text-success">Inscription</h3>
                        <p className="text-muted">Rejoignez eBank dès aujourd'hui</p>
                    </div>

                    {success ? (
                        <div className="alert alert-success text-center">
                            Compte créé avec succès ! <br/> Redirection vers le login...
                        </div>
                    ) : (
                        <form onSubmit={handleRegister}>
                            {error && <div className="alert alert-danger text-center">{error}</div>}

                            <div className="mb-3">
                                <label className="form-label fw-bold">Identifiant</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><User size={18} /></span>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="ex: monPseudo"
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
                                        placeholder="Min 6 caractères"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <button type="submit" className="btn btn-success w-100 py-2 fw-bold shadow-sm">
                                S'inscrire
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Register;
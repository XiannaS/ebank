import { useEffect, useState } from 'react';
import { clientService, accountService, authService } from '../services/api'; // Assure-toi d'avoir authService si tu veux vraiment changer le MDP
import { useNavigate } from 'react-router-dom';
import { Users, CreditCard, Shield, LogOut, LayoutDashboard, Search, Lock, XCircle, CheckCircle } from 'lucide-react';

const AgentDashboard = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'clients' | 'accounts' | 'security'>('clients');

    // Données
    const [clients, setClients] = useState<any[]>([]);
    const [accounts, setAccounts] = useState<any[]>([]);
    const [msg, setMsg] = useState({ type: '', text: '' });

    const agentLogin = localStorage.getItem('login') || 'Agent';

    // Formulaires
    const [newClient, setNewClient] = useState({ nom: '', prenom: '', email: '', numeroIdentite: '', dateNaissance: '', adresse: '' });
    const [newAccount, setNewAccount] = useState({ clientId: '', soldeInitial: 0, type: 'COURANT', decouvert: 0 });

    // État pour le changement de mot de passe
    const [passwordData, setPasswordData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });

    // --- CHARGEMENT ---
    useEffect(() => {
        loadClients();
        loadAccounts();
    }, []);

    const loadClients = async () => {
        try {
            const data = await clientService.getAll();
            setClients(data);
        } catch (e) { console.error("Erreur clients", e); }
    };

    const loadAccounts = async () => {
        try {
            const data = await accountService.getAll();
            setAccounts(data);
        } catch (e) { console.error("Erreur comptes", e); }
    };

    const showMsg = (type: 'success' | 'error', text: string) => {
        setMsg({ type, text });
        setTimeout(() => setMsg({ type: '', text: '' }), 5000);
    };

    const getClientName = (clientId: number) => {
        const client = clients.find(c => c.id === clientId);
        return client ? `${client.nom} ${client.prenom}` : 'Client Inconnu';
    };

    // --- ACTIONS ---

    const handleCreateClient = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await clientService.create(newClient);
            showMsg('success', "✅ Client créé !");
            loadClients();
            setNewClient({ nom: '', prenom: '', email: '', numeroIdentite: '', dateNaissance: '', adresse: '' });
        } catch (err: any) { showMsg('error', "❌ " + (err.response?.data || err.message)); }
    };

    const handleCreateAccount = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await accountService.create({
                ...newAccount,
                clientId: Number(newAccount.clientId),
                decouvert: newAccount.type === 'EPARGNE' ? 0 : newAccount.decouvert
            });
            showMsg('success', "✅ Compte créé !");
            loadAccounts();
        } catch (err: any) { showMsg('error', "❌ " + err.message); }
    };

    const handleChangeStatus = async (accountId: number, newStatus: string) => {
        try {
            await accountService.updateStatus(accountId, newStatus);
            showMsg('success', `Statut mis à jour : ${newStatus}`);
            loadAccounts();
        } catch (err) {
            showMsg('error', "Erreur lors de la mise à jour");
        }
    };
    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            showMsg('error', "❌ Les nouveaux mots de passe ne correspondent pas.");
            return;
        }

        try {
            // 👇 C'EST ICI QU'ON ACTIVE LE VRAI APPEL 👇
            await authService.changePassword({
                oldPassword: passwordData.oldPassword,
                newPassword: passwordData.newPassword
            });

            showMsg('success', "✅ Mot de passe modifié avec succès !"); // J'ai retiré "(Simulation)"
            setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err: any) {
            showMsg('error', "❌ Erreur : " + (err.response?.data || err.message));
        }
    };

    return (
        <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f4f6f9' }}>

            {/* SIDEBAR GAUCHE (FIXE) */}
            <div className="d-flex flex-column flex-shrink-0 p-3 text-white bg-dark" style={{ width: '280px', height: '100vh', position: 'sticky', top: 0, zIndex: 1000 }}>
                <div className="d-flex align-items-center mb-4 px-2 mt-2">
                    <LayoutDashboard className="me-2 text-warning" size={28} />
                    <span className="fs-4 fw-bold">Admin Panel</span>
                </div>
                <div className="mb-4 px-2 text-white-50 small border-bottom border-secondary pb-3">
                    Connecté : <strong className="text-white">{agentLogin}</strong>
                </div>
                <ul className="nav nav-pills flex-column mb-auto gap-2">
                    <li><button className={`nav-link text-white w-100 text-start py-3 ${activeTab === 'clients' ? 'active bg-primary' : ''}`} onClick={() => setActiveTab('clients')}><Users size={20} className="me-3" /> Clients</button></li>
                    <li><button className={`nav-link text-white w-100 text-start py-3 ${activeTab === 'accounts' ? 'active bg-primary' : ''}`} onClick={() => setActiveTab('accounts')}><CreditCard size={20} className="me-3" /> Comptes</button></li>
                    <li><button className={`nav-link text-white w-100 text-start py-3 ${activeTab === 'security' ? 'active bg-primary' : ''}`} onClick={() => setActiveTab('security')}><Shield size={20} className="me-3" /> Sécurité</button></li>
                </ul>
                <div className="mt-auto pt-3 border-top border-secondary">
                    <button className="btn btn-danger w-100 py-2 d-flex align-items-center justify-content-center" onClick={() => { localStorage.clear(); navigate('/login'); }}><LogOut size={18} className="me-2" /> Déconnexion</button>
                </div>
            </div>

            {/* CONTENU PRINCIPAL */}
            <div className="flex-grow-1 p-5" style={{ overflowY: 'auto' }}>

                <h2 className="fw-bold text-dark mb-4 border-bottom pb-3">
                    {activeTab === 'clients' && "Gestion des Clients"}
                    {activeTab === 'accounts' && "Gestion des Comptes"}
                    {activeTab === 'security' && "Sécurité Agent"}
                </h2>

                {msg.text && <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'} shadow-sm mb-4`}>{msg.text}</div>}

                {/* 1. VUE CLIENTS */}
                {activeTab === 'clients' && (
                    <div className="card shadow-sm border-0 bg-white p-5" style={{ borderRadius: '12px' }}>
                        <form onSubmit={handleCreateClient}>
                            <h4 className="text-primary fw-bold mb-4">Nouveau Client</h4>
                            <div className="row g-4">
                                <div className="col-md-6"><label className="fw-bold">Nom</label><input className="form-control form-control-lg bg-light" value={newClient.nom} onChange={e => setNewClient({...newClient, nom: e.target.value})} required /></div>
                                <div className="col-md-6"><label className="fw-bold">Prénom</label><input className="form-control form-control-lg bg-light" value={newClient.prenom} onChange={e => setNewClient({...newClient, prenom: e.target.value})} required /></div>
                                <div className="col-md-6"><label className="fw-bold">Email</label><input type="email" className="form-control form-control-lg bg-light" value={newClient.email} onChange={e => setNewClient({...newClient, email: e.target.value})} required /></div>
                                <div className="col-md-6"><label className="fw-bold">CIN</label><input className="form-control form-control-lg bg-light" value={newClient.numeroIdentite} onChange={e => setNewClient({...newClient, numeroIdentite: e.target.value})} required /></div>
                                <div className="col-md-6"><label className="fw-bold">Date Naissance</label><input type="date" className="form-control form-control-lg bg-light" value={newClient.dateNaissance} onChange={e => setNewClient({...newClient, dateNaissance: e.target.value})} required /></div>
                                <div className="col-md-6"><label className="fw-bold">Adresse</label><input className="form-control form-control-lg bg-light" value={newClient.adresse} onChange={e => setNewClient({...newClient, adresse: e.target.value})} required /></div>
                            </div>
                            <button className="btn btn-primary btn-lg mt-5 px-5 fw-bold w-100">Créer le Client</button>
                        </form>
                    </div>
                )}

                {/* 2. VUE COMPTES */}
                {activeTab === 'accounts' && (
                    <div className="card shadow-sm border-0 bg-white p-5" style={{ borderRadius: '12px' }}>
                        <h4 className="text-primary fw-bold mb-4">🆕 Ouvrir un nouveau compte</h4>
                        <form onSubmit={handleCreateAccount} className="mb-5 border-bottom pb-5">
                            <div className="row g-4 align-items-end">
                                <div className="col-md-4">
                                    <label className="form-label fw-bold">Client</label>
                                    <select className="form-select form-select-lg bg-light" onChange={e => setNewAccount({...newAccount, clientId: e.target.value})} required>
                                        <option value="">-- Sélectionner --</option>
                                        {clients.map(c => <option key={c.id} value={c.id}>{c.nom} {c.prenom} ({c.numeroIdentite})</option>)}
                                    </select>
                                </div>
                                <div className="col-md-3">
                                    <label className="form-label fw-bold">Type</label>
                                    <select className="form-select form-select-lg bg-light" value={newAccount.type} onChange={e => setNewAccount({...newAccount, type: e.target.value})}>
                                        <option value="COURANT">Courant</option>
                                        <option value="EPARGNE">Épargne</option>
                                    </select>
                                </div>
                                <div className="col-md-3">
                                    <label className="form-label fw-bold">Solde Init.</label>
                                    <input type="number" className="form-control form-control-lg bg-light" placeholder="0.00" onChange={e => setNewAccount({...newAccount, soldeInitial: Number(e.target.value)})} required />
                                </div>
                                <div className="col-md-2">
                                    <button className="btn btn-success btn-lg w-100 fw-bold">Valider</button>
                                </div>

                                {newAccount.type === 'COURANT' && (
                                    <div className="col-md-3 mt-2">
                                        <label className="form-label small text-muted">Découvert Autorisé</label>
                                        <input type="number" className="form-control form-control-sm bg-light" value={newAccount.decouvert} onChange={e => setNewAccount({...newAccount, decouvert: Number(e.target.value)})} />
                                    </div>
                                )}
                            </div>
                        </form>

                        <h4 className="text-dark fw-bold mb-3"><Search className="me-2"/> Gestion des comptes</h4>
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                <tr>
                                    <th>RIB</th>
                                    <th>Client</th>
                                    <th>Type</th>
                                    <th>Solde</th>
                                    <th>Statut</th>
                                    <th>Action</th>
                                </tr>
                                </thead>
                                <tbody>
                                {accounts.length === 0 ? (
                                    <tr><td colSpan={6} className="text-center py-4 text-muted">Aucun compte trouvé.</td></tr>
                                ) : (
                                    accounts.map((acc: any) => (
                                        <tr key={acc.id}>
                                            <td className="font-monospace small text-muted">{acc.rib}</td>
                                            <td className="fw-bold">{getClientName(acc.clientId)}</td>
                                            <td>
                                                <span className={`badge ${acc.type === 'EPARGNE' ? 'bg-warning text-dark' : 'bg-info text-dark'}`}>
                                                    {acc.type || 'COURANT'}
                                                </span>
                                            </td>
                                            <td className="fw-bold">{acc.solde.toLocaleString('fr-FR')} MAD</td>
                                            <td>
                                                <span className={`badge ${acc.status === 'OUVERT' ? 'bg-success' : 'bg-danger'}`}>
                                                    {acc.status}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="btn-group btn-group-sm">
                                                    <button className="btn btn-outline-warning" onClick={() => handleChangeStatus(acc.id, 'BLOQUE')} title="Bloquer">
                                                        <Lock size={14}/>
                                                    </button>
                                                    <button className="btn btn-outline-danger" onClick={() => handleChangeStatus(acc.id, 'CLOTURE')} title="Clôturer">
                                                        <XCircle size={14}/>
                                                    </button>
                                                    <button className="btn btn-outline-success" onClick={() => handleChangeStatus(acc.id, 'OUVERT')} title="Activer">
                                                        <CheckCircle size={14}/>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* 3. VUE SÉCURITÉ (AMÉLIORÉE) */}
                {activeTab === 'security' && (
                    <div className="row justify-content-center">
                        <div className="col-xl-8 col-lg-10">
                            <div className="card border-0 shadow-sm p-4 p-lg-5 rounded-4">
                                <h3 className="fw-bold mb-4 text-warning border-bottom pb-3">Modifier mon mot de passe</h3>
                                <form onSubmit={handleChangePassword}>
                                    <div className="mb-4">
                                        <label className="form-label fw-bold">Ancien mot de passe</label>
                                        <input type="password" className="form-control form-control-lg bg-light border-0" required value={passwordData.oldPassword} onChange={e => setPasswordData({...passwordData, oldPassword: e.target.value})} />
                                    </div>
                                    <div className="row g-4 mb-4">
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold">Nouveau mot de passe</label>
                                            <input type="password" className="form-control form-control-lg bg-light border-0" required value={passwordData.newPassword} onChange={e => setPasswordData({...passwordData, newPassword: e.target.value})} />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold">Confirmer le nouveau</label>
                                            <input type="password" className="form-control form-control-lg bg-light border-0" required value={passwordData.confirmPassword} onChange={e => setPasswordData({...passwordData, confirmPassword: e.target.value})} />
                                        </div>
                                    </div>
                                    <button className="btn btn-warning btn-lg w-100 py-3 fw-bold rounded-pill shadow-sm text-dark">Sauvegarder les modifications</button>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

export default AgentDashboard;
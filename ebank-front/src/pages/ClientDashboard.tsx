import { useEffect, useState } from 'react';
import { clientService, accountService, operationService, authService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import {
    Wallet, LogOut, ArrowRightLeft, ShieldCheck,
    LayoutDashboard, Copy, Calendar, ArrowUpRight,
    ArrowDownLeft, ChevronLeft, ChevronRight, AlertCircle
} from 'lucide-react';

const ClientDashboard = () => {
    const navigate = useNavigate();

    // --- DONNÉES ---
    const [client, setClient] = useState<any>(null);
    const [accounts, setAccounts] = useState<any[]>([]);

    // État pour le compte sélectionné
    const [selectedAccount, setSelectedAccount] = useState<any>(null);

    // Pagination et Opérations
    const [operations, setOperations] = useState<any[]>([]);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0); // CORRECTION TS6133: Utilisé maintenant dans le bouton Suivant
    const ITEMS_PER_PAGE = 5;

    // États d'interface
    const [loading, setLoading] = useState(true); // CORRECTION TS6133: Utilisé pour l'affichage conditionnel
    const [loadingOps, setLoadingOps] = useState(false);
    const [activeView, setActiveView] = useState<'home' | 'transfer' | 'settings'>('home');
    const [msg, setMsg] = useState({ type: '', text: '' });

    // Formulaires
    const [transferData, setTransferData] = useState({ ribSource: '', ribDestination: '', montant: 0, libelle: '' });
    const [passwordData, setPasswordData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });

    // --- CHARGEMENT INITIAL ---
    useEffect(() => {
        const init = async () => {
            setLoading(true);
            try {
                const login = localStorage.getItem('login');
                if (login) {
                    const clientData = await clientService.getByEmail(login);
                    setClient(clientData);

                    const accountsData = await accountService.getByClientId(clientData.id);
                    setAccounts(accountsData);

                    if (accountsData.length > 0) {
                        setSelectedAccount(accountsData[0]);
                        setTransferData(prev => ({...prev, ribSource: accountsData[0].rib}));
                    }
                }
            } catch (e) {
                console.error("Erreur chargement:", e);
            } finally {
                setLoading(false);
            }
        };
        init();
    }, []);

    // --- CHARGEMENT DES OPÉRATIONS ---
    useEffect(() => {
        if (selectedAccount) {
            fetchOperations(selectedAccount.id, currentPage);
        }
    }, [selectedAccount, currentPage]);

    const fetchOperations = async (accountId: number, page: number) => {
        setLoadingOps(true);
        try {
            const response = await operationService.getByAccountId(accountId, page, ITEMS_PER_PAGE);
            if (response.content) {
                setOperations(response.content);
                setTotalPages(response.totalPages);
            } else if (Array.isArray(response)) {
                setOperations(response);
            }
        } catch (err) {
            console.error("Erreur opérations", err);
        } finally {
            setLoadingOps(false);
        }
    };

    // --- LOGIQUE MÉTIER ---
    const handleAccountChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const accId = parseInt(e.target.value);
        const acc = accounts.find(a => a.id === accId);
        if (acc) {
            setSelectedAccount(acc);
            setCurrentPage(0);
        }
    };

    const handleTransfer = async (e: React.FormEvent) => {
        e.preventDefault();
        setMsg({ type: '', text: '' });

        const sourceAcc = accounts.find(a => a.rib === transferData.ribSource);
        if (!sourceAcc) return showMsg('error', "Compte source introuvable.");

        if (sourceAcc.status !== 'OUVERT') {
            return showMsg('error', "⛔ Ce compte est bloqué ou clôturé.");
        }
        if (sourceAcc.solde < transferData.montant) {
            return showMsg('error', "⛔ Solde insuffisant.");
        }

        try {
            await operationService.transfer(transferData);
            showMsg('success', "✅ Virement effectué avec succès !");

            if (client) {
                const accs = await accountService.getByClientId(client.id);
                setAccounts(accs);
                // CORRECTION TS7006: Ajout du type explicite (a: any)
                const updatedCurrent = accs.find((a: any) => a.id === sourceAcc.id);
                if (updatedCurrent) {
                    setSelectedAccount(updatedCurrent);
                    fetchOperations(updatedCurrent.id, 0);
                }
            }
            setTransferData(prev => ({...prev, ribDestination: '', montant: 0, libelle: ''}));
        } catch (err: any) {
            showMsg('error', "❌ Erreur : " + (err.response?.data || "Vérifiez le RIB destinataire."));
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) return showMsg('error', "❌ Les mots de passe ne correspondent pas");
        try {
            await authService.changePassword({ login: localStorage.getItem('login'), oldPassword: passwordData.oldPassword, newPassword: passwordData.newPassword });
            showMsg('success', "✅ Mot de passe mis à jour !");
            setTimeout(() => { localStorage.clear(); navigate('/login'); }, 1500);
        } catch (err: any) { showMsg('error', "❌ Erreur sécurité : Vérifiez l'ancien mot de passe."); }
    };

    const showMsg = (type: 'success' | 'error', text: string) => {
        setMsg({ type, text });
        setTimeout(() => setMsg({ type: '', text: '' }), 5000);
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        showMsg('success', '📋 RIB copié !');
    };

    // CORRECTION TS6133: Utilisation de loading pour afficher un spinner au chargement initial
    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center vh-100" style={{ backgroundColor: '#f0f2f5' }}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Chargement...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f0f2f5' }}>

            {/* SIDEBAR GAUCHE (FIXE) */}
            <div className="d-flex flex-column flex-shrink-0 p-3 text-white bg-dark" style={{ width: '280px', height: '100vh', position: 'sticky', top: 0, zIndex: 1000 }}>
                <div className="d-flex align-items-center mb-4 px-3 mt-3">
                    <div className="bg-primary p-2 rounded-3 me-2"><Wallet size={24} /></div>
                    <span className="fs-4 fw-bold">Ma Banque</span>
                </div>
                <hr className="opacity-25 mx-3" />
                <ul className="nav nav-pills flex-column mb-auto px-2 gap-2">
                    <li><button className={`nav-link text-white w-100 text-start py-3 px-3 d-flex align-items-center ${activeView === 'home' ? 'bg-primary shadow' : 'opacity-75'}`} onClick={() => setActiveView('home')} style={{borderRadius: '10px'}}><LayoutDashboard size={20} className="me-3" /> Mes Comptes</button></li>
                    <li><button className={`nav-link text-white w-100 text-start py-3 px-3 d-flex align-items-center ${activeView === 'transfer' ? 'bg-primary shadow' : 'opacity-75'}`} onClick={() => setActiveView('transfer')} style={{borderRadius: '10px'}}><ArrowRightLeft size={20} className="me-3" /> Virement</button></li>
                    <li><button className={`nav-link text-white w-100 text-start py-3 px-3 d-flex align-items-center ${activeView === 'settings' ? 'bg-primary shadow' : 'opacity-75'}`} onClick={() => setActiveView('settings')} style={{borderRadius: '10px'}}><ShieldCheck size={20} className="me-3" /> Sécurité</button></li>
                </ul>
                <div className="mt-auto px-2 pb-3">
                    <div className="bg-white bg-opacity-10 p-3 rounded mb-3 text-truncate">
                        <small className="d-block opacity-75">Connecté en tant que</small>
                        <strong>{client ? `${client.prenom} ${client.nom}` : '...'}</strong>
                    </div>
                    <button className="btn btn-danger w-100 py-2 rounded-3 d-flex align-items-center justify-content-center" onClick={() => { localStorage.clear(); navigate('/login'); }}><LogOut size={18} className="me-2" /> Déconnexion</button>
                </div>
            </div>

            {/* CONTENU PRINCIPAL */}
            <div className="flex-grow-1 p-4 p-md-5" style={{ overflowY: 'auto' }}>

                {msg.text && (
                    <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'} shadow-sm mb-4 d-flex align-items-center`}>
                        <AlertCircle className="me-2"/> {msg.text}
                    </div>
                )}

                {/* --- VUE 1 : DASHBOARD --- */}
                {activeView === 'home' && (
                    <>
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h2 className="fw-bold text-dark mb-0">Mes Comptes</h2>
                            {accounts.length > 0 && (
                                <div className="d-flex align-items-center bg-white p-2 rounded-3 shadow-sm">
                                    <span className="text-muted small me-2 fw-bold text-uppercase px-2">Compte actif :</span>
                                    <select className="form-select border-0 bg-light fw-bold" style={{width: 'auto', minWidth: '200px'}} onChange={handleAccountChange} value={selectedAccount?.id || ''}>
                                        {accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.rib.substring(0, 16)}...</option>)}
                                    </select>
                                </div>
                            )}
                        </div>

                        {selectedAccount ? (
                            <div className="row g-4">
                                {/* CARTE SOLDE (LARGEUR CORRIGÉE) */}
                                <div className="col-12 col-xl-6"> {/* Prend moitié écran sur grand écran, tout sur petit */}
                                    <div className="card border-0 shadow text-white overflow-hidden position-relative h-100"
                                         style={{ background: 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)', borderRadius: '20px', minHeight: '220px' }}>
                                        <div className="card-body p-4 p-lg-5 position-relative z-1 d-flex flex-column justify-content-between">
                                            <div>
                                                <div className="d-flex justify-content-between align-items-start mb-3">
                                                    <p className="opacity-75 text-uppercase fw-bold mb-0">Solde Disponible</p>
                                                    <span className={`badge ${selectedAccount.status === 'OUVERT' ? 'bg-success' : 'bg-danger'}`}>{selectedAccount.status}</span>
                                                </div>
                                                <h1 className="fw-bold mb-0 text-nowrap">
                                                    {selectedAccount.solde.toLocaleString('fr-FR', {minimumFractionDigits: 2})} <span className="fs-4 opacity-75">MAD</span>
                                                </h1>
                                            </div>
                                            <div className="mt-4 pt-3 border-top border-white border-opacity-10">
                                                <p className="mb-1 small opacity-50">RIB</p>
                                                <div className="d-flex align-items-center">
                                                    <span className="font-monospace fs-6 me-2 text-truncate">{selectedAccount.rib}</span>
                                                    <Copy size={16} className="cursor-pointer hover-scale" onClick={() => copyToClipboard(selectedAccount.rib)}/>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* BOUTON D'ACTION RAPIDE */}
                                <div className="col-12 col-xl-6">
                                    <div className="card border-0 shadow-sm h-100 rounded-4 bg-white d-flex align-items-center justify-content-center p-5 text-center">
                                        <div>
                                            <h4 className="fw-bold mb-3">Besoin d'envoyer de l'argent ?</h4>
                                            <p className="text-muted mb-4">Effectuez vos virements instantanément et en toute sécurité.</p>
                                            <button className="btn btn-primary btn-lg px-5 rounded-pill shadow-sm" onClick={() => setActiveView('transfer')}>
                                                <ArrowRightLeft size={20} className="me-2"/> Effectuer un virement
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* TABLEAU OPÉRATIONS */}
                                <div className="col-12">
                                    <div className="card border-0 shadow-sm rounded-4 mt-2">
                                        <div className="card-header bg-white border-0 py-4 px-4">
                                            <h5 className="fw-bold mb-0">Historique des Opérations</h5>
                                        </div>
                                        <div className="table-responsive">
                                            <table className="table table-hover align-middle mb-0">
                                                <thead className="bg-light">
                                                <tr>
                                                    <th className="px-4 py-3 text-muted small fw-bold">TYPE</th>
                                                    <th className="py-3 text-muted small fw-bold">DATE</th>
                                                    <th className="py-3 text-muted small fw-bold">LIBELLÉ</th>
                                                    <th className="px-4 py-3 text-muted small fw-bold text-end">MONTANT</th>
                                                </tr>
                                                </thead>
                                                <tbody>
                                                {loadingOps ? (
                                                    <tr><td colSpan={4} className="text-center py-5"><span className="spinner-border text-primary"/></td></tr>
                                                ) : operations.length === 0 ? (
                                                    <tr><td colSpan={4} className="text-center py-5 text-muted">Aucune opération récente.</td></tr>
                                                ) : (
                                                    operations.map((op: any) => (
                                                        <tr key={op.id}>
                                                            <td className="px-4">
                                                                {op.type === 'CREDIT' ? (
                                                                    <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3"><ArrowDownLeft size={14} className="me-1"/> Crédit</span>
                                                                ) : (
                                                                    <span className="badge bg-danger bg-opacity-10 text-danger rounded-pill px-3"><ArrowUpRight size={14} className="me-1"/> Débit</span>
                                                                )}
                                                            </td>
                                                            <td className="text-muted text-nowrap">
                                                                <Calendar size={14} className="me-2 opacity-50"/>
                                                                {new Date(op.dateOperation).toLocaleDateString('fr-FR')} <small>{new Date(op.dateOperation).toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})}</small>
                                                            </td>
                                                            <td className="fw-medium text-truncate" style={{maxWidth: '300px'}}>{op.description || op.libelle || "Virement"}</td>
                                                            <td className={`px-4 text-end fw-bold ${op.type === 'CREDIT' ? 'text-success' : 'text-danger'}`}>
                                                                {op.type === 'DEBIT' && '- '}{op.montant.toLocaleString('fr-FR', {minimumFractionDigits: 2})} MAD
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                                </tbody>
                                            </table>
                                        </div>
                                        <div className="card-footer bg-white border-0 py-3 px-4 d-flex justify-content-between">
                                            <button className="btn btn-outline-secondary btn-sm" disabled={currentPage === 0} onClick={() => setCurrentPage(p => p - 1)}><ChevronLeft size={16}/> Précédent</button>
                                            {/* CORRECTION TS6133: Utilisation de totalPages pour désactiver le bouton */}
                                            <button className="btn btn-outline-secondary btn-sm" disabled={currentPage >= totalPages - 1} onClick={() => setCurrentPage(p => p + 1)}>Suivant <ChevronRight size={16}/></button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="alert alert-info py-5 text-center rounded-4 shadow-sm">Chargement de vos comptes bancaires...</div>
                        )}
                    </>
                )}

                {/* --- VUE 2 : VIREMENT (LARGIE) --- */}
                {activeView === 'transfer' && (
                    <div className="row justify-content-center">
                        <div className="col-xl-9 col-lg-10">
                            <div className="card border-0 shadow-sm p-4 p-lg-5 rounded-4">
                                <h3 className="fw-bold mb-2">Effectuer un virement</h3>
                                <p className="text-muted mb-4 border-bottom pb-3">Remplissez les informations ci-dessous pour transférer de l'argent.</p>

                                <form onSubmit={handleTransfer}>
                                    <div className="row g-4 mb-4">
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold">Compte à débiter</label>
                                            {accounts.length > 1 ? (
                                                <select className="form-select form-select-lg bg-light border-0" value={transferData.ribSource} onChange={e => setTransferData({...transferData, ribSource: e.target.value})}>
                                                    {accounts.map(acc => <option key={acc.id} value={acc.rib}>{acc.rib.substring(0, 20)}... (Solde: {acc.solde} MAD)</option>)}
                                                </select>
                                            ) : (
                                                <input type="text" className="form-control form-control-lg bg-secondary bg-opacity-10 border-0 text-muted" value={accounts[0]?.rib || ''} disabled readOnly />
                                            )}
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold">RIB Bénéficiaire</label>
                                            <input type="text" className="form-control form-control-lg bg-light border-0" placeholder="Entrez le RIB" required value={transferData.ribDestination} onChange={e => setTransferData({...transferData, ribDestination: e.target.value})} />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold">Montant (MAD)</label>
                                            <div className="input-group input-group-lg">
                                                <input type="number" className="form-control bg-light border-0" placeholder="0.00" required min="1" value={transferData.montant} onChange={e => setTransferData({...transferData, montant: Number(e.target.value)})} />
                                                <span className="input-group-text bg-light border-0 fw-bold text-muted">MAD</span>
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold">Motif</label>
                                            <input type="text" className="form-control form-control-lg bg-light border-0" placeholder="Ex: Loyer" required value={transferData.libelle} onChange={e => setTransferData({...transferData, libelle: e.target.value})} />
                                        </div>
                                    </div>
                                    <button className="btn btn-primary btn-lg w-100 py-3 fw-bold rounded-pill shadow-sm">
                                        <ShieldCheck size={20} className="me-2"/> Valider le virement
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                {/* --- VUE 3 : SÉCURITÉ (LARGIE) --- */}
                {activeView === 'settings' && (
                    <div className="row justify-content-center">
                        <div className="col-xl-8 col-lg-10">
                            <div className="card border-0 shadow-sm p-4 p-lg-5 rounded-4">
                                <h3 className="fw-bold mb-4 text-warning border-bottom pb-3">Modifier mon mot de passe</h3>
                                <form onSubmit={handleChangePassword}>
                                    <div className="mb-4">
                                        <label className="form-label fw-bold">Ancien mot de passe</label>
                                        {/* CORRECTION TS2322: 'class' remplacé par 'className' */}
                                        <input type="password" className="form-control form-control-lg bg-light border-0" required onChange={e => setPasswordData({...passwordData, oldPassword: e.target.value})} />
                                    </div>
                                    <div className="row g-4 mb-4">
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold">Nouveau mot de passe</label>
                                            {/* CORRECTION TS2322: 'class' remplacé par 'className' */}
                                            <input type="password" className="form-control form-control-lg bg-light border-0" required onChange={e => setPasswordData({...passwordData, newPassword: e.target.value})} />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold">Confirmer le nouveau</label>
                                            {/* CORRECTION TS2322: 'class' remplacé par 'className' */}
                                            <input type="password" className="form-control form-control-lg bg-light border-0" required onChange={e => setPasswordData({...passwordData, confirmPassword: e.target.value})} />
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

export default ClientDashboard;
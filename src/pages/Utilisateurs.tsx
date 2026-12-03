import { useEffect, useState } from 'react';
import { Plus, X, UserCog, Shield, Lock, Mail, User as UserIcon, Building } from 'lucide-react';
import api from '../lib/api';

export default function Utilisateurs() {
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');
  const [formData, setFormData] = useState({ nom: '', email: '', motDePasse: '', role: 'AGENT', codeFac: 'FS' });

  const facultes = [{ value: 'FS', label: 'Faculté des Sciences (FS)' }, { value: 'FM', label: 'Faculté de Médecine (FM)' }, { value: 'FDSP', label: 'Faculté de Droit (FDSP)' }];

  async function fetchUtilisateurs() {
    try {
      const res = await api.get('/utilisateurs'); 
      setUtilisateurs(res.data);
    } catch (err) { 
      console.error(err); 
    } finally { 
      setLoading(false); 
    }
  }

  useEffect(() => { 
    fetchUtilisateurs(); 
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); 
    setErreur('');
    try {
      await api.post('/utilisateurs', formData);
      setIsModalOpen(false); 
      setFormData({ nom: '', email: '', motDePasse: '', role: 'AGENT', codeFac: 'FS' }); 
      await fetchUtilisateurs();
    } catch (err: any) { 
      setErreur(err.response?.data?.message || 'Erreur lors de la création'); 
    }
  }

  return (
    <div className="space-y-6 text-gray-900">
      
      {/* EN-TÊTE */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Gestion des Utilisateurs</h1>
          <p className="text-gray-700 text-sm font-medium">Créez et gérez les comptes des agents et administrateurs</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition shadow-sm">
          <Plus className="h-4 w-4" /> Nouvel Utilisateur
        </button>
      </div>

      {/* TABLEAU */}
      <div className="bg-white/40 backdrop-blur-lg border border-white/60 rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-white/30 border-b border-white/40 text-gray-700 text-sm">
            <tr>
              <th className="p-4 font-semibold">Nom</th>
              <th className="p-4 font-semibold">Email</th>
              <th className="p-4 font-semibold">Rôle</th>
              <th className="p-4 font-semibold">Faculté</th>
              <th className="p-4 font-semibold">Créé le</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/30">
            {loading ? (
              <tr><td colSpan={5} className="p-4 text-center text-gray-700">Chargement...</td></tr>
            ) : utilisateurs.length === 0 ? (
              <tr><td colSpan={5} className="p-4 text-center text-gray-700">Aucun utilisateur</td></tr>
            ) : (
              utilisateurs.map((u: any) => (
                <tr key={u.id} className="hover:bg-white/50 transition-colors">
                  <td className="p-4 font-medium text-gray-900 flex items-center gap-2">
                    <UserCog className="h-5 w-5 text-cyan-700" /> {u.nom}
                  </td>
                  <td className="p-4 text-gray-800">{u.email}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border backdrop-blur-sm ${u.role === 'ADMIN' ? 'bg-purple-500/80 border-purple-600/50 text-white' : 'bg-cyan-500/80 border-cyan-600/50 text-white'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4 text-gray-800 font-bold">{u.codeFac || '-'}</td>
                  <td className="p-4 text-gray-600 text-sm">{new Date(u.dateCreation).toLocaleDateString('fr-FR')}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL : NOUVEL UTILISATEUR */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-xl border border-white/50 p-6 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Nouvel Utilisateur</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-800"><X className="h-6 w-6" /></button>
            </div>
            
            {erreur && <div className="bg-red-100/80 border border-red-300 text-red-900 p-2 mb-4 rounded-lg text-sm font-medium">{erreur}</div>}
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet *</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-500" />
                  <input type="text" required value={formData.nom} onChange={(e) => setFormData({...formData, nom: e.target.value})} className="w-full pl-10 p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600" placeholder="Ex: Rakoto Jean" />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Adresse Email *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-5 w-5 text-gray-500" />
                  <input type="email" required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full pl-10 p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600" placeholder="agent.fm@univ-toliara.mg" />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe *</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-5 w-5 text-gray-500" />
                  <input type="password" required value={formData.motDePasse} onChange={(e) => setFormData({...formData, motDePasse: e.target.value})} className="w-full pl-10 p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600" placeholder="••••••••" />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rôle</label>
                  <div className="relative">
                    <Shield className="absolute left-3 top-2.5 h-5 w-5 text-gray-500" />
                    <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className="w-full pl-10 p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600">
                      <option value="AGENT">AGENT</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Faculté</label>
                  <div className="relative">
                    <Building className="absolute left-3 top-2.5 h-5 w-5 text-gray-500" />
                    <select value={formData.codeFac} onChange={(e) => setFormData({...formData, codeFac: e.target.value})} disabled={formData.role === 'ADMIN'} className={`w-full pl-10 p-2 border rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600 ${formData.role === 'ADMIN' ? 'bg-gray-200 cursor-not-allowed border-gray-300' : 'bg-white/50 border-white/60'}`}>
                      {facultes.map(f => (<option key={f.value} value={f.value}>{f.label}</option>))}
                    </select>
                  </div>
                </div>
              </div>
              
              <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white p-3 rounded-xl font-medium mt-6 transition-all shadow-sm">Créer l'utilisateur</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
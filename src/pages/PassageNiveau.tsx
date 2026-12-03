import { useEffect, useState } from 'react';
import { Plus, X, Search } from 'lucide-react';
import api from '../lib/api';

export default function PassageNiveau() {
  const [decisions, setDecisions] = useState([]);
  const [etudiantsPrecedents, setEtudiantsPrecedents] = useState([]);
  const [etudiantsFiltres, setEtudiantsFiltres] = useState([]);
  const [rechercheEtudiant, setRechercheEtudiant] = useState('');
  const [afficherSuggestions, setAfficherSuggestions] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [erreur, setErreur] = useState('');
  const [loading, setLoading] = useState(true);
  const [anneeActive, setAnneeActive] = useState('2026-2027');

  // L'année par défaut est l'année active (ex: 2026-2027)
  const [formData, setFormData] = useState({ etudiantId: '', decision: 'ADMIS', annee: '2026-2027' });

  async function fetchData() {
    try {
      setLoading(true);
      const res = await api.get('/passage-niveau'); 
      setDecisions(res.data);

      const configRes = await api.get('/configuration/annee');
      const currentAnnee = configRes.data.anneeAcademique;
      setAnneeActive(currentAnnee);

      // On met l'année active dans le formulaire
      setFormData(prev => ({ ...prev, annee: currentAnnee }));

      // On récupère les étudiants de l'année PRÉCÉDENTE pour le menu déroulant
      const debutAnnee = parseInt(currentAnnee.split('-')[0]);
      const anneePrecedente = `${debutAnnee - 1}-${debutAnnee}`;

      const inscriptionsRes = await api.get('/inscriptions');
      const inscritsAnneeDerniere = inscriptionsRes.data.filter((insc: any) => 
        insc.anneeAcademique === anneePrecedente && insc.statutValidation === 'VALIDEE'
      );

      const listeEtudiants = inscritsAnneeDerniere.map((insc: any) => insc.etudiant);
      const uniques = Array.from(new Map(listeEtudiants.map((e: any) => [e.id, e])).values());
      
      setEtudiantsPrecedents(uniques as any[]);
      setEtudiantsFiltres(uniques as any[]);

    } catch (err) { 
      console.error(err); 
    } finally { 
      setLoading(false); 
    }
  }

  useEffect(() => { fetchData(); }, []);

  function handleRecherche(query: string) {
    setRechercheEtudiant(query);
    if (query.trim() === '') {
      setEtudiantsFiltres(etudiantsPrecedents);
    } else {
      const q = query.toLowerCase();
      const filtres = etudiantsPrecedents.filter((e: any) => 
        e.nom.toLowerCase().includes(q) || 
        e.prenom.toLowerCase().includes(q) || 
        e.cin.includes(q)
      );
      setEtudiantsFiltres(filtres);
    }
  }

  function handleSelectEtudiant(etudiant: any) {
    setFormData({ ...formData, etudiantId: etudiant.id });
    setRechercheEtudiant(`${etudiant.nom} ${etudiant.prenom} (${etudiant.cin})`);
    setAfficherSuggestions(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setErreur('');
    if (!formData.etudiantId) {
      setErreur('Veuillez sélectionner un étudiant dans la liste.');
      return;
    }
    try {
      await api.post('/passage-niveau', { ...formData, etudiantId: parseInt(formData.etudiantId) });
      setIsModalOpen(false); 
      setFormData({ etudiantId: '', decision: 'ADMIS', annee: anneeActive }); 
      setRechercheEtudiant('');
      await fetchData();
    } catch (err: any) { setErreur(err.response?.data?.message || 'Erreur'); }
  }

  function getBadge(decision: string) {
    if (decision === 'ADMIS') return 'bg-green-500/80 text-white border-green-600/50 shadow-sm backdrop-blur-sm';
    return 'bg-red-500/80 text-white border-red-600/50 shadow-sm backdrop-blur-sm';
  }

  return (
    <div className="space-y-6 text-gray-900">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Passage de Niveau</h1>
          <p className="text-gray-700 text-sm font-medium">Décisions de fin d'année</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 bg-cyan-700 text-white px-4 py-2 rounded-lg hover:bg-cyan-800 transition shadow-sm">
          <Plus className="h-4 w-4" /> Nouvelle décision
        </button>
      </div>

      <div className="bg-white/40 backdrop-blur-lg border border-white/60 rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-white/30 border-b border-white/40 text-gray-700 text-sm">
            <tr><th className="p-4 font-semibold">Étudiant</th><th className="p-4 font-semibold">Décision</th><th className="p-4 font-semibold">Année</th><th className="p-4 font-semibold">Date</th></tr>
          </thead>
          <tbody className="divide-y divide-white/30">
            {loading ? (<tr><td colSpan={4} className="p-4 text-center text-gray-700">Chargement...</td></tr>) : decisions.length === 0 ? (<tr><td colSpan={4} className="p-4 text-center text-gray-700">Aucune décision</td></tr>) : (
              decisions.map((d: any) => (
                <tr key={d.id} className="hover:bg-white/50 transition-colors">
                  <td className="p-4 font-medium text-gray-900">{d.etudiant?.nom} {d.etudiant?.prenom}</td>
                  <td className="p-4"><span className={`px-3 py-1 rounded-full text-xs font-bold border ${getBadge(d.decision)}`}>{d.decision}</span></td>
                  <td className="p-4 text-gray-800">{d.annee}</td>
                  <td className="p-4 text-gray-700 text-sm font-medium">{new Date(d.datePassage).toLocaleDateString('fr-FR')}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-xl border border-white/50 p-6 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex justify-between mb-4"><h2 className="text-xl font-bold text-gray-900">Nouvelle Décision</h2><button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-800"><X className="h-6 w-6" /></button></div>
            {erreur && <div className="bg-red-100/80 border border-red-300 text-red-900 p-2 mb-4 rounded-lg text-sm font-medium">{erreur}</div>}
            
            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-1">Rechercher l'étudiant</label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
                  <input 
                    type="text" 
                    placeholder="Tapez un nom ou un CIN..." 
                    value={rechercheEtudiant}
                    onChange={(e) => { handleRecherche(e.target.value); setAfficherSuggestions(true); }}
                    onFocus={() => setAfficherSuggestions(true)}
                    className="w-full pl-9 p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:border-cyan-600" 
                  />
                </div>
                
                {afficherSuggestions && etudiantsFiltres.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                    {etudiantsFiltres.map((e: any) => (
                      <div 
                        key={e.id} 
                        onClick={() => handleSelectEtudiant(e)}
                        className="px-4 py-2 hover:bg-cyan-50 cursor-pointer text-sm text-gray-800 border-b border-gray-100 last:border-0"
                      >
                        <span className="font-bold">{e.nom} {e.prenom}</span> <span className="text-gray-500 font-mono">({e.cin})</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Décision</label>
                <select required value={formData.decision} onChange={(e) => setFormData({...formData, decision: e.target.value})} className="w-full p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600">
                  <option value="ADMIS">Admis (Passe au niveau supérieur)</option>
                  <option value="REDOUBLANT">Redoublant (Reste dans le même niveau)</option>
                  <option value="TRIPLANT">Triplant (Reste dans le même niveau)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Année académique</label>
                <input type="text" required value={formData.annee} onChange={(e) => setFormData({...formData, annee: e.target.value})} className="w-full p-2 bg-gray-200 border border-gray-300 rounded-lg text-gray-600 font-bold focus:outline-none cursor-not-allowed" />
                <p className="text-xs text-gray-500 mt-1">Année active par défaut.</p>
              </div>
              <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white p-3 rounded-xl font-medium mt-4 transition-all shadow-sm">Enregistrer</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
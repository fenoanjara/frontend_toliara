import { useEffect, useState } from 'react';
import { Search, Award, TrendingUp, Users } from 'lucide-react';
import api from '../lib/api';

export default function Bourses() {
  const [bourses, setBourses] = useState([]);
  const [boursesFiltrees, setBoursesFiltrees] = useState([]);
  const [recherche, setRecherche] = useState('');
  const [filtreTaux, setFiltreTaux] = useState('TOUS');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, taux100: 0, taux50: 0 });

  async function fetchBourses() {
    try {
      setLoading(true);
      const res = await api.get('/inscriptions');
      const listeBourses = res.data.filter((insc: any) => insc.bourse !== null);
      setBourses(listeBourses); setBoursesFiltrees(listeBourses);
      const total = listeBourses.length;
      const taux100 = listeBourses.filter((i: any) => i.bourse.tauxBourse === 100).length;
      const taux50 = listeBourses.filter((i: any) => i.bourse.tauxBourse === 50).length;
      setStats({ total, taux100, taux50 });
    } catch (err) { console.error(err); } finally { setLoading(false); }
  }

  useEffect(() => { fetchBourses(); }, []);

  useEffect(() => {
    let resultat = bourses;
    if (recherche.trim() !== '') {
      const q = recherche.toLowerCase();
      resultat = resultat.filter((insc: any) => 
        insc.etudiant?.nom?.toLowerCase().includes(q) ||
        insc.etudiant?.prenom?.toLowerCase().includes(q) ||
        insc.etudiant?.cin?.toLowerCase().includes(q)
      );
    }
    if (filtreTaux !== 'TOUS') { resultat = resultat.filter((insc: any) => insc.bourse.tauxBourse.toString() === filtreTaux); }
    setBoursesFiltrees(resultat);
  }, [recherche, filtreTaux, bourses]);

  return (
    <div className="space-y-6 text-gray-900">
      <div className="flex justify-between items-center"><div><h1 className="text-2xl font-bold">Gestion des Bourses</h1><p className="text-gray-700 text-sm font-medium">Liste des étudiants boursiers</p></div></div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white/40 backdrop-blur-lg border border-white/60 p-6 rounded-2xl flex items-center gap-4 shadow-sm"><div className="bg-cyan-100 p-4 rounded-xl"><Users className="h-8 w-8 text-cyan-700" /></div><div><p className="text-sm text-gray-600 font-bold">Total Boursiers</p><h3 className="text-3xl font-black text-cyan-800">{stats.total}</h3></div></div>
        <div className="bg-white/40 backdrop-blur-lg border border-white/60 p-6 rounded-2xl flex items-center gap-4 shadow-sm"><div className="bg-green-100 p-4 rounded-xl"><Award className="h-8 w-8 text-green-700" /></div><div><p className="text-sm text-gray-600 font-bold">Bourses 100%</p><h3 className="text-3xl font-black text-green-700">{stats.taux100}</h3></div></div>
        <div className="bg-white/40 backdrop-blur-lg border border-white/60 p-6 rounded-2xl flex items-center gap-4 shadow-sm"><div className="bg-blue-100 p-4 rounded-xl"><TrendingUp className="h-8 w-8 text-blue-700" /></div><div><p className="text-sm text-gray-600 font-bold">Bourses 50%</p><h3 className="text-3xl font-black text-blue-700">{stats.taux50}</h3></div></div>
      </div>

      <div className="bg-white/40 backdrop-blur-lg border border-white/60 p-4 rounded-xl shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1"><Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" /><input type="text" placeholder="Rechercher..." value={recherche} onChange={(e) => setRecherche(e.target.value)} className="pl-9 pr-4 py-2 bg-transparent text-gray-900 placeholder-gray-600 border border-white/50 rounded-lg text-sm w-full focus:outline-none focus:border-cyan-600 transition-colors" /></div>
        <select value={filtreTaux} onChange={(e) => setFiltreTaux(e.target.value)} className="py-2 px-4 bg-white/50 border border-white/60 rounded-lg text-gray-900 text-sm focus:outline-none focus:border-cyan-600"><option value="TOUS">Tous les taux</option><option value="100">Taux 100%</option><option value="50">Taux 50%</option></select>
      </div>

      <div className="bg-white/40 backdrop-blur-lg border border-white/60 rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-white/30 border-b border-white/40 text-gray-700 text-sm"><tr><th className="p-4 font-semibold">Étudiant</th><th className="p-4 font-semibold">CIN</th><th className="p-4 font-semibold">Niveau</th><th className="p-4 font-semibold">Taux</th><th className="p-4 font-semibold">Motif</th></tr></thead>
          <tbody className="divide-y divide-white/30">
            {loading ? (<tr><td colSpan={5} className="p-4 text-center text-gray-700">Chargement...</td></tr>) : boursesFiltrees.length === 0 ? (<tr><td colSpan={5} className="p-4 text-center text-gray-700">Aucun boursier trouvé</td></tr>) : (
              boursesFiltrees.map((insc: any) => (
                <tr key={insc.id} className="hover:bg-white/50 transition-colors">
                  <td className="p-4 font-medium text-gray-900">{insc.etudiant?.nom} {insc.etudiant?.prenom}</td><td className="p-4 text-gray-800 font-mono">{insc.etudiant?.cin}</td><td className="p-4 text-gray-800">{insc.niveau?.codeNiveau}</td>
                  <td className="p-4"><span className={`px-3 py-1 rounded-full text-xs font-bold border backdrop-blur-sm ${insc.bourse.tauxBourse === 100 ? 'bg-green-500/80 border-green-600/50 text-white' : 'bg-blue-500/80 border-blue-600/50 text-white'}`}>{insc.bourse.tauxBourse}%</span></td>
                  <td className="p-4 text-gray-700 font-medium italic">{insc.bourse.observation || 'Non précisé'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
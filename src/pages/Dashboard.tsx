import { useEffect, useState } from 'react';
import { Users, Award, Clock, Wallet, ArrowUpRight, GraduationCap } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import api from '../lib/api';

export default function Dashboard() {
  const [stats, setStats] = useState({
    etudiants: 0, totalInscriptions: 0, boursiers: 0, boursiers100: 0, boursiers50: 0,
    nonBoursiers: 0, enAttente: 0, budgetTotal: 0,
    repartitionFac: { FS: 0, FM: 0, FDSP: 0 }, repartitionBourses: [],
  });
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await api.get('/bourses/stats');
        setStats(res.data);
      } catch (err) { console.error(err); } finally { setLoading(false); }
    }
    fetchData();
  }, []);

  const tauxBoursiers = stats.totalInscriptions > 0 ? Math.round((stats.boursiers / stats.totalInscriptions) * 100) : 0;

  const cards = [
    { titre: 'Étudiants', valeur: stats.etudiants, icone: Users, bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100' },
    { titre: 'Boursiers', valeur: stats.boursiers, icone: Award, bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100' },
    { titre: 'En Attente', valeur: stats.enAttente, icone: Clock, bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-100' },
    { titre: 'Budget Total', valeur: `${(stats.budgetTotal / 1000000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} M Ar`, icone: Wallet, bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-100' },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      
      {/* 1. BANNIÈRE CLAIRE */}
      <div className="relative overflow-hidden bg-white rounded-3xl p-8 shadow-sm border border-gray-200">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-1">Tableau de bord</h1>
            <p className="text-gray-500 text-lg">
              Bienvenue dans votre espace, <span className="font-semibold text-gray-700">{user?.nom}</span> 👋
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-4 text-sm">
              <span className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600">Rôle : <strong className="text-gray-900">{user?.role}</strong></span>
              <span className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600">Faculté : <strong className="text-gray-900">{user?.codeFac || 'Toutes'}</strong></span>
              <span className="flex items-center gap-2 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 text-blue-700 font-bold">Année : 2026-2027</span>
            </div>
          </div>
          <div className="hidden md:flex flex-col items-center justify-center bg-blue-600 w-20 h-20 rounded-2xl shadow-lg shadow-blue-500/20">
            <GraduationCap className="h-10 w-10 text-white" />
          </div>
        </div>
      </div>

      {/* 2. CARTES STATS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((c, i) => (
          <div key={i} className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 group">
            <div className="flex justify-between items-start mb-4">
              <div className={`${c.bg} ${c.border} border p-3 rounded-xl group-hover:scale-105 transition-transform`}>
                <c.icone className={`h-6 w-6 ${c.text}`} />
              </div>
              <ArrowUpRight className="h-5 w-5 text-gray-300 group-hover:text-gray-500 transition-colors" />
            </div>
            <h3 className="text-4xl font-bold text-gray-800 mb-1">{loading ? '...' : c.valeur}</h3>
            <p className="text-sm font-medium text-gray-500">{c.titre}</p>
          </div>
        ))}
      </div>

      {/* 3. GRAPHIQUES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Bar Chart */}
        <div className="lg:col-span-2 bg-white border border-gray-200 p-6 rounded-2xl shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-800">Répartition des Bourses</h3>
              <p className="text-sm text-gray-500">Taux attribués aux étudiants</p>
            </div>
            <div className="bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600">
              Total : {stats.totalInscriptions} inscrits
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.repartitionBourses} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#9ca3af" tick={{fill: '#6b7280', fontSize: 13, fontWeight: '600'}} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" tick={{fill: '#6b7280', fontSize: 12}} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e5e7eb', color: '#111827', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={60}>
                  {stats.repartitionBourses.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cercle de progression */}
        <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-800">Taux de Boursiers</h3>
            <p className="text-sm text-gray-500">Part des étudiants boursiers</p>
          </div>
          
          <div className="flex flex-col items-center justify-center my-4">
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" stroke="#f3f4f6" strokeWidth="12" fill="none" />
                <circle cx="50" cy="50" r="40" stroke="url(#gradient)" strokeWidth="12" fill="none" strokeDasharray={`${tauxBoursiers * 2.513} 251.3`} strokeLinecap="round" />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#06b6d4" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-bold text-gray-800">{tauxBoursiers}%</span>
                <span className="text-xs text-gray-500 font-medium">Boursiers</span>
              </div>
            </div>
          </div>

          <div className="flex justify-between text-sm text-gray-500 bg-gray-50 p-3 rounded-xl border border-gray-100">
            <div className="text-center"><span className="block font-bold text-emerald-600">{stats.boursiers100}</span> 100%</div>
            <div className="text-center"><span className="block font-bold text-orange-500">{stats.boursiers50}</span> 50%</div>
            <div className="text-center"><span className="block font-bold text-red-500">{stats.nonBoursiers}</span> 0%</div>
          </div>
        </div>
      </div>

    </div>
  );
}
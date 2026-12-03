import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, FileText, LogOut, Search, Bell, ArrowUpCircle, Award, UserCog, PieChart, Settings
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  useEffect(() => {
    async function fetchNotifications() {
      try {
        const res = await api.get('/inscriptions');
        const enAttente = res.data.filter((insc: any) => insc.statutValidation === 'EN_ATTENTE');
        setNotifications(enAttente);
      } catch (err) {
        console.error("Erreur chargement notifications", err);
      }
    }
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const menuItems = [
    { path: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { path: '/etudiants', label: 'Étudiants', icon: Users },
    { path: '/inscriptions', label: 'Inscriptions', icon: FileText },
    { path: '/bourses', label: 'Bourses', icon: Award },
    { path: '/passage-niveau', label: 'Passage Niveau', icon: ArrowUpCircle },
    { path: '/rapports', label: 'Bilan & Rapports', icon: PieChart },
    ...(user?.role === 'ADMIN' ? [
      { path: '/utilisateurs', label: 'Utilisateurs', icon: UserCog },
      { path: '/parametres', label: 'Paramètres', icon: Settings } 
    ] : []),
  ];

  return (
    // ⚠️ FOND DE PAGE GRIS BLEUTÉ PLUS FONCÉ (bg-slate-200)
    <div className="flex h-screen bg-slate-200 text-gray-900 font-sans">
      
      {/* ⚠️ SIDEBAR BLEU NUIT TRÈS SOMBRE (bg-slate-900) */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-2xl z-20">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="bg-white p-1.5 rounded-xl shadow-sm">
            <img src="/logo.png" alt="Logo" className="h-8 w-auto object-contain" />
          </div>
          <div>
            <h2 className="font-bold text-sm text-white">Univ. Toliara</h2>
            <p className="text-xs text-cyan-400 font-bold">Scolarité</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white font-medium'
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-slate-800 border border-slate-700 rounded-full flex items-center justify-center font-bold text-white">
              {user?.nom?.charAt(0) || 'U'}
            </div>
            <div>
              <p className="text-sm font-bold text-white">{user?.nom || 'Utilisateur'}</p>
              <p className="text-xs text-slate-400">{user?.role} - {user?.codeFac}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-red-500/20 hover:text-red-400 py-2 rounded-xl text-sm transition border border-slate-700 font-medium">
            <LogOut className="h-4 w-4" /> Déconnexion
          </button>
        </div>
      </aside>

      {/* CONTENU PRINCIPAL */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 p-4 flex justify-between items-center shadow-sm z-10">
          <h1 className="text-xl font-bold text-gray-800 tracking-wide">
            {menuItems.find((item) => location.pathname.startsWith(item.path))?.label || 'Tableau de bord'}
          </h1>
          
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input type="text" placeholder="Rechercher..." className="pl-9 pr-4 py-2 bg-gray-100 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-cyan-500 focus:bg-white w-64 transition-all" />
            </div>

            <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-xl transition">
              <Bell className="h-5 w-5" />
              {notifications.length > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center bg-red-500 rounded-full text-[10px] font-bold text-white border-2 border-white">
                  {notifications.length}
                </span>
              )}
            </button>
            
            <button className="w-9 h-9 bg-gray-100 text-gray-700 border border-gray-200 rounded-full flex items-center justify-center font-bold text-sm hover:bg-gray-200 transition">
              {user?.nom?.charAt(0) || 'U'}
            </button>
          </div>
        </header>

        {/* ⚠️ LE FOND DU CONTENU EST GRIS BLEUTÉ */}
        <main className="flex-1 overflow-auto p-8 bg-slate-200">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
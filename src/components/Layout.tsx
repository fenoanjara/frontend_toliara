
import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  LogOut,
  Search,
  Bell,
  ArrowUpCircle,
  Award,
  UserCog,
  PieChart,
  Settings,
  Menu,
  X
} from 'lucide-react';

import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  // Déconnexion
  function handleLogout() {
    logout();
    navigate('/login');
  }

  // Fermer automatiquement le menu après changement de page
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Chargement des notifications
  useEffect(() => {
    async function fetchNotifications() {
      try {
        const res = await api.get('/inscriptions');

        const enAttente = res.data.filter(
          (insc: any) => insc.statutValidation === 'EN_ATTENTE'
        );

        setNotifications(enAttente);
      } catch (err) {
        console.error('Erreur chargement notifications', err);
      }
    }

    fetchNotifications();

    const interval = setInterval(fetchNotifications, 30000);

    return () => clearInterval(interval);
  }, []);

  // Éléments du menu
  const menuItems = [
    {
      path: '/dashboard',
      label: 'Tableau de bord',
      icon: LayoutDashboard
    },
    {
      path: '/etudiants',
      label: 'Étudiants',
      icon: Users
    },
    {
      path: '/inscriptions',
      label: 'Inscriptions',
      icon: FileText
    },
    {
      path: '/bourses',
      label: 'Bourses',
      icon: Award
    },
    {
      path: '/passage-niveau',
      label: 'Passage Niveau',
      icon: ArrowUpCircle
    },
    {
      path: '/rapports',
      label: 'Bilan & Rapports',
      icon: PieChart
    },
    ...(user?.role === 'ADMIN'
      ? [
          {
            path: '/utilisateurs',
            label: 'Utilisateurs',
            icon: UserCog
          },
          {
            path: '/parametres',
            label: 'Paramètres',
            icon: Settings
          }
        ]
      : [])
  ];

  return (
    <div className="flex h-screen min-h-screen overflow-hidden bg-slate-200 text-gray-900 font-sans">

      {/* FOND SOMBRE SUR MOBILE */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* MENU LATERAL */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40
          flex w-64 flex-col bg-slate-900 text-white shadow-2xl
          transform transition-transform duration-300
          md:relative md:translate-x-0 md:shrink-0
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >

        {/* LOGO */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 p-6">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white p-1.5 shadow-sm">
              <img
                src="/logo.png"
                alt="Logo"
                className="h-8 w-auto object-contain"
              />
            </div>

            <div>
              <h2 className="text-sm font-bold text-white">
                Univ. Toliara
              </h2>

              <p className="text-xs font-bold text-cyan-400">
                Scolarité
              </p>
            </div>
          </div>

          {/* BOUTON FERMER SUR MOBILE */}
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="rounded-lg p-1 text-slate-300 hover:bg-slate-800 hover:text-white md:hidden"
            aria-label="Fermer le menu"
          >
            <X className="h-6 w-6" />
          </button>

        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-4">

          {menuItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200 ${
                  isActive
                    ? 'border border-cyan-500/30 bg-cyan-500/20 font-bold text-cyan-300'
                    : 'font-medium text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <item.icon className="h-5 w-5 shrink-0" />

                <span>{item.label}</span>
              </Link>
            );
          })}

        </nav>

        {/* PROFIL ET DECONNEXION */}
        <div className="border-t border-slate-800 p-4">

          <div className="mb-4 flex min-w-0 items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-800 font-bold text-white">
              {user?.nom?.charAt(0) || 'U'}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">
                {user?.nom || 'Utilisateur'}
              </p>

              <p className="truncate text-xs text-slate-400">
                {user?.role} - {user?.codeFac}
              </p>
            </div>

          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 py-2 text-sm font-medium transition hover:bg-red-500/20 hover:text-red-400"
          >
            <LogOut className="h-4 w-4" />
            Déconnexion
          </button>

        </div>

      </aside>

      {/* CONTENU PRINCIPAL */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">

        {/* BARRE SUPERIEURE */}
        <header className="z-10 flex items-center justify-between gap-2 border-b border-gray-200 bg-white px-3 py-3 shadow-sm sm:px-4 sm:py-4">

          <div className="flex min-w-0 items-center gap-2">

            {/* BOUTON MENU MOBILE */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="rounded-xl p-2 text-gray-700 transition hover:bg-gray-100 md:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu className="h-6 w-6" />
            </button>

            <h1 className="truncate text-base font-bold tracking-wide text-gray-800 sm:text-xl">
              {menuItems.find((item) =>
                location.pathname.startsWith(item.path)
              )?.label || 'Tableau de bord'}
            </h1>

          </div>

          {/* ACTIONS DE L'EN-TETE */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">

            {/* RECHERCHE : MASQUEE SUR PETIT ECRAN */}
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />

              <input
                type="text"
                placeholder="Rechercher..."
                className="w-40 rounded-xl border border-gray-200 bg-gray-100 py-2 pl-9 pr-4 text-sm text-gray-800 placeholder-gray-400 transition-all focus:border-cyan-500 focus:bg-white focus:outline-none lg:w-64"
              />
            </div>

            {/* NOTIFICATIONS */}
            <button
              className="relative rounded-xl p-2 text-gray-500 transition hover:bg-gray-100"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />

              {notifications.length > 0 && (
                <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-red-500 text-[10px] font-bold text-white">
                  {notifications.length}
                </span>
              )}
            </button>

            {/* AVATAR */}
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-gray-100 text-sm font-bold text-gray-700">
              {user?.nom?.charAt(0) || 'U'}
            </div>
          </div>

        </header>

        {/* CONTENU DES PAGES */}
        <main className="min-w-0 flex-1 overflow-auto bg-slate-200 p-3 sm:p-5 lg:p-8">
          <Outlet />
        </main>

      </div>

    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErreur('');
    setLoading(true);

    try {
      await login(email, motDePasse);
      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      setErreur(
        err.response?.data?.message || 'Email ou mot de passe incorrect',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    // ⚠️ FOND SOMBRE (Gris Anthracite)
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4 font-sans relative overflow-hidden">
      
      {/* Cercles lumineux en arrière-plan (Bleu et Violet) */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-600 rounded-full mix-blend-screen filter blur-[120px] opacity-30 -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-600 rounded-full mix-blend-screen filter blur-[120px] opacity-20 translate-x-1/2 translate-y-1/2"></div>

      {/* CARTE DE LOGIN BLANCHE */}
      <div className="w-full max-w-md bg-white p-10 rounded-3xl shadow-2xl relative z-10">
        
        {/* LOGO */}
        <div className="flex justify-center mb-6">
          <img 
            src="/logo.png" 
            alt="Logo Université de Toliara" 
            className="h-28 w-auto object-contain" 
          />
        </div>

        {/* TITRE */}
        <h1 className="text-3xl font-black text-center text-gray-800 mb-2 tracking-tight">
          Connexion
        </h1>
        <p className="text-center text-gray-500 text-sm mb-8 font-medium">
          Accédez à votre espace de gestion
        </p>

        {/* FORMULAIRE */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* EMAIL */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Adresse Email
            </label>
            <div className="relative group">
              <Mail className="absolute left-4 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rakoto@univ-toliara.mg"
                required
                className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          </div>

          {/* MOT DE PASSE */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Mot de passe
            </label>
            <div className="relative group">
              <Lock className="absolute left-4 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
              <input
                type="password"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          </div>

          {/* ERREUR */}
          {erreur && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl text-center border border-red-100 font-medium">
              {erreur}
            </div>
          )}

          {/* BOUTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-4 rounded-2xl hover:from-blue-700 hover:to-cyan-600 font-bold text-lg transition-all shadow-lg shadow-blue-500/30 disabled:opacity-50 mt-4"
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        {/* INFOS DE TEST */}
        <div className="mt-8 text-center text-xs text-gray-500">
          <p className="mb-1">Compte de démonstration :</p>
          <p className="font-mono bg-gray-100 inline-block px-3 py-1 rounded-md text-gray-700">rakoto@univ-toliara.mg / admin123</p>
        </div>
      </div>
    </div>
  );
}
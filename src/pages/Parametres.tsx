import { useEffect, useState } from 'react';
import { Calendar, Save, ShieldAlert } from 'lucide-react';
import api from '../lib/api';

export default function Parametres() {
  const [annee, setAnnee] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function fetchConfig() {
      try {
        const res = await api.get('/configuration/annee');
        setAnnee(res.data.anneeAcademique);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchConfig();
  }, []);

  async function handleSave() {
    try {
      await api.put('/configuration/annee', { annee });
      setMessage('✅ Année académique mise à jour avec succès !');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setMessage('❌ Erreur lors de la mise à jour.');
    }
  }

  if (loading) return <div className="text-center mt-10 font-bold text-gray-900">Chargement...</div>;

  return (
    <div className="space-y-6 text-gray-900 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Paramètres de l'Université</h1>
        <p className="text-gray-700 text-sm font-medium">Configuration globale du système</p>
      </div>

      <div className="bg-white/40 backdrop-blur-lg border border-white/60 p-8 rounded-2xl shadow-sm">
        <div className="flex items-center gap-4 mb-6">
          <div className="bg-cyan-100 p-4 rounded-xl">
            <Calendar className="h-8 w-8 text-cyan-700" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Année Académique en cours</h2>
            <p className="text-sm text-gray-600">Cette année sera utilisée pour toutes les nouvelles inscriptions.</p>
          </div>
        </div>

        <div className="flex gap-4 items-center">
          <input
            type="text"
            value={annee}
            onChange={(e) => setAnnee(e.target.value)}
            className="w-64 p-3 bg-white/50 border border-white/60 rounded-xl text-gray-900 focus:outline-none focus:border-cyan-600 font-mono text-lg font-bold text-center"
            placeholder="Ex: 2026-2027"
          />
          <button onClick={handleSave} className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-3 rounded-xl font-medium transition shadow-sm">
            <Save className="h-5 w-5" /> Enregistrer
          </button>
        </div>

        {message && (
          <div className={`mt-6 p-3 rounded-lg font-bold text-center ${message.includes('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {message}
          </div>
        )}
      </div>

      <div className="bg-orange-100/80 backdrop-blur-lg border border-orange-300 p-6 rounded-xl flex gap-4">
        <ShieldAlert className="h-6 w-6 text-orange-600 shrink-0" />
        <p className="text-sm text-orange-900 font-medium">
          <strong>Attention :</strong> Modifier cette année académique impactera toutes les nouvelles inscriptions et les prochains calculs de bourses.
        </p>
      </div>
    </div>
  );
}
import { useEffect, useState } from 'react';
import { Printer, Users, Award, TrendingUp} from 'lucide-react';
import api from '../lib/api';

export default function Rapports() {
  const [stats, setStats] = useState({ 
    totalEtudiants: 0, 
    totalInscriptions: 0, 
    boursiers100: 0, 
    boursiers50: 0, 
    triplants: 0,       // ⚠️ NOUVEAU
    autresNonBoursiers: 0, // ⚠️ NOUVEAU
    repartitionFac: { FS: 0, FM: 0, FDSP: 0 }, 
    budgetTotal: 0 
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const etudiantsRes = await api.get('/etudiants'); 
        const inscriptionsRes = await api.get('/inscriptions');
        const etudiants = etudiantsRes.data; 
        const inscriptions = inscriptionsRes.data;
        
        const b100 = inscriptions.filter((i: any) => i.bourse && i.bourse.tauxBourse === 100).length;
        const b50 = inscriptions.filter((i: any) => i.bourse && i.bourse.tauxBourse === 50).length;
        
        // ⚠️ SÉPARATION DES TRIPLANTS ET AUTRES
        const nbTriplants = inscriptions.filter((i: any) => i.statut === 'TRIPLANT').length;
        const nbAutres = inscriptions.filter((i: any) => !i.bourse && i.statut !== 'TRIPLANT').length;

        const fac = { FS: 0, FM: 0, FDSP: 0 };
        inscriptions.forEach((i: any) => { if (i.codeFac && fac[i.codeFac as keyof typeof fac] !== undefined) { fac[i.codeFac as keyof typeof fac]++; } });
        
        const budget = (b100 * 500000) + (b50 * 250000);
        
        setStats({ 
          totalEtudiants: etudiants.length, 
          totalInscriptions: inscriptions.length, 
          boursiers100: b100, 
          boursiers50: b50, 
          triplants: nbTriplants,
          autresNonBoursiers: nbAutres,
          repartitionFac: fac, 
          budgetTotal: budget 
        });
      } catch (err) { console.error(err); } finally { setLoading(false); }
    }
    fetchData();
  }, []);

  function handlePrintReport() {
    const printWindow = window.open('', '', 'height=800,width=800');
    if (!printWindow) return;
    printWindow.document.write(`
      <html><head><title>Bilan Annuel - Université de Toliara</title>
      <style>
        body { font-family: 'Segoe UI', sans-serif; padding: 40px; color: #333; }
        .header { text-align: center; border-bottom: 2px solid #0891b2; padding-bottom: 10px; margin-bottom: 30px; }
        .header h1 { margin: 0; color: #0891b2; font-size: 26px; } .header p { margin: 5px 0 0 0; font-size: 14px; color: #666; }
        .title { text-align: center; font-size: 22px; font-weight: bold; margin-bottom: 30px; text-decoration: underline; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
        .box { border: 1px solid #ddd; padding: 15px; border-radius: 8px; background-color: #f8fafc; }
        .label { font-size: 13px; color: #666; text-transform: uppercase; margin-bottom: 5px; font-weight: bold; }
        .value { font-size: 22px; font-weight: bold; color: #0f172a; }
        .section-title { font-size: 18px; font-weight: bold; border-bottom: 1px solid #ccc; padding-bottom: 5px; margin-bottom: 15px; margin-top: 30px; color: #0891b2; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 30px; } th, td { border: 1px solid #ddd; padding: 10px; text-align: left; } th { background-color: #f1f5f9; font-weight: bold; }
        .footer { margin-top: 60px; display: flex; justify-content: space-between; } .signature { border-top: 1px solid #333; width: 250px; text-align: center; padding-top: 10px; font-weight: bold; }
      </style></head><body>
      <div class="header"><h1>UNIVERSITÉ DE TOLIARA</h1><p>Direction de la Scolarité et des Bourses</p></div>
      <div class="title">BILAN ANNUEL DES INSCRIPTIONS ET BOURSES</div>
      <p style="text-align: center; margin-bottom: 30px;">Année Académique : <strong>2026-2027</strong></p>
      
      <div class="section-title">1. Chiffres Clés</div>
      <div class="grid">
        <div class="box"><div class="label">Total Étudiants (Profils)</div><div class="value">${stats.totalEtudiants}</div></div>
        <div class="box"><div class="label">Total Inscriptions</div><div class="value">${stats.totalInscriptions}</div></div>
        <div class="box"><div class="label">Étudiants Boursiers (100% + 50%)</div><div class="value">${stats.boursiers100 + stats.boursiers50}</div></div>
        <div class="box"><div class="label">Budget Bourses Estimé</div><div class="value">${stats.budgetTotal.toLocaleString('fr-FR')} Ar</div></div>
      </div>
      
      <div class="section-title">2. Répartition des Bourses</div>
      <table><thead><tr><th>Type de bourse</th><th>Nombre d'étudiants</th><th>Pourcentage</th></tr></thead><tbody>
        <tr><td>Bourses 100% (Nouveaux)</td><td>${stats.boursiers100}</td><td>${stats.totalInscriptions > 0 ? ((stats.boursiers100 / stats.totalInscriptions) * 100).toFixed(1) : 0}%</td></tr>
        <tr><td>Bourses 50% (Redoublants)</td><td>${stats.boursiers50}</td><td>${stats.totalInscriptions > 0 ? ((stats.boursiers50 / stats.totalInscriptions) * 100).toFixed(1) : 0}%</td></tr>
        <tr><td>Triplants (0%)</td><td>${stats.triplants}</td><td>${stats.totalInscriptions > 0 ? ((stats.triplants / stats.totalInscriptions) * 100).toFixed(1) : 0}%</td></tr>
        <tr><td>Autres Non Boursiers</td><td>${stats.autresNonBoursiers}</td><td>${stats.totalInscriptions > 0 ? ((stats.autresNonBoursiers / stats.totalInscriptions) * 100).toFixed(1) : 0}%</td></tr>
      </tbody></table>
      
      <div class="section-title">3. Répartition par Faculté</div>
      <table><thead><tr><th>Faculté</th><th>Nombre d'inscriptions</th></tr></thead><tbody>
        <tr><td>Faculté des Sciences (FS)</td><td>${stats.repartitionFac.FS}</td></tr>
        <tr><td>Faculté de Médecine (FM)</td><td>${stats.repartitionFac.FM}</td></tr>
        <tr><td>Faculté de Droit (FDSP)</td><td>${stats.repartitionFac.FDSP}</td></tr>
      </tbody></table>
      <div class="footer"><div class="signature">Le Chef de Service Scolarité</div><div class="signature">Le Doyen de l'Université</div></div>
      </body></html>`);
    printWindow.document.close(); printWindow.focus(); setTimeout(() => { printWindow.print(); }, 500);
  }

  if (loading) return <div className="text-gray-900 text-center mt-10 font-bold">Calcul des statistiques en cours...</div>;

  return (
    <div className="space-y-6 text-gray-900">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Bilan & Rapports</h1>
          <p className="text-gray-700 text-sm font-medium">Génération du bilan annuel de l'université</p>
        </div>
        <button onClick={handlePrintReport} className="flex items-center gap-2 bg-purple-700 text-white px-4 py-2 rounded-lg hover:bg-purple-800 transition shadow-sm font-medium">
          <Printer className="h-4 w-4" /> Générer le Rapport PDF
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white/40 backdrop-blur-lg border border-white/60 p-6 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="bg-cyan-100 p-4 rounded-xl"><Users className="h-8 w-8 text-cyan-700" /></div>
          <div><p className="text-sm text-gray-600 font-bold">Total Inscriptions</p><h3 className="text-3xl font-black text-cyan-800">{stats.totalInscriptions}</h3></div>
        </div>
        <div className="bg-white/40 backdrop-blur-lg border border-white/60 p-6 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="bg-green-100 p-4 rounded-xl"><Award className="h-8 w-8 text-green-700" /></div>
          <div><p className="text-sm text-gray-600 font-bold">Boursiers 100%</p><h3 className="text-3xl font-black text-green-700">{stats.boursiers100}</h3></div>
        </div>
        <div className="bg-white/40 backdrop-blur-lg border border-white/60 p-6 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="bg-blue-100 p-4 rounded-xl"><TrendingUp className="h-8 w-8 text-blue-700" /></div>
          <div><p className="text-sm text-gray-600 font-bold">Boursiers 50%</p><h3 className="text-3xl font-black text-blue-700">{stats.boursiers50}</h3></div>
        </div>
        {/* ⚠️ NOUVELLE CARTE POUR LES TRIPLANTS */}
        <div className="bg-white/40 backdrop-blur-lg border border-white/60 p-6 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="bg-red-100 p-4 rounded-xl"><TrendingUp className="h-8 w-8 text-red-700" /></div>
          <div><p className="text-sm text-gray-600 font-bold">Triplants (0%)</p><h3 className="text-3xl font-black text-red-700">{stats.triplants}</h3></div>
        </div>
      </div>
      
      <div className="bg-white/40 backdrop-blur-lg border border-white/60 rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-bold mb-4 text-gray-800">Répartition des inscriptions par Faculté</h2>
        <div className="space-y-4">
          {Object.entries(stats.repartitionFac).map(([fac, count]) => (
            <div key={fac} className="flex items-center gap-4"><span className="w-12 font-bold text-gray-700">{fac}</span><div className="flex-1 bg-white/50 rounded-full h-4 border border-white/60 overflow-hidden"><div className="bg-cyan-500 h-full rounded-full" style={{ width: `${stats.totalInscriptions > 0 ? (count / stats.totalInscriptions) * 100 : 0}%` }}></div></div><span className="font-bold text-cyan-800 w-12 text-right">{count}</span></div>
          ))}
        </div>
      </div>
    </div>
  );
}
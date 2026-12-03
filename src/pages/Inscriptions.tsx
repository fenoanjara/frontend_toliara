import { useEffect, useState } from 'react';
import { Check, X, Search, Download, RefreshCw, IdCard, Calendar } from 'lucide-react';
import * as XLSX from 'xlsx';
import api from '../lib/api';

export default function Inscriptions() {
  const [inscriptions, setInscriptions] = useState([]);
  const [inscriptionsFiltrees, setInscriptionsFiltrees] = useState([]);
  const [recherche, setRecherche] = useState('');
  
  
  const [anneeActive, setAnneeActive] = useState('2026-2027');
  
  
  const [anneesDisponibles, setAnneesDisponibles] = useState<string[]>(['2024-2025', '2025-2026', '2026-2027', '2027-2028']);
  
  
  const [anneeFiltre, setAnneeFiltre] = useState('2026-2027'); 
  
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [isModalExistantOpen, setIsModalExistantOpen] = useState(false);
  const [formExistant, setFormExistant] = useState({ cin: '', decision: 'ADMIS', droitsInscription: 25000 });
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');

  const niveauxGeneriques = [{ value: 'L1', label: 'L1' }, { value: 'L2', label: 'L2' }, { value: 'L3', label: 'L3' }, { value: 'M1', label: 'M1' }, { value: 'M2', label: 'M2' }, { value: 'D1', label: 'D1' }, { value: 'D2', label: 'D2' }];
  const suffixeFaculte: { [key: string]: string } = { 'FS': 'GL', 'FM': 'MED', 'FDSP': 'DROIT' };

  async function initData() {
    try {
      setLoading(true);
      
    
      let currentAnnee = '2026-2027';
      try {
        const configRes = await api.get('/configuration/annee');
        currentAnnee = configRes.data.anneeAcademique;
        setAnneeActive(currentAnnee);
      } catch (configErr) { console.error("Erreur chargement année", configErr); }

      
      const res = await api.get('/inscriptions');
      setInscriptions(res.data); 
      
      
      const uniques = Array.from(new Set(res.data.map((i: any) => i.anneeAcademique))) as string[];
      const baseAnnees = ['2024-2025', '2025-2026', '2026-2027', '2027-2028'];
      const toutesLesAnnees = Array.from(new Set([...baseAnnees, ...uniques])).sort().reverse();
      
      setAnneesDisponibles(toutesLesAnnees);
      
    
      if (!anneeFiltre) {
        setAnneeFiltre(currentAnnee);
      }
      
    } catch (err) { 
      console.error("Erreur chargement liste", err); 
    } finally { 
      setLoading(false); 
    }
  }

  useEffect(() => {
    initData();
  }, []);

  
  useEffect(() => {
    let resultat = inscriptions;
    
    if (anneeFiltre) {
      resultat = resultat.filter((insc: any) => insc.anneeAcademique === anneeFiltre);
    }
    
    if (recherche.trim() !== '') {
      const q = recherche.toLowerCase();
      resultat = resultat.filter((insc: any) => 
        insc.etudiant?.nom?.toLowerCase().includes(q) || 
        insc.etudiant?.prenom?.toLowerCase().includes(q) || 
        insc.etudiant?.cin?.toLowerCase().includes(q)
      );
    }
    
    setInscriptionsFiltrees(resultat);
  }, [anneeFiltre, recherche, inscriptions]);

  async function handleSubmitExistant(e: React.FormEvent) {
    e.preventDefault(); setErreur(''); setMessage('');
    
    if (anneeFiltre !== anneeActive) {
      setErreur(`Vous ne pouvez pas inscrire un étudiant en ${anneeFiltre}. L'année active pour les nouvelles inscriptions est ${anneeActive}.`);
      return;
    }

    try {
      const debutAnnee = parseInt(anneeActive.split('-')[0]);
      const anneePrecedente = `${debutAnnee - 1}-${debutAnnee}`;

      await api.post('/inscriptions/ajouter-etudiant-existant', { 
        cin: formExistant.cin, 
        anneeAcademique: anneeActive, 
        anneePrecedente: anneePrecedente,
        decision: formExistant.decision, 
        droitsInscription: formExistant.droitsInscription 
      });
      setIsModalExistantOpen(false); setFormExistant({ cin: '', decision: 'ADMIS', droitsInscription: 25000 });
      setMessage(`✅ Inscription ajoutée en ${anneeActive} !`); await initData();
    } catch (err: any) { 
      setErreur(err.response?.data?.message || 'Erreur'); 
      await initData(); 
    }
  }

  async function handleValidate(id: number) {
    setMessage(''); setErreur('');
    try {
      const res = await api.patch(`/inscriptions/${id}/validate`);
      setMessage(`✅ Inscription validée / recalculée ! Taux : ${res.data.taux}% (${res.data.raison})`); await initData();
    } catch (err: any) { setErreur(err.response?.data?.message || 'Erreur'); }
  }

  async function handleReject(id: number) {
    setMessage(''); setErreur('');
    try { await api.patch(`/inscriptions/${id}/reject`); setMessage('❌ Inscription rejetée.'); await initData(); } catch (err: any) { setErreur(err.response?.data?.message || 'Erreur'); }
  }

  function handlePrintCarte(insc: any) {
    const etudiant = insc.etudiant;
    const niveau = insc.niveau?.codeNiveau;
    const annee = insc.anneeAcademique;
    const dateNaissance = etudiant.dateNaissance ? new Date(etudiant.dateNaissance).toLocaleDateString('fr-FR') : 'Non renseignée';

    const printWindow = window.open('', '', 'height=600,width=800');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Carte Étudiante - ${etudiant.nom} ${etudiant.prenom}</title>
          <style>
            body { display: flex; justify-content: center; align-items: center; height: 100vh; background-color: #f3f4f6; font-family: Arial, sans-serif; margin: 0; }
            .carte { width: 500px; height: 315px; background-color: #e5e7eb; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.2); position: relative; overflow: hidden; }
            .header { background-color: #0891b2; height: 70px; position: relative; display: flex; justify-content: space-between; padding: 0 20px; }
            .polygon { position: absolute; top: 0; left: 80px; width: 200px; height: 70px; background-color: #06b6d4; clip-path: polygon(0 0, 100% 0, 80% 100%, 0% 100%); display: flex; align-items: center; padding-left: 20px; }
            .polygon h1 { color: white; font-size: 16px; margin: 0; font-weight: 700; }
            .logo { height: 40px; background: white; padding: 4px; border-radius: 4px; margin-top: 15px; }
            .infos { position: absolute; top: 95px; left: 30px; width: 250px; }
            .info-row { margin-bottom: 12px; }
            .info-label { font-size: 10px; color: #4b5563; font-weight: 700; text-transform: uppercase; }
            .info-value { font-size: 14px; color: #111827; font-weight: 700; margin-top: 2px; text-transform: uppercase; }
            .photo { position: absolute; top: 90px; right: 30px; width: 130px; height: 160px; background: white; border: 1px solid #9ca3af; display: flex; justify-content: center; align-items: center; font-size: 10px; text-align: center; color: #9ca3af; }
            .validite-box { position: absolute; bottom: 45px; right: 30px; background-color: white; border: 1px solid #9ca3af; padding: 5px 10px; text-align: center; border-radius: 4px; }
            .validite-box p { margin: 0; font-size: 9px; color: #4b5563; }
            .validite-box h3 { margin: 2px 0 0 0; font-size: 14px; color: #111827; }
            .footer { position: absolute; bottom: 0; width: 100%; height: 30px; background-color: #0891b2; display: flex; align-items: center; padding-left: 20px; }
            .footer p { color: white; font-size: 10px; margin: 0; font-style: italic; }
            .signature { position: absolute; bottom: 50px; left: 30px; width: 150px; border-top: 1px solid #6b7280; text-align: center; padding-top: 4px; font-size: 10px; color: #4b5563; }
            @media print { body { background-color: white; } .carte { box-shadow: none; -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
          </style>
        </head>
        <body>
          <div class="carte">
            <div class="header">
              <img src="${window.location.origin}/logo.png" alt="Logo" class="logo" />
              <div class="polygon"><h1>Carte d'étudiant</h1></div>
            </div>
            <div class="infos">
              <div class="info-row"><div class="info-label">Nom</div><div class="info-value">${etudiant.nom}</div></div>
              <div class="info-row"><div class="info-label">Prénom(s)</div><div class="info-value">${etudiant.prenom}</div></div>
              <div class="info-row"><div class="info-label">Né(e) le</div><div class="info-value">${dateNaissance}</div></div>
              <div class="info-row"><div class="info-label">Niveau</div><div class="info-value">${niveau}</div></div>
            </div>
            <div class="signature">Signature du titulaire</div>
            <div class="photo">Emplacement<br/>Photo</div>
            <div class="validite-box"><p>Validité du</p><h3>${annee}</h3></div>
            <div class="footer"><p>Cette carte est strictement personnelle.</p></div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close(); printWindow.focus(); setTimeout(() => { printWindow.print(); }, 500);
  }

  function handleExport() {
    const donneesExport = inscriptionsFiltrees.map((insc: any) => {
      let tauxAffiche = 'Non boursier';
      if (insc.bourse) { tauxAffiche = `${insc.bourse.tauxBourse}%`; } 
      else if (insc.statut?.toUpperCase().includes('TRIPLANT')) { tauxAffiche = '0% (Triplant)'; } 
      else if (insc.statut?.toUpperCase().includes('ANCIEN')) { tauxAffiche = '0% (Ancien BAC)'; } 
      else if (insc.statut?.toUpperCase().includes('FONCTIONNAIRE')) { tauxAffiche = '0% (Fonctionnaire)'; }

      return {
        'Nom': insc.etudiant?.nom || '', 'Prénom': insc.etudiant?.prenom || '', 'CIN': insc.etudiant?.cin || '',
        'Niveau': insc.niveau?.codeNiveau || '', 'Année': insc.anneeAcademique, 'Statut': insc.statutValidation,
        'Taux Bourse': tauxAffiche, 'Motif': insc.bourse?.observation || insc.statut || '',
      }
    });
    const feuille = XLSX.utils.json_to_sheet(donneesExport);
    const classeur = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(classeur, feuille, "Inscriptions");
    XLSX.writeFile(classeur, `Liste_Inscriptions_${anneeFiltre}.xlsx`);
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center text-gray-900">
        <div>
          <h1 className="text-2xl font-bold">Inscriptions</h1>
          <p className="text-sm text-gray-700 font-medium">Année active (nouveaux) : <span className="font-bold text-cyan-800">{anneeActive}</span></p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExport} className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition shadow-sm"><Download className="h-4 w-4" /> Exporter</button>
          
          <button 
            onClick={() => setIsModalExistantOpen(true)} 
            disabled={anneeFiltre !== anneeActive}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition shadow-sm ${anneeFiltre === anneeActive ? 'bg-cyan-700 text-white hover:bg-cyan-800' : 'bg-gray-400 text-gray-200 cursor-not-allowed'}`}
            title={anneeFiltre !== anneeActive ? `Sélectionnez ${anneeActive} pour inscrire` : "Inscrire un étudiant"}
          >
            <Search className="h-4 w-4" /> Inscrire un étudiant
          </button>
        </div>
      </div>

      {message && <div className="bg-emerald-100/80 text-emerald-900 border border-emerald-300 p-3 rounded-lg shadow-sm font-medium">{message}</div>}
      {erreur && <div className="bg-red-100/80 text-red-900 border border-red-300 p-3 rounded-lg shadow-sm font-medium">{erreur}</div>}

      {/* ⚠️ BARRE DE FILTRE PAR ANNÉE */}
      <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm flex gap-4 items-center">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-cyan-700" />
          <label className="text-sm font-bold text-gray-700">Afficher l'année :</label>
        </div>
        <select 
          value={anneeFiltre || anneeActive} 
          onChange={(e) => setAnneeFiltre(e.target.value)}
          className="p-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 font-bold focus:outline-none focus:border-cyan-600 min-w-[150px]"
        >
          {anneesDisponibles.map(annee => (
            <option key={annee} value={annee}>{annee} {annee === anneeActive ? '(Active)' : ''}</option>
          ))}
        </select>
        
        <div className="relative flex-1 ml-4">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
          <input type="text" placeholder="Rechercher un étudiant..." value={recherche} onChange={(e) => setRecherche(e.target.value)} className="pl-9 pr-4 py-2 bg-gray-50 text-gray-900 placeholder-gray-400 border border-gray-200 rounded-lg text-sm w-full focus:outline-none focus:border-cyan-600 transition-colors" />
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm text-gray-900">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
            <tr><th className="p-4 font-semibold">Étudiant</th><th className="p-4 font-semibold">Niveau</th><th className="p-4 font-semibold">Année</th><th className="p-4 font-semibold">Statut</th><th className="p-4 font-semibold">Bourse</th><th className="p-4 font-semibold text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (<tr><td colSpan={6} className="p-4 text-center text-gray-500">Chargement...</td></tr>) : inscriptionsFiltrees.length === 0 ? (<tr><td colSpan={6} className="p-4 text-center text-gray-500">Aucune inscription pour l'année {anneeFiltre || anneeActive}</td></tr>) : (
              inscriptionsFiltrees.map((insc: any) => (
                <tr key={insc.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-medium text-gray-900">{insc.etudiant?.nom} {insc.etudiant?.prenom}</td>
                  <td className="p-4 text-gray-600">{insc.niveau?.codeNiveau}</td>
                  <td className="p-4 text-gray-600 font-bold">{insc.anneeAcademique}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${insc.statutValidation === 'VALIDEE' ? 'bg-green-100 border-green-200 text-green-700' : insc.statutValidation === 'EN_ATTENTE' ? 'bg-orange-100 border-orange-200 text-orange-700' : 'bg-red-100 border-red-200 text-red-700'}`}>
                      {insc.statutValidation}
                    </span>
                  </td>
                  <td className="p-4 font-bold">
                    {insc.bourse ? (<span className="text-green-700">{insc.bourse.tauxBourse}%</span>) 
                    : insc.statut && insc.statut.toUpperCase().includes('TRIPLANT') ? (<span className="text-red-600">0% (Triplant)</span>) 
                    : insc.statut && insc.statut.toUpperCase().includes('ANCIEN') ? (<span className="text-orange-600">0% (Ancien BAC)</span>) 
                    : insc.statut && insc.statut.toUpperCase().includes('FONCTIONNAIRE') ? (<span className="text-gray-600">0% (Fonctionnaire)</span>) 
                    : (<span className="text-gray-400">-</span>)}
                  </td>
                  <td className="p-4 text-right flex justify-end gap-2">
                    {insc.statutValidation === 'EN_ATTENTE' && anneeFiltre === anneeActive && (
                      <>
                        <button onClick={() => handleValidate(insc.id)} className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition" title="Valider"><Check className="h-4 w-4" /></button>
                        <button onClick={() => handleReject(insc.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Rejeter"><X className="h-4 w-4" /></button>
                      </>
                    )}
                    
                    {insc.statutValidation === 'VALIDEE' && (
                      <>
                        <button onClick={() => handleValidate(insc.id)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Recalculer la bourse"><RefreshCw className="h-4 w-4" /></button>
                        <button onClick={() => handlePrintCarte(insc)} className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition" title="Imprimer la carte d'étudiante">
                          <IdCard className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isModalExistantOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex justify-between mb-4"><h2 className="text-xl font-bold text-gray-900">Inscrire un étudiant existant</h2><button onClick={() => setIsModalExistantOpen(false)} className="text-gray-500 hover:text-gray-800"><X className="h-6 w-6" /></button></div>
            {erreur && <div className="bg-red-100 border border-red-300 text-red-900 p-2 mb-4 rounded-lg text-sm font-medium">{erreur}</div>}
            <form onSubmit={handleSubmitExistant} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rechercher par CIN</label>
                <input type="text" placeholder="Ex: 512..." required value={formExistant.cin} onChange={(e) => setFormExistant({...formExistant, cin: e.target.value})} className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-cyan-600" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Décision de l'année précédente</label>
                <select required value={formExistant.decision} onChange={(e) => setFormExistant({...formExistant, decision: e.target.value})} className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600">
                  <option value="ADMIS">Admis (Passe au niveau supérieur)</option>
                  <option value="REDOUBLANT">Redoublant (Reste dans le même niveau)</option>
                  <option value="TRIPLANT">Triplant (Reste dans le même niveau)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Année académique</label>
                <input type="text" disabled value={anneeActive} className="w-full p-2 bg-gray-200 border border-gray-300 rounded-lg text-gray-600 font-bold focus:outline-none cursor-not-allowed" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Droits (Ar)</label>
                <input type="number" required value={formExistant.droitsInscription} onChange={(e) => setFormExistant({...formExistant, droitsInscription: parseInt(e.target.value)})} className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600" />
              </div>
              <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white p-3 rounded-xl font-medium mt-4 transition-all shadow-sm">Créer l'inscription</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
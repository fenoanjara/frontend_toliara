import { useEffect, useState } from 'react';
import { Plus, X, Search, Upload, Eye, Pencil, Trash2, Printer } from 'lucide-react';
import api from '../lib/api';

export default function Etudiants() {
  const [etudiants, setEtudiants] = useState([]);
  const [recherche, setRecherche] = useState('');
  const [loading, setLoading] = useState(true);
  
  // États pour le formulaire (Création et Modification)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [erreur, setErreur] = useState('');
  
  // État pour la vue détails
  const [selectedEtudiant, setSelectedEtudiant] = useState<any>(null);
  
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const initialFormData = {
    nom: '', prenom: '', cin: '', sexe: 'M',
    dateNaissance: '2000-01-01', lieuNaissance: 'Toliara', nationalite: 'Malagasy',
    lieuDelivranceCin: '', dateDelivranceCin: '2015-01-01', serieBacc: '',
    nomMere: '', numTelephone: '', email: '', adresse: '',
    anneeBacc: 2026, estFonctionnaire: false, niveauChoisi: '',
  };

  const [formData, setFormData] = useState(initialFormData);

  const niveauxGeneriques = [
    { value: 'L1', label: 'L1' }, { value: 'L2', label: 'L2' }, { value: 'L3', label: 'L3' },
    { value: 'M1', label: 'M1' }, { value: 'M2', label: 'M2' }, { value: 'D1', label: 'D1' }, { value: 'D2', label: 'D2' },
  ];

  const suffixeFaculte: { [key: string]: string } = { 'FS': 'GL', 'FM': 'MED', 'FDSP': 'DROIT' };
  const anneesBacc = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015];

  async function fetchEtudiants() {
    try {
      const res = await api.get('/etudiants');
      setEtudiants(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchEtudiants(); }, []);

  async function handleRecherche(query: string) {
    setRecherche(query);
    if (query.length > 1) {
      try {
        const res = await api.get(`/etudiants/search?q=${query}`);
        setEtudiants(res.data);
      } catch (err) { console.error(err); }
    } else if (query === '') {
      fetchEtudiants();
    }
  }

  function handleOpenModal(etudiant: any = null) {
    setErreur('');
    if (etudiant) {
      setIsEditing(true);
      setEditingId(etudiant.id);
      
      const dateNais = etudiant.dateNaissance ? new Date(etudiant.dateNaissance).toISOString().split('T')[0] : '2000-01-01';
      const dateCin = etudiant.dateDelivranceCin ? new Date(etudiant.dateDelivranceCin).toISOString().split('T')[0] : '';

      setFormData({
        ...initialFormData,
        ...etudiant,
        dateNaissance: dateNais,
        dateDelivranceCin: dateCin,
        niveauChoisi: '',
      });
    } else {
      setIsEditing(false);
      setEditingId(null);
      setFormData(initialFormData);
    }
    setIsModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErreur('');

    const cinRegex = /^512\d{9}$/;
    if (!cinRegex.test(formData.cin)) {
      setErreur("Le CIN doit commencer par 512 et contenir exactement 12 chiffres.");
      return;
    }

    try {
      if (isEditing) {
        await api.put(`/etudiants/${editingId}`, formData);
      } else {
        if (!formData.niveauChoisi) {
          setErreur("Veuillez choisir un niveau d'inscription.");
          return;
        }
        const codeNiveauComplet = `${formData.niveauChoisi}-${suffixeFaculte[user.codeFac]}`;
        await api.post('/etudiants/creer-avec-faculte', {
          ...formData,
          codeNiveau: codeNiveauComplet,
          anneeAcademique: '2026-2027',
          droitsInscription: 25000,
        });
      }
      
      setIsModalOpen(false);
      await fetchEtudiants();
    } catch (err: any) {
      console.error(err);
      setErreur(err.response?.data?.message || 'Erreur lors de l\'enregistrement');
    }
  }

  async function handleDelete(id: number, nom: string) {
    const confirme = window.confirm(`Voulez-vous vraiment supprimer l'étudiant ${nom} ?`);
    if (!confirme) return;

    try {
      await api.delete(`/etudiants/${id}`);
      await fetchEtudiants();
    } catch (err: any) {
      alert(`❌ Impossible de supprimer : ${err.response?.data?.message || "Erreur"}`);
    }
  }

  // ⚠️ NOUVELLE FONCTION D'IMPRESSION AVEC LES INFOS DE BOURSE
  async function handlePrint(id: number) {
    try {
      // On récupère toutes les infos de l'étudiant (avec ses inscriptions et sa bourse)
      const res = await api.get(`/etudiants/${id}`);
      const etudiant = res.data;

      // On cherche la dernière inscription (pour voir s'il est boursier cette année)
      let infoBourse = "Aucune inscription enregistrée.";
      let couleurBourse = "#666";

      if (etudiant.inscriptions && etudiant.inscriptions.length > 0) {
        // On prend la dernière inscription en date
        const derniereInscription = etudiant.inscriptions[etudiant.inscriptions.length - 1];
        
        if (derniereInscription.bourse) {
          // Il a une bourse
          infoBourse = `BOURSIER (${derniereInscription.bourse.tauxBourse}%)<br/><span style="font-size: 12px; font-weight: normal; color: #444;">Motif : ${derniereInscription.bourse.observation || 'Non précisé'}</span>`;
          couleurBourse = "#16a34a"; // Vert
        } else {
          // Il n'a pas de bourse
          infoBourse = `NON BOURSIER`;
          couleurBourse = "#dc2626"; // Rouge
          
          if (derniereInscription.statutValidation === 'EN_ATTENTE') {
            infoBourse += `<br/><span style="font-size: 12px; font-weight: normal; color: #d97706;">(Dossier en attente de validation)</span>`;
          } else {
            infoBourse += `<br/><span style="font-size: 12px; font-weight: normal; color: #444;">Motif : Non éligible ou droits non payés</span>`;
          }
        }
      }

      const printWindow = window.open('', '', 'height=800,width=800');
      if (!printWindow) return;

      printWindow.document.write(`
        <html>
          <head>
            <title>Fiche Étudiant - ${etudiant.nom} ${etudiant.prenom}</title>
            <style>
              body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #333; }
              .header { text-align: center; border-bottom: 2px solid #0891b2; padding-bottom: 10px; margin-bottom: 20px; }
              .header h1 { margin: 0; color: #0891b2; font-size: 24px; }
              .header p { margin: 5px 0 0 0; font-size: 14px; color: #666; }
              .title { text-align: center; font-size: 20px; font-weight: bold; margin-bottom: 30px; text-decoration: underline; }
              .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
              .box { border: 1px solid #ddd; padding: 10px; border-radius: 5px; background-color: #fafafa; }
              .label { font-size: 11px; color: #666; text-transform: uppercase; margin-bottom: 3px; font-weight: bold; }
              .value { font-size: 15px; font-weight: bold; color: #111; }
              .bourse-box { grid-column: span 2; border: 2px dashed #ccc; padding: 15px; text-align: center; border-radius: 8px; margin-top: 10px; background-color: #fff; }
              .footer { margin-top: 50px; display: flex; justify-content: space-between; }
              .signature { border-top: 1px solid #333; width: 200px; text-align: center; padding-top: 5px; font-size: 14px; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>UNIVERSITÉ DE TOLIARA</h1>
              <p>Service de la Scolarité</p>
            </div>
            
            <div class="title">FICHE DE RENSEIGNEMENTS ÉTUDIANT</div>

            <div class="grid">
              <div class="box"><div class="label">Nom</div><div class="value">${etudiant.nom}</div></div>
              <div class="box"><div class="label">Prénom</div><div class="value">${etudiant.prenom}</div></div>
              
              <div class="box"><div class="label">Numéro CIN</div><div class="value">${etudiant.cin}</div></div>
              <div class="box"><div class="label">Sexe</div><div class="value">${etudiant.sexe === 'M' ? 'Masculin' : 'Féminin'}</div></div>
              
              <div class="box"><div class="label">Date de naissance</div><div class="value">${etudiant.dateNaissance ? new Date(etudiant.dateNaissance).toLocaleDateString('fr-FR') : '-'}</div></div>
              <div class="box"><div class="label">Lieu de naissance</div><div class="value">${etudiant.lieuNaissance || '-'}</div></div>

              <div class="box"><div class="label">Nationalité</div><div class="value">${etudiant.nationalite || '-'}</div></div>
              <div class="box"><div class="label">Nom de la mère</div><div class="value">${etudiant.nomMere || '-'}</div></div>

              <div class="box"><div class="label">Lieu de délivrance CIN</div><div class="value">${etudiant.lieuDelivranceCin || '-'}</div></div>
              <div class="box"><div class="label">Date de délivrance CIN</div><div class="value">${etudiant.dateDelivranceCin ? new Date(etudiant.dateDelivranceCin).toLocaleDateString('fr-FR') : '-'}</div></div>

              <div class="box"><div class="label">Année BAC</div><div class="value">${etudiant.anneeBacc || '-'}</div></div>
              <div class="box"><div class="label">Série BAC</div><div class="value">${etudiant.serieBacc || '-'}</div></div>

              <div class="box"><div class="label">Téléphone</div><div class="value">${etudiant.numTelephone || '-'}</div></div>
              <div class="box"><div class="label">Email</div><div class="value">${etudiant.email || '-'}</div></div>

              <div class="box" style="grid-column: span 2;"><div class="label">Adresse exacte</div><div class="value">${etudiant.adresse || '-'}</div></div>
              
              <!-- ⚠️ NOUVEAU BLOC POUR LA BOURSE -->
              <div class="bourse-box">
                <div class="label" style="font-size: 14px; margin-bottom: 8px;">Situation de la Bourse</div>
                <div class="value" style="font-size: 22px; color: ${couleurBourse};">${infoBourse}</div>
              </div>

            </div>

            <div class="footer">
              <div class="signature">Signature de l'étudiant</div>
              <div class="signature">Cachet de l'Université</div>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => { printWindow.print(); }, 500); 
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la récupération des données pour l'impression.");
    }
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const data = new FormData();
    data.append('file', file);
    try {
      const res = await api.post('/etudiants/import', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      alert(`✅ ${res.data.importes} étudiants importés !`);
      await fetchEtudiants();
    } catch (err: any) {
      alert(`❌ Erreur : ${err.response?.data?.message || "Erreur"}`);
    }
  }

  return (
    <div className="space-y-6">
      
      {/* En-tête */}
      <div className="flex justify-between items-center text-gray-900">
        <h1 className="text-2xl font-bold">Étudiants</h1>
        <div className="flex gap-2">
          <label className="flex items-center gap-2 bg-cyan-700 text-white px-4 py-2 rounded-lg hover:bg-cyan-800 transition cursor-pointer shadow-sm">
            <Upload className="h-4 w-4" /> Importer Excel
            <input type="file" accept=".xlsx, .xls" className="hidden" onChange={handleImport} />
          </label>
          <button onClick={() => handleOpenModal()} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition shadow-sm">
            <Plus className="h-4 w-4" /> Nouvel étudiant
          </button>
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="bg-white/40 backdrop-blur-lg border border-white/60 p-4 rounded-xl shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
          <input 
            type="text" 
            placeholder="Rechercher par nom, prénom ou CIN..." 
            value={recherche}
            onChange={(e) => handleRecherche(e.target.value)}
            className="pl-9 pr-4 py-2 bg-transparent text-gray-900 placeholder-gray-600 border border-white/50 rounded-lg text-sm w-full focus:outline-none focus:border-cyan-600 transition-colors" 
          />
        </div>
      </div>

      {/* Tableau */}
      <div className="bg-white/40 backdrop-blur-lg border border-white/60 rounded-xl overflow-hidden shadow-sm text-gray-900">
        <table className="w-full text-left">
          <thead className="bg-white/30 border-b border-white/40 text-gray-700 text-sm">
            <tr>
              <th className="p-4 font-semibold">Nom</th>
              <th className="p-4 font-semibold">Prénom</th>
              <th className="p-4 font-semibold">CIN</th>
              <th className="p-4 font-semibold">Année BAC</th>
              <th className="p-4 font-semibold">Fonctionnaire</th>
              <th className="p-4 font-semibold text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/30">
            {loading ? (
              <tr><td colSpan={6} className="p-4 text-center text-gray-700">Chargement...</td></tr>
            ) : etudiants.length === 0 ? (
              <tr><td colSpan={6} className="p-4 text-center text-gray-700">Aucun étudiant trouvé</td></tr>
            ) : (
              etudiants.map((e: any) => (
                <tr key={e.id} className="hover:bg-white/50 transition-colors">
                  <td className="p-4 font-medium text-gray-900">{e.nom}</td>
                  <td className="p-4 text-gray-800">{e.prenom}</td>
                  <td className="p-4 text-gray-800 font-mono">{e.cin}</td>
                  <td className="p-4 text-gray-800">{e.anneeBacc || '-'}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border backdrop-blur-sm ${e.estFonctionnaire ? 'bg-red-500/80 border-red-600/50 text-white' : 'bg-green-500/80 border-green-600/50 text-white'}`}>
                      {e.estFonctionnaire ? 'Oui' : 'Non'}
                    </span>
                  </td>
                  
                  {/* ⚠️ LES BOUTONS D'ACTION */}
                  <td className="p-4 flex justify-center gap-1">
                    <button onClick={() => setSelectedEtudiant(e)} className="p-2 text-cyan-700 hover:bg-cyan-100 rounded-lg transition" title="Voir détails">
                      <Eye className="h-5 w-5" />
                    </button>
                    <button onClick={() => handlePrint(e.id)} className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg transition" title="Imprimer la fiche">
                      <Printer className="h-5 w-5" />
                    </button>
                    <button onClick={() => handleOpenModal(e)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition" title="Modifier">
                      <Pencil className="h-5 w-5" />
                    </button>
                    <button onClick={() => handleDelete(e.id, e.nom)} className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition" title="Supprimer">
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL 1 : AFFICHAGE DES DÉTAILS */}
      {selectedEtudiant && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-xl border border-white/50 p-6 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl text-gray-900">
            <div className="flex justify-between mb-4 border-b border-gray-200 pb-2">
              <h2 className="text-xl font-bold text-cyan-800">Dossier de {selectedEtudiant.nom} {selectedEtudiant.prenom}</h2>
              <button onClick={() => setSelectedEtudiant(null)} className="text-gray-500 hover:text-gray-800"><X className="h-6 w-6" /></button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm mt-4">
              <div><p className="text-gray-500">CIN</p><p className="font-bold">{selectedEtudiant.cin}</p></div>
              <div><p className="text-gray-500">Sexe</p><p className="font-bold">{selectedEtudiant.sexe === 'M' ? 'Masculin' : 'Féminin'}</p></div>
              
              <div><p className="text-gray-500">Date de naissance</p><p className="font-bold">{selectedEtudiant.dateNaissance ? new Date(selectedEtudiant.dateNaissance).toLocaleDateString('fr-FR') : '-'}</p></div>
              <div><p className="text-gray-500">Lieu de naissance</p><p className="font-bold">{selectedEtudiant.lieuNaissance || '-'}</p></div>

              <div><p className="text-gray-500">Nationalité</p><p className="font-bold">{selectedEtudiant.nationalite}</p></div>
              <div><p className="text-gray-500">Nom de la mère</p><p className="font-bold">{selectedEtudiant.nomMere || '-'}</p></div>

              <div><p className="text-gray-500">Lieu de délivrance CIN</p><p className="font-bold">{selectedEtudiant.lieuDelivranceCin || '-'}</p></div>
              <div><p className="text-gray-500">Date de délivrance CIN</p><p className="font-bold">{selectedEtudiant.dateDelivranceCin ? new Date(selectedEtudiant.dateDelivranceCin).toLocaleDateString('fr-FR') : '-'}</p></div>

              <div><p className="text-gray-500">Année BAC</p><p className="font-bold">{selectedEtudiant.anneeBacc || '-'}</p></div>
              <div><p className="text-gray-500">Série BAC</p><p className="font-bold">{selectedEtudiant.serieBacc || '-'}</p></div>

              <div><p className="text-gray-500">Téléphone</p><p className="font-bold">{selectedEtudiant.numTelephone || '-'}</p></div>
              <div><p className="text-gray-500">Email</p><p className="font-bold">{selectedEtudiant.email || '-'}</p></div>

              <div className="col-span-2"><p className="text-gray-500">Adresse exacte</p><p className="font-bold">{selectedEtudiant.adresse || '-'}</p></div>
            </div>

            <div className="flex gap-2 mt-6">
              <button onClick={() => setSelectedEtudiant(null)} className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 p-2 rounded-xl transition font-medium">
                Fermer
              </button>
              <button onClick={() => handlePrint(selectedEtudiant.id)} className="flex-1 flex justify-center items-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white p-2 rounded-xl transition font-medium shadow-sm">
                <Printer className="h-4 w-4" /> Imprimer la fiche
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2 : FORMULAIRE (Création / Modification) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-xl border border-white/50 p-6 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl text-gray-900">
            <div className="flex justify-between mb-4">
              <h2 className="text-xl font-bold">{isEditing ? 'Modifier l\'étudiant' : 'Nouvel Étudiant'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-800"><X className="h-6 w-6" /></button>
            </div>
            
            {erreur && <div className="bg-red-100/80 border border-red-300 text-red-900 p-2 mb-4 rounded-lg text-sm font-medium">{erreur}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
                  <input type="text" required value={formData.nom} onChange={(e) => setFormData({...formData, nom: e.target.value})} className="w-full p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prénom *</label>
                  <input type="text" required value={formData.prenom} onChange={(e) => setFormData({...formData, prenom: e.target.value})} className="w-full p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sexe</label>
                  <select value={formData.sexe} onChange={(e) => setFormData({...formData, sexe: e.target.value})} className="w-full p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600">
                    <option value="M">Masculin</option>
                    <option value="F">Féminin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom de la mère</label>
                  <input type="text" value={formData.nomMere} onChange={(e) => setFormData({...formData, nomMere: e.target.value})} className="w-full p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date de naissance</label>
                  <input type="date" required value={formData.dateNaissance} onChange={(e) => setFormData({...formData, dateNaissance: e.target.value})} className="w-full p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Lieu de naissance</label>
                  <input type="text" required value={formData.lieuNaissance} onChange={(e) => setFormData({...formData, lieuNaissance: e.target.value})} className="w-full p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nationalité</label>
                  <input type="text" required value={formData.nationalite} onChange={(e) => setFormData({...formData, nationalite: e.target.value})} className="w-full p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 p-3 bg-white/30 rounded-xl border border-white/40">
                <div>
                  <label className="block text-sm font-bold text-gray-800 mb-1">Numéro CIN *</label>
                  <input type="text" required maxLength={12} placeholder="512..." value={formData.cin} onChange={(e) => setFormData({...formData, cin: e.target.value})} disabled={isEditing} className={`w-full p-2 border rounded-lg font-mono ${isEditing ? 'bg-gray-200 text-gray-500 cursor-not-allowed border-gray-300' : 'bg-white/50 border-white/60 text-gray-900 focus:border-cyan-600'}`} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Lieu de délivrance</label>
                  <input type="text" value={formData.lieuDelivranceCin} onChange={(e) => setFormData({...formData, lieuDelivranceCin: e.target.value})} className="w-full p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date de délivrance</label>
                  <input type="date" value={formData.dateDelivranceCin} onChange={(e) => setFormData({...formData, dateDelivranceCin: e.target.value})} className="w-full p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Année BAC</label>
                  <select required value={formData.anneeBacc} onChange={(e) => setFormData({...formData, anneeBacc: parseInt(e.target.value)})} className="w-full p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600">
                    {anneesBacc.map((annee) => (<option key={annee} value={annee}>{annee}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Série du BAC</label>
                  <input type="text" placeholder="Ex: Série C, OSE..." value={formData.serieBacc} onChange={(e) => setFormData({...formData, serieBacc: e.target.value})} className="w-full p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Numéro Téléphone</label>
                  <input type="tel" value={formData.numTelephone} onChange={(e) => setFormData({...formData, numTelephone: e.target.value})} className="w-full p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Adresse Email</label>
                  <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Adresse exacte</label>
                  <input type="text" value={formData.adresse} onChange={(e) => setFormData({...formData, adresse: e.target.value})} className="w-full p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600" />
                </div>
                
                {!isEditing && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Niveau d'inscription *</label>
                    <select required value={formData.niveauChoisi} onChange={(e) => setFormData({...formData, niveauChoisi: e.target.value})} className="w-full p-2 bg-white/50 border border-white/60 rounded-lg text-gray-900 focus:outline-none focus:border-cyan-600">
                      <option value="">-- Choisir --</option>
                      {niveauxGeneriques.map((n) => (<option key={n.value} value={n.value}>{n.label}</option>))}
                    </select>
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 mt-4 p-2 bg-white/40 rounded-lg border border-white/50 cursor-pointer">
                <input type="checkbox" checked={formData.estFonctionnaire} onChange={(e) => setFormData({...formData, estFonctionnaire: e.target.checked})} className="h-4 w-4 accent-cyan-600" />
                <span className="text-sm font-medium text-gray-800">Est fonctionnaire ?</span>
              </label>

              <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white p-3 rounded-xl font-medium mt-4 transition-all shadow-sm">
                {isEditing ? 'Enregistrer les modifications' : 'Enregistrer et Inscrire'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
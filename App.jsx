import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, collection, onSnapshot, updateDoc, deleteDoc, addDoc } from 'firebase/firestore';
import {
  MessageCircle,
  UserPlus,
  DollarSign,
  CheckCircle,
  AlertCircle,
  Search,
  Trash2,
  Clock,
  X,
  Settings,
  User,
  Play,
  SkipForward,
  History,
  LayoutDashboard,
  Send,
  Smartphone,
  FileSpreadsheet,
  LogOut,
  Car,
  ChevronRight,
  Wallet,
  Gavel,
  PlusCircle,
  Calendar as CalendarIcon,
  UploadCloud,
  Zap,
  Flame,
  Bird,
  ShieldCheck,
  Hammer,
  Gem,
  Sparkles,
  Wand2,
  Scroll,
  Trophy,
  Globe,
  Stars,
  Ghost,
  Key,
  UserMinus,
  CloudRain,
  Mail,
  Image as ImageIcon,
  Copy,
  ExternalLink,
  Sun,
  Moon
} from 'lucide-react';

// --- CONFIGURACIÓN DE FIREBASE ---
// REEMPLAZA ESTOS VALORES CON LOS QUE COPIASTE DE TU PROYECTO DE FIREBASE:
const firebaseConfig = {
  apiKey: "PEGA_AQUI_TU_API_KEY",
  authDomain: "PEGA_AQUI_TU_AUTH_DOMAIN",
  projectId: "PEGA_AQUI_TU_PROJECT_ID",
  storageBucket: "PEGA_AQUI_TU_STORAGE_BUCKET",
  messagingSenderId: "PEGA_AQUI_TU_MESSAGING_SENDER_ID",
  appId: "PEGA_AQUI_TU_APP_ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'autoclub-magic-v7';

const DEFAULT_EXECUTIVES = [
  'Fabiola Narváez',
  'Gianella Baux',
  'Jordy Cruz',
  'Miguel Gurumendi',
];

export default function App() {
  // --- ESTADOS PRINCIPALES ---
  const [user, setUser] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [view, setView] = useState('overview'); 
  const [adjSubView, setAdjSubView] = useState('ADP'); 
  const [loading, setLoading] = useState(true);
  const [executives, setExecutives] = useState([]); 
  const [senderNumber, setSenderNumber] = useState('0963098362');
  const [darkMode, setDarkMode] = useState(true);
  
  // Modales
  const [showAddModal, setShowAddModal] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showUserMgmtModal, setShowUserMgmtModal] = useState(false); 
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false); 
  const [deleteTarget, setDeleteTarget] = useState(null);
  
  // Bóveda de Imágenes
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [mediaVault, setMediaVault] = useState([]);
  const [activeImageId, setActiveImageId] = useState(null);
  const [imageName, setImageName] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  // Despachador de Búhos (WhatsApp Preview)
  const [selectedClientForDispatch, setSelectedClientForDispatch] = useState(null);
  const [showDispatchModal, setShowDispatchModal] = useState(false);
  const [dispatchMode, setDispatchMode] = useState('textAndImage'); // 'onlyText', 'textAndImage', 'onlyImage'

  const [newExecName, setNewExecName] = useState('');
  const [notification, setNotification] = useState(null);

  const initialClientState = {
    name: '', phone: '', installmentValue: '', planAmount: '', type: 'standard', subType: 'NONE', overdueCount: 1 
  };
  const [newClient, setNewClient] = useState(initialClientState);

  // --- AUTENTICACIÓN ---
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) { console.error("Error de conexión mágica:", error); }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // --- SINCRONIZACIÓN EN TIEMPO REAL ---
  // Sincronizar Prefectos
  useEffect(() => {
    if (!user) return;
    const execDoc = doc(db, 'artifacts', appId, 'public', 'data', 'config', 'executives_list');
    const unsub = onSnapshot(execDoc, (snapshot) => {
      if (snapshot.exists()) {
        setExecutives(snapshot.data().list || DEFAULT_EXECUTIVES);
      } else {
        setExecutives(DEFAULT_EXECUTIVES);
        setDoc(execDoc, { list: DEFAULT_EXECUTIVES });
      }
    });
    return () => unsub();
  }, [user]);

  // Sincronizar clientes
  useEffect(() => {
    if (!user || !currentUser) return;
    setLoading(true);
    const execId = currentUser.replace(/\s+/g, '').toLowerCase();
    const clientsCol = collection(db, 'artifacts', appId, 'public', 'data', `clients_${execId}`);
    
    const unsub = onSnapshot(clientsCol, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setClients(data);
      setLoading(false);
    }, (err) => {
      console.error("Error cargando bóveda:", err);
      setLoading(false);
    });
    return () => unsub();
  }, [user, currentUser]);

  // Sincronizar Bóveda de Imágenes en línea (Pública para todos los navegadores)
  useEffect(() => {
    if (!user) return;
    const mediaCol = collection(db, 'artifacts', appId, 'public', 'data', 'media_vault');
    const unsub = onSnapshot(mediaCol, (snapshot) => {
      const images = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setMediaVault(images);
    }, (err) => console.error("Error en bóveda multimedia:", err));
    return () => unsub();
  }, [user]);

  // --- EFECTOS DE PARTÍCULAS ---
  const [particles, setParticles] = useState([]);
  const handleMouseMove = (e) => {
    if (Math.random() > 0.88) {
      const newParticle = { id: Math.random(), x: e.clientX, y: e.clientY, size: Math.random() * 3 + 2 };
      setParticles(prev => [...prev.slice(-15), newParticle]);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => setParticles(prev => prev.slice(1)), 150);
    return () => clearInterval(timer);
  }, []);

  // --- UTILIDADES ---
  const showToast = (message) => {
    setNotification({ message });
    setTimeout(() => setNotification(null), 3500);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setClients([]);
    setView('overview');
  };

  // --- MOTOR FINANCIERO (ACV) ---
  const calculateFinancials = (client) => {
    try {
      if (!client) return { totalBase: 0, totalMora: 0, totalGasto: 0, grandTotal: 0, breakdown: [] };
      const cuota = parseFloat(client.installmentValue) || 0;
      const count = Math.max(0, parseInt(client.overdueCount) || 0);
      const montoPlan = parseFloat(client.planAmount) || 0;
      const isACV = client.subType === 'ACV';
      const today = new Date();

      if (!isACV) {
        const totalNeto = cuota * count;
        return { totalBase: totalNeto, totalMora: 0, totalGasto: 0, grandTotal: totalNeto, breakdown: [] };
      }

      let tapDecimal = montoPlan > 0 ? (((cuota * 72) - montoPlan) / montoPlan) / 6 : 0;
      let totalMoraValue = 0, totalGastoValue = 0, breakdown = [];

      for (let i = 0; i < count; i++) {
        const dueDate = new Date(today.getFullYear(), today.getMonth() - i, 5);
        const days = Math.max(0, Math.floor((today - dueDate) / (1000 * 60 * 60 * 24)));
        let recargoPerc = days >= 61 ? 0.10 : (days >= 31 ? 0.09 : (days >= 16 ? 0.07 : 0.05));
        const tasaAnualMora = tapDecimal + (tapDecimal * recargoPerc);
        const moraMes = (cuota * (tasaAnualMora / 365)) * days;
        const fee = (days > 15) ? 18.00 : 0; 
        totalMoraValue += moraMes; totalGastoValue += fee;
        breakdown.push({ date: dueDate.toLocaleDateString('es-EC'), days, cuotaBase: cuota, moraValue: moraMes, collectionFee: fee, subtotal: cuota + moraMes + fee });
      }
      return { totalBase: cuota * count, totalMora: totalMoraValue, totalGasto: totalGastoValue, grandTotal: (cuota * count) + totalMoraValue + totalGastoValue, breakdown };
    } catch (e) { return { totalBase: 0, totalMora: 0, totalGasto: 0, grandTotal: 0, breakdown: [] }; }
  };

  const generateMessageText = (client, mode) => {
    if (!client) return "";
    const calc = calculateFinancials(client);
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Buenos días' : 'Buenas tardes';
    
    if (mode === 'onlyImage') {
      const activeImgObj = executivesImages.find(i => i.id === activeImageId);
      if (activeImgObj) {
        return activeImgObj.url.startsWith('data:image') 
          ? "Le comparto el reporte gráfico de su estado de cuenta de Auto Club:" 
          : `Le comparto el reporte gráfico de su estado de cuenta de Auto Club:\n${activeImgObj.url}`;
      }
      return "Le comparto el reporte gráfico de su estado de cuenta de Auto Club:";
    }

    let msg = `${greeting} *${client.name.toUpperCase()}*. Esperando que se encuentre muy bien.\nLe saluda *${currentUser}* del área de cartera Auto Club.\nLe escribo para recordarle sus pagos pendientes:\n\n`;
    msg += `*AUTO CLUB - REPORTE DE PAGO*\n--------------------------------------------\n*APORTES PENDIENTES DE PAGO*\n--------------------------------------------\n`;
    msg += `*Cliente:* ${client.name.toUpperCase()}\n`;
    msg += `*Estado:* ${client.type === 'standard' ? 'ESTÁNDAR' : `ADJUDICADO (\${client.subType})`}\n`;
    msg += `*Cuota Mensual:* $${parseFloat(client.installmentValue).toFixed(2)}\n`;
    msg += `*# Ctas. Vencidas:* ${client.overdueCount}\n--------------------------------------------\n*DETALLE DE DEUDA:*\n`;

    if (client.type !== 'standard' && calc.breakdown.length > 0) {
      calc.breakdown.forEach((item, index) => {
        msg += `\n*#${index + 1} | Vence:* ${item.date}\n| Cuota: $${item.cuotaBase.toFixed(2)}\n`;
        if (client.subType === 'ACV') {
          msg += `| Mora (${item.days} d.): $${item.moraValue.toFixed(2)}\n| Gto. Cobranza: $${item.collectionFee.toFixed(2)}\n`;
        }
        msg += `| *SUBTOTAL: $${item.subtotal.toFixed(2)}*\n`;
      });
    } else {
      msg += `\n*Total Cuotas:* $${calc.totalBase.toFixed(2)}\n| *SUBTOTAL: $${calc.totalBase.toFixed(2)}*\n`;
    }

    msg += `\n--------------------------------------------\n`;
    if (client.subType === 'ACV') {
      msg += `Valor Mora Total: $${calc.totalMora.toFixed(2)}\nGastos Cobranza: $${calc.totalGasto.toFixed(2)}\n`;
    }
    msg += `💰 *TOTAL A PAGAR: $${calc.grandTotal.toFixed(2)}*\n--------------------------------------------\n\n`;
    
    if (mode === 'textAndImage') {
      const activeImgObj = executivesImages.find(i => i.id === activeImageId);
      if (activeImgObj && !activeImgObj.url.startsWith('data:image')) {
        msg += `🖼️ *Ver Imagen del Estado de Cuenta:* ${activeImgObj.url}\n\n`;
      }
    }
    
    msg += `Agradecemos realizar su pago a la brevedad y compartir el comprobante.`;
    return msg;
  };

  // --- FILTROS DE CLIENTES ---
  const standardList = useMemo(() => clients.filter(c => c && c.type === 'standard'), [clients]);
  const adpList = useMemo(() => clients.filter(c => c && c.type === 'adjudicated' && c.subType === 'ADP'), [clients]);
  const acvList = useMemo(() => clients.filter(c => c && c.type === 'adjudicated' && c.subType === 'ACV'), [clients]);

  const filteredList = useMemo(() => {
    let base = [];
    if (view === 'standard') base = standardList;
    else if (view === 'adjudicated') base = (adjSubView === 'ADP' ? adpList : acvList);
    return base.filter(c => (c.name || '').toLowerCase().includes(searchTerm.toLowerCase()));
  }, [view, adjSubView, standardList, adpList, acvList, searchTerm]);

  const stats = useMemo(() => {
    const sStd = standardList.reduce((acc, c) => acc + (parseFloat(c.installmentValue) * parseFloat(c.overdueCount)), 0);
    const sAdp = adpList.reduce((acc, c) => acc + (parseFloat(c.installmentValue) * parseFloat(c.overdueCount)), 0);
    const sAcv = acvList.reduce((acc, c) => acc + calculateFinancials(c).grandTotal, 0);
    return { std: sStd, adp: sAdp, acv: sAcv, total: sStd + sAdp + sAcv };
  }, [standardList, adpList, acvList]);

  // Filtrar las imágenes pertenecientes al prefecto actual o globales
  const executivesImages = useMemo(() => {
    if (!currentUser) return [];
    const execId = currentUser.replace(/\s+/g, '').toLowerCase();
    return mediaVault.filter(img => img.owner === 'global' || img.owner === execId);
  }, [mediaVault, currentUser]);

  // --- ACCIONES FIREBASE ---
  const handleClearDatabase = async () => {
    const execId = currentUser.replace(/\s+/g, '').toLowerCase();
    const toClear = clients.filter(c => deleteTarget === 'all' || (deleteTarget === 'standard' ? c.type === 'standard' : c.subType === deleteTarget));
    for (const c of toClear) { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', `clients_${execId}`, c.id)); }
    setShowDeleteConfirm(false);
    showToast("Bóveda purificada.");
  };

  const handleFileUpload = async (e, type, subType) => {
    const file = e?.target?.files?.[0];
    if (!file || !window.XLSX || !currentUser) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const workbook = window.XLSX.read(new Uint8Array(evt.target.result), { type: 'array' });
        const rows = window.XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { header: 1 });
        const execId = currentUser.replace(/\s+/g, '').toLowerCase();
        const clientsCol = collection(db, 'artifacts', appId, 'public', 'data', `clients_${execId}`);
        const newBatch = rows.slice(1).filter(r => r[0] && r[1]).map(row => ({
          name: String(row[0]).trim(), phone: String(row[1]).replace(/\D/g, ''),
          installmentValue: parseFloat(String(row[2]).replace(/[^\d.]/g, '')) || 0,
          overdueCount: parseInt(String(row[3]).replace(/[^\d.]/g, '')) || 1,
          planAmount: parseFloat(String(row[4] || 0).replace(/[^\d.]/g, '')) || 0,
          type, subType, status: 'active', lastMessage: null, paidToday: 0
        }));
        for (const item of newBatch) { await addDoc(clientsCol, item); }
        showToast("Registros invocados con éxito.");
      } catch (err) { showToast("Error en el pergamino."); }
      finally { setShowImportModal(false); }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleAddClient = async (e) => {
    e.preventDefault();
    const execId = currentUser.replace(/\s+/g, '').toLowerCase();
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', `clients_${execId}`), { ...newClient, status: 'active', paidToday: 0, lastMessage: null });
    setShowAddModal(false);
    showToast("Mago registrado.");
  };

  const handleAddExecutive = async (e) => {
    e.preventDefault();
    if (!newExecName.trim()) return;
    const newList = [...executives, newExecName.trim()];
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'executives_list'), { list: newList });
    setNewExecName('');
    showToast("Prefecto añadido.");
  };

  const handleDeleteExecutive = async (name) => {
    const newList = executives.filter(e => e !== name);
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'executives_list'), { list: newList });
    if (currentUser === name) handleLogout();
    showToast("Prefecto eliminado.");
  };

  // Guardar imagen en la nube
  const handleAddImage = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    const execId = currentUser.replace(/\s+/g, '').toLowerCase();
    let urlToSave = imageUrlInput.trim();

    if (!imageName.trim()) {
      showToast("Ingresa un nombre para el reporte gráfico.");
      return;
    }

    setUploadingImage(true);
    try {
      const mediaCol = collection(db, 'artifacts', appId, 'public', 'data', 'media_vault');
      await addDoc(mediaCol, {
        name: imageName.trim(),
        url: urlToSave || 'https://images.unsplash.com/photo-1598153346810-860daa814c4b?w=600&auto=format&fit=crop',
        owner: execId,
        createdAt: new Date().toISOString()
      });
      setImageName('');
      setImageUrlInput('');
      showToast("¡Imagen sincronizada en la nube!");
    } catch (err) {
      console.error(err);
      showToast("Error al invocar el retrato gráfico.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleLocalImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      setUploadingImage(true);
      try {
        const base64Data = evt.target.result;
        const execId = currentUser.replace(/\s+/g, '').toLowerCase();
        const mediaCol = collection(db, 'artifacts', appId, 'public', 'data', 'media_vault');
        
        await addDoc(mediaCol, {
          name: file.name.substring(0, 20) || 'Retrato Mágico',
          url: base64Data,
          owner: execId,
          createdAt: new Date().toISOString()
        });
        showToast("Archivo subido a la base en línea.");
      } catch (err) {
        console.error(err);
        showToast("Error de peso en el hechizo.");
      } finally {
        setUploadingImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteImage = async (id) => {
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'media_vault', id));
      if (activeImageId === id) setActiveImageId(null);
      showToast("Imagen desvanecida.");
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenManualModal = (type, subType = 'NONE') => {
    setNewClient({ ...initialClientState, type, subType });
    setShowAddModal(true);
  };

  const handleOpenDeleteConfirm = (target) => {
    setDeleteTarget(target);
    setShowDeleteConfirm(true);
  };

  const handleOpenDispatch = (client) => {
    setSelectedClientForDispatch(client);
    setShowDispatchModal(true);
  };

  const base64ToBlob = (base64, mimeType) => {
    const parts = base64.split(';base64,');

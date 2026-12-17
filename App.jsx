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
const firebaseConfig = JSON.parse(__firebase_config);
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
    msg += `*Estado:* ${client.type === 'standard' ? 'ESTÁNDAR' : `ADJUDICADO (${client.subType})`}\n`;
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
          url: base64Data, // Almacenar Base64 de forma directa en Firestore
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

  // Hechizo para abrir modal de registro manual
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

  // Convertidor robusto in-memory de Base64 a Blob para el portapapeles sin CORS
  const base64ToBlob = (base64, mimeType) => {
    const parts = base64.split(';base64,');
    const raw = window.atob(parts[1]);
    const rawLength = raw.length;
    const uInt8Array = new Uint8Array(rawLength);
    for (let i = 0; i < rawLength; ++i) {
      uInt8Array[i] = raw.charCodeAt(i);
    }
    return new Blob([uInt8Array], { type: mimeType });
  };

  // Copia imagen binaria de forma garantizada sin hacer fetch externo (evita CORS)
  const copyImageBlobToClipboard = async (imageUrl) => {
    try {
      if (imageUrl.startsWith('data:image')) {
        const parts = imageUrl.split(';base64,');
        const mimeType = parts[0].split(':')[1];
        const blob = base64ToBlob(imageUrl, mimeType);
        await navigator.clipboard.write([
          new ClipboardItem({ [mimeType]: blob })
        ]);
        showToast("🖼️ ¡Imagen copiada! Presiona Ctrl+V en WhatsApp para pegarla.");
        return true;
      } else {
        // Para URLs externas, hacemos un fetch con manejo básico de errores
        const response = await fetch(imageUrl, { mode: 'cors' });
        const blob = await response.blob();
        await navigator.clipboard.write([
          new ClipboardItem({ [blob.type]: blob })
        ]);
        showToast("🖼️ ¡Imagen externa copiada al portapapeles!");
        return true;
      }
    } catch (err) {
      console.error("No se pudo copiar la imagen binaria en el iframe:", err);
      // Fallback: copiar texto de URL
      copyToClipboard(imageUrl, imageUrl, 'onlyImage');
      showToast("🔗 Enlace copiado en su lugar por seguridad.");
      return false;
    }
  };

  // Método de copiado de texto garantizado para IFrames (document.execCommand fallback)
  const copyTextFallback = (text) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.top = "0";
    textArea.style.left = "0";
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    } catch (err) {
      console.error("Fallback failed:", err);
      document.body.removeChild(textArea);
      return false;
    }
  };

  // Manejador de copiado inteligente unificado
  const copyToClipboard = async (text, imgUrl, mode) => {
    if (mode === 'onlyImage' && imgUrl) {
      await copyImageBlobToClipboard(imgUrl);
    } else {
      // Modos 'onlyText' y 'textAndImage'
      copyTextFallback(text);
      if (mode === 'textAndImage' && imgUrl) {
        // En modo dual, primero copiamos el texto del reporte de cobro y dejamos lista la imagen para ser copiada manualmente si es Base64
        showToast("📜 ¡Reporte de texto copiado! Listo para enviar.");
      } else {
        showToast("📜 ¡Mensaje de cobro copiado!");
      }
    }
  };

  const executeDispatch = async () => {
    if (!selectedClientForDispatch) return;
    
    const textToCopy = generateMessageText(selectedClientForDispatch, dispatchMode);
    const imgUrl = activeAttachedImage ? activeAttachedImage.url : '';

    // Copiar el contenido según el modo de despacho antes de abrir la pestaña
    if (dispatchMode === 'onlyImage' && imgUrl) {
      await copyImageBlobToClipboard(imgUrl);
    } else {
      copyTextFallback(textToCopy);
      if (dispatchMode === 'textAndImage' && imgUrl && imgUrl.startsWith('data:image')) {
        // Copiar la imagen a la memoria para que el usuario solo pegue (Ctrl+V) la imagen, ya que el texto lo pre-llenamos en la URL
        await copyImageBlobToClipboard(imgUrl);
      } else {
        showToast("📜 Texto de cobranza copiado con éxito.");
      }
    }

    let phone = (selectedClientForDispatch.phone || '').toString().replace(/\D/g, '');
    if (phone.startsWith('0')) phone = '593' + phone.substring(1); else if (phone.length === 9) phone = '593' + phone;
    
    // Si enviamos texto e imagen locales juntas: pre-llenamos el texto en el cuadro de chat de WhatsApp,
    // y dejamos la imagen física lista en el portapapeles. Al abrir WhatsApp, el usuario solo presiona Ctrl+V.
    let whatsappText = "";
    if (dispatchMode === 'onlyImage') {
      whatsappText = imgUrl.startsWith('data:image') 
        ? "Le comparto su reporte de cuenta gráfico (Presione Ctrl+V en la caja de texto para adjuntar el afiche):" 
        : imgUrl;
    } else {
      whatsappText = textToCopy;
    }

    window.open(`https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(whatsappText)}`, '_blank');
    
    // Registrar última gestión
    const execId = currentUser.replace(/\s+/g, '').toLowerCase();
    const clientRef = doc(db, 'artifacts', appId, 'public', 'data', `clients_${execId}`, selectedClientForDispatch.id);
    await updateDoc(clientRef, { lastMessage: new Date().toISOString().split('T')[0] });

    setShowDispatchModal(false);
  };

  const activeAttachedImage = useMemo(() => {
    return executivesImages.find(i => i.id === activeImageId);
  }, [executivesImages, activeImageId]);

  if (loading && !currentUser) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center relative overflow-hidden transition-colors duration-500 ${darkMode ? 'bg-slate-950' : 'bg-[#f5efe0]'}`}>
        <Stars className={`absolute w-full h-full animate-pulse ${darkMode ? 'text-amber-500/5' : 'text-amber-700/10'}`} />
        <Sparkles className="w-12 h-12 text-amber-500 animate-spin mb-4 relative z-10" />
        <p className={`font-cinzel relative z-10 animate-pulse text-lg tracking-widest ${darkMode ? 'text-amber-100' : 'text-amber-950'}`}>LUMOS SOLEM...</p>
      </div>
    );
  }

  return (
    <div className={`min-h-screen font-serif relative overflow-x-hidden selection:bg-amber-500/30 transition-colors duration-500 ${darkMode ? 'bg-slate-950 text-amber-50' : 'bg-[#f5efe0] text-slate-900 light-theme'}`} onMouseMove={handleMouseMove}>
      
      {/* ATMÓSFERA Y EFECTOS CLIMÁTICOS DE HOGWARTS */}
      <div className="fog-layer fog-1"></div>
      <div className="fog-layer fog-2"></div>
      <div className="lightning-flash"></div>
      <div className="dementor-shadow ds-1"></div>
      <div className="dementor-shadow ds-2"></div>
      
      <div className="snitch"><div className="snitch-wing snitch-wing-left"></div><div className="snitch-wing snitch-wing-right"></div></div>
      <div className="candle-container">
        {[10, 30, 50, 70, 90].map(l => <div key={l} className="candle" style={{ left: `${l}%`, animationDelay: `${l/15}s` }}></div>)}
      </div>
      <div className="owl-messenger"><Bird className="w-12 h-12 text-amber-200/10" /></div>
      <div className="platform-sign">9¾</div>

      {/* EL TRÍO DE ORO */}
      <div className="golden-trio">
         <div className="character harry"><svg viewBox="0 0 100 100"><circle cx="50" cy="40" r="25" fill="#fbd5b5" /><path d="M25 40 Q25 15 50 15 T75 40 Z" fill="#2d2d2d" /><circle cx="40" cy="45" r="8" fill="none" stroke="#2d2d2d" strokeWidth="2" /><circle cx="60" cy="45" r="8" fill="none" stroke="#2d2d2d" strokeWidth="2" /><path d="M48 25 L52 30 L48 35" fill="none" stroke="#e63946" strokeWidth="1.5" /><rect x="30" y="60" width="40" height="15" fill="#740001" rx="2" /></svg></div>
         <div className="character hermione"><svg viewBox="0 0 100 100"><circle cx="50" cy="40" r="25" fill="#fbd5b5" /><path d="M20 40 Q20 10 50 10 T80 40 L85 70 Q50 60 15 70 Z" fill="#5d4037" /><rect x="30" y="60" width="40" height="15" fill="#740001" rx="2" /></svg></div>
         <div className="character ron"><svg viewBox="0 0 100 100"><circle cx="50" cy="40" r="25" fill="#fbd5b5" /><path d="M25 40 Q25 15 50 15 T75 40 Z" fill="#e67e22" /><rect x="30" y="60" width="40" height="15" fill="#740001" rx="2" /></svg></div>
      </div>

      {particles.map(p => (
        <div key={p.id} className="magic-particle" style={{ left: p.x, top: p.y, width: p.size, height: p.size }} />
      ))}

      <div className="fixed inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/dark-leather.png")' }}></div>

      {!currentUser ? (
        <div className="min-h-screen flex items-center justify-center p-6 relative z-10 pensieve-zoom">
          <button
            onClick={() => setDarkMode(prev => !prev)}
            title={darkMode ? 'Cambiar a Modo Claro (Lumos)' : 'Cambiar a Modo Oscuro (Nox)'}
            className={`fixed top-6 right-6 z-[200] flex items-center gap-2 px-4 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all shadow-lg active:scale-95 lumos-effect ${darkMode ? 'bg-slate-900/80 text-amber-400 border-amber-500/30 hover:bg-amber-500 hover:text-black' : 'bg-white/90 text-amber-900 border-amber-900/20 hover:bg-amber-900 hover:text-amber-50'}`}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span>{darkMode ? 'Modo Claro' : 'Modo Oscuro'}</span>
          </button>

          <div className={`w-full max-w-4xl flex flex-col md:flex-row backdrop-blur-xl rounded-[3rem] shadow-2xl border overflow-hidden magic-glow-border transition-colors duration-500 ${darkMode ? 'bg-slate-900/60 border-amber-500/30' : 'bg-white/90 border-amber-900/20'}`}>
            <div className={`w-full md:w-5/12 p-12 flex flex-col justify-between border-r text-left ${darkMode ? 'bg-red-950/80 border-amber-500/20 text-amber-50' : 'bg-[#740001] border-amber-500/30 text-amber-50'}`}>
              <div className="hover-float text-left">
                <div className="w-20 h-20 bg-amber-500 rounded-3xl flex items-center justify-center mb-10 shadow-[0_0_30px_rgba(245,158,11,0.4)] animate-pulse-glow">
                  <Flame className="w-10 h-10 text-black" />
                </div>
                <h1 className="text-5xl font-black italic uppercase tracking-tighter text-left font-cinzel leading-none">AUTO CLUB</h1>
                <p className="text-amber-300/90 mt-4 text-xs font-bold uppercase tracking-[0.3em] text-left font-cinzel">Academia de Cobranzas Mágicas</p>
              </div>
              <button onClick={() => setShowUserMgmtModal(true)} className="flex items-center gap-3 text-[10px] font-black text-amber-200/80 hover:text-amber-300 uppercase tracking-widest border border-amber-500/30 px-6 py-4 rounded-2xl transition-all hover:bg-amber-500/10 lumos-effect mt-10">
                <ShieldCheck className="w-4 h-4" /> Registro de Prefectos
              </button>
            </div>
            <div className="w-full md:w-7/12 p-12 lg:p-16 text-left">
              <h2 className={`text-2xl font-black uppercase mb-8 tracking-widest font-cinzel text-left ${darkMode ? 'text-amber-200' : 'text-amber-950'}`}>Identifícate, Prefecto</h2>
              <div className="grid gap-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar text-left">
                {executives.map(user => (
                  <button key={`login-${user}`} onClick={() => setCurrentUser(user)} className={`w-full flex items-center justify-between p-6 rounded-2xl border transition-all magic-item-hover text-left group ${darkMode ? 'bg-slate-800/40 border-amber-500/10 hover:border-amber-500 hover:bg-amber-500/10' : 'bg-amber-50/80 border-amber-900/15 hover:border-amber-600 hover:bg-amber-100'}`}>
                    <div className="flex items-center gap-5">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black italic text-xl ${darkMode ? 'bg-amber-500/20 text-amber-500' : 'bg-amber-500/25 text-amber-900'}`}>{(user || 'U').charAt(0)}</div>
                      <span className={`font-black uppercase text-sm tracking-wider text-left ${darkMode ? 'text-amber-50' : 'text-slate-900'}`}>{user}</span>
                    </div>
                    <Wand2 className={`w-5 h-5 group-hover:rotate-[20deg] transition-all ${darkMode ? 'text-amber-500/20 group-hover:text-amber-500' : 'text-amber-900/30 group-hover:text-amber-700'}`} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="pensieve-zoom flex flex-col min-h-screen relative z-10 text-left">
          
          {/* CABECERA DEL DASHBOARD */}
          <header className={`sticky top-0 z-[100] backdrop-blur-xl border-b px-8 py-4 shadow-2xl transition-colors duration-500 ${darkMode ? 'bg-slate-900/80 border-amber-500/20' : 'bg-white/90 border-amber-900/15'}`}>
            <div className="max-w-[1400px] mx-auto flex flex-wrap justify-between items-center gap-4 text-left">
              <div className="flex items-center gap-10 text-left">
                <div className="flex items-center gap-4 cursor-pointer group text-left" onClick={() => setView('overview')}>
                  <div className="bg-amber-500 p-2.5 rounded-xl group-hover:rotate-12 transition-transform shadow-[0_0_15px_rgba(245,158,11,0.3)]">
                    <Zap className="w-5 h-5 text-black" />
                  </div>
                  <h1 className={`text-xl font-black font-cinzel uppercase italic leading-none tracking-tighter ${darkMode ? 'text-amber-500' : 'text-amber-800'}`}>GRINGOTTS AC</h1>
                </div>
                <nav className={`flex items-center gap-2 p-1.5 rounded-2xl border text-left ${darkMode ? 'bg-black/40 border-amber-500/10' : 'bg-amber-100/70 border-amber-900/15'}`}>
                   <button onClick={() => setView('overview')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all lumos-effect ${view === 'overview' ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : (darkMode ? 'text-amber-500/30 hover:text-amber-100' : 'text-amber-900/60 hover:text-amber-950')}`}>Bóvedas</button>
                   <button onClick={() => setView('standard')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all lumos-effect ${view === 'standard' ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : (darkMode ? 'text-amber-500/30 hover:text-amber-100' : 'text-amber-900/60 hover:text-amber-950')}`}>Muggles</button>
                   <button onClick={() => setView('adjudicated')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all lumos-effect ${view === 'adjudicated' ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : (darkMode ? 'text-amber-500/30 hover:text-amber-100' : 'text-amber-900/60 hover:text-amber-950')}`}>Hechizados</button>
                </nav>
              </div>
              
              <div className="flex items-center gap-3 text-left">
                {/* BOTÓN MODO CLARO / OSCURO */}
                <button
                  onClick={() => setDarkMode(prev => !prev)}
                  title={darkMode ? 'Cambiar a Modo Claro (Lumos)' : 'Cambiar a Modo Oscuro (Nox)'}
                  className={`p-3 rounded-xl border transition-all active:scale-90 lumos-effect flex items-center gap-2 text-[10px] font-black uppercase tracking-widest ${darkMode ? 'bg-slate-800/80 text-amber-400 border-amber-500/20 hover:bg-amber-500 hover:text-black' : 'bg-amber-100 text-amber-900 border-amber-900/20 hover:bg-amber-900 hover:text-amber-50'}`}
                >
                  {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  <span className="hidden sm:inline">{darkMode ? 'Claro' : 'Oscuro'}</span>
                </button>

                {/* BOTÓN BÓVEDA DE IMÁGENES */}
                <button 
                  onClick={() => setShowMediaModal(true)} 
                  className="flex items-center gap-2 bg-gradient-to-tr from-amber-600 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 text-black px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg hover:shadow-yellow-500/20 active:scale-95 lumos-effect"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>Bóveda de Imágenes</span>
                </button>

                <div className={`relative text-left flex items-center border rounded-xl px-4 py-1.5 ${darkMode ? 'bg-black/30 border-amber-500/20' : 'bg-amber-50 border-amber-900/20'}`}>
                   <Search className={`w-3 h-3 ${darkMode ? 'text-amber-500/40' : 'text-amber-900/50'}`} />
                   <input className={`bg-transparent border-none outline-none text-xs font-black uppercase pl-3 w-32 ${darkMode ? 'text-amber-100 placeholder:text-amber-900' : 'text-slate-900 placeholder:text-amber-900/40'}`} placeholder="Buscar..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                </div>
                
                <button onClick={handleLogout} className={`p-3 border rounded-xl transition-all active:scale-90 ${darkMode ? 'bg-red-950/40 text-red-500 border-red-500/20 hover:bg-red-500 hover:text-white' : 'bg-red-50 text-red-600 border-red-200 hover:bg-red-600 hover:text-white'}`}><LogOut className="w-4 h-4" /></button>
              </div>
            </div>
          </header>

          {/* INDICADOR DE IMAGEN ACTIVA */}
          {activeAttachedImage && (
            <div className={`border-b px-8 py-3 text-xs flex justify-between items-center backdrop-blur-sm animate-fade-in ${darkMode ? 'bg-amber-500/10 border-amber-500/20 text-amber-300' : 'bg-amber-200/60 border-amber-900/15 text-amber-950'}`}>
              <span className="flex items-center gap-2 font-mono uppercase tracking-widest font-black">
                <Sparkles className={`w-4 h-4 animate-pulse ${darkMode ? 'text-amber-500' : 'text-amber-700'}`} />
                Retrato adjunto para envíos: "{activeAttachedImage.name}"
              </span>
              <button 
                onClick={() => setActiveImageId(null)} 
                className={`text-[10px] font-black uppercase px-3 py-1 rounded-lg border transition-colors ${darkMode ? 'bg-red-950/80 hover:bg-red-900 text-red-400 border-red-500/10' : 'bg-red-100 hover:bg-red-600 text-red-700 hover:text-white border-red-300'}`}
              >
                Remover Hechizo
              </button>
            </div>
          )}

          <main className="max-w-[1400px] mx-auto p-10 flex-1 w-full text-left">
            {view === 'overview' ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in text-left">
                 {/* Tarjeta Standard */}
                 <div className={`rounded-[3rem] p-10 border hover-float magic-glow-border group relative overflow-hidden text-left shadow-2xl transition-colors ${darkMode ? 'bg-slate-900/40 border-amber-500/10' : 'bg-white/90 border-amber-900/15'}`}>
                    <h3 className={`text-2xl font-black uppercase italic mb-6 tracking-widest font-cinzel text-left leading-none ${darkMode ? 'text-amber-100' : 'text-amber-950'}`}>Muggles Estándar</h3>
                    <p className={`text-[10px] font-bold uppercase tracking-[0.2em] mb-2 text-left ${darkMode ? 'text-amber-500/40' : 'text-amber-800/70'}`}>Saldos Netos en Pergamino</p>
                    <p className={`text-4xl font-black mb-10 font-mono tracking-tighter text-left leading-none ${darkMode ? 'text-amber-50' : 'text-slate-900'}`}>${stats.std.toLocaleString()}</p>
                    <div className="flex gap-2">
                       <button onClick={() => setView('standard')} className="flex-1 py-5 bg-amber-500 text-black rounded-2xl text-[10px] font-black uppercase tracking-widest lumos-effect font-cinzel">Gestionar</button>
                       <button onClick={() => { setDeleteTarget('standard'); setShowDeleteConfirm(true); }} className={`p-5 rounded-2xl border transition-all ${darkMode ? 'bg-red-950 text-red-500 border-red-500/20 hover:bg-red-500 hover:text-white' : 'bg-red-50 text-red-600 border-red-200 hover:bg-red-600 hover:text-white'}`}><Trash2 className="w-5 h-5" /></button>
                    </div>
                 </div>
                 {/* Tarjeta ADP */}
                 <div className={`rounded-[3rem] p-10 border hover-float magic-glow-border-blue group relative overflow-hidden text-left shadow-2xl transition-colors ${darkMode ? 'bg-indigo-950/40 border-blue-500/20' : 'bg-blue-50/90 border-blue-300'}`}>
                    <h3 className={`text-2xl font-black uppercase italic mb-6 tracking-widest font-cinzel text-left leading-none ${darkMode ? 'text-blue-100' : 'text-blue-950'}`}>Bóvedas ADP</h3>
                    <p className={`text-[10px] font-bold uppercase tracking-[0.2em] mb-2 text-left ${darkMode ? 'text-blue-500/40' : 'text-blue-700/80'}`}>Saldos Netos</p>
                    <p className={`text-4xl font-black mb-10 font-mono tracking-tighter text-left leading-none ${darkMode ? 'text-blue-400' : 'text-blue-700'}`}>${stats.adp.toLocaleString()}</p>
                    <div className="flex gap-2">
                       <button onClick={() => { setView('adjudicated'); setAdjSubView('ADP'); }} className="flex-1 py-5 bg-blue-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest lumos-effect font-cinzel">Abrir</button>
                       <button onClick={() => { setDeleteTarget('ADP'); setShowDeleteConfirm(true); }} className={`p-5 rounded-2xl border transition-all ${darkMode ? 'bg-red-950 text-red-500 border-red-500/20 hover:bg-red-500 hover:text-white' : 'bg-red-50 text-red-600 border-red-200 hover:bg-red-600 hover:text-white'}`}><Trash2 className="w-5 h-5" /></button>
                    </div>
                 </div>
                 {/* Tarjeta ACV */}
                 <div className={`rounded-[3rem] p-10 border hover-float magic-glow-border-green group relative overflow-hidden text-left shadow-2xl transition-colors ${darkMode ? 'bg-emerald-950/40 border-emerald-500/20' : 'bg-emerald-50/90 border-emerald-300'}`}>
                    <h3 className={`text-2xl font-black uppercase italic mb-6 tracking-widest font-cinzel text-left leading-none ${darkMode ? 'text-emerald-100' : 'text-emerald-950'}`}>Bóvedas ACV</h3>
                    <p className={`text-[10px] font-bold uppercase tracking-[0.2em] mb-2 text-left ${darkMode ? 'text-emerald-500/40' : 'text-emerald-700/80'}`}>Mora Dinámica Institucional</p>
                    <p className={`text-4xl font-black mb-10 font-mono tracking-tighter text-left leading-none ${darkMode ? 'text-emerald-400' : 'text-emerald-700'}`}>${stats.acv.toLocaleString()}</p>
                    <div className="flex gap-2">
                       <button onClick={() => { setView('adjudicated'); setAdjSubView('ACV'); }} className="flex-1 py-5 bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest lumos-effect font-cinzel">Lanzar</button>
                       <button onClick={() => { setDeleteTarget('ACV'); setShowDeleteConfirm(true); }} className={`p-5 rounded-2xl border transition-all ${darkMode ? 'bg-red-950 text-red-500 border-red-500/20 hover:bg-red-500 hover:text-white' : 'bg-red-50 text-red-600 border-red-200 hover:bg-red-600 hover:text-white'}`}><Trash2 className="w-5 h-5" /></button>
                    </div>
                 </div>
              </div>
            ) : (
              /* TABLA DE DETALLES */
              <div className={`backdrop-blur-md border rounded-[3rem] overflow-hidden shadow-2xl magic-glow-border animate-fade-in flex flex-col text-left transition-colors ${darkMode ? 'bg-slate-900/60 border-amber-500/10' : 'bg-white/90 border-amber-900/15'}`}>
                <div className={`p-8 border-b flex flex-wrap gap-4 justify-between items-center text-left ${darkMode ? 'border-amber-500/10 bg-black/20' : 'border-amber-900/10 bg-amber-100/50'}`}>
                  <h2 className={`text-2xl font-black uppercase italic font-cinzel tracking-widest leading-none text-left ${darkMode ? 'text-amber-100' : 'text-amber-950'}`}>Sección {view === 'standard' ? 'Muggles' : adjSubView}</h2>
                  <div className="flex flex-wrap gap-3">
                    <button onClick={() => handleOpenDeleteConfirm(view === 'standard' ? 'standard' : adjSubView)} className={`border px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${darkMode ? 'bg-red-950 text-red-500 border-red-500/20 hover:bg-red-500 hover:text-white' : 'bg-red-50 text-red-600 border-red-200 hover:bg-red-600 hover:text-white'}`}><Trash2 className="w-4 h-4" /> Purgar Base</button>
                    <button onClick={() => setShowImportModal(true)} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest lumos-effect border transition-all ${darkMode ? 'bg-slate-800 text-amber-500 border-amber-500/20' : 'bg-amber-100 text-amber-900 border-amber-900/20 hover:bg-amber-200'}`}>Invocar Excel</button>
                    <button onClick={() => handleOpenManualModal(view === 'standard' ? 'standard' : 'adjudicated', (view === 'standard' ? 'NONE' : adjSubView))} className="bg-amber-500 text-black px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest lumos-effect shadow-lg shadow-amber-900/30 transition-all">Nuevo</button>
                  </div>
                </div>
                
                {view === 'adjudicated' && (
                   <div className={`p-2 border-b flex justify-center text-left ${darkMode ? 'bg-black/40 border-amber-500/10' : 'bg-amber-50/80 border-amber-900/10'}`}>
                      <div className={`flex p-1 rounded-xl gap-2 border shadow-inner ${darkMode ? 'bg-slate-800 border-amber-500/10' : 'bg-amber-200/60 border-amber-900/15'}`}>
                         <button onClick={() => setAdjSubView('ADP')} className={`px-12 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${adjSubView === 'ADP' ? 'bg-blue-600 text-white shadow-lg' : (darkMode ? 'text-slate-500 hover:text-blue-400' : 'text-amber-900/60 hover:text-blue-700')}`}>ADP</button>
                         <button onClick={() => setAdjSubView('ACV')} className={`px-12 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${adjSubView === 'ACV' ? 'bg-emerald-600 text-white shadow-lg' : (darkMode ? 'text-slate-500' : 'text-amber-900/60 hover:text-emerald-700')}`}>ACV</button>
                      </div>
                   </div>
                )}

                <div className="overflow-x-auto text-left">
                   <table className="w-full text-sm text-left">
                      <thead className={`border-b text-[10px] font-black uppercase tracking-widest ${darkMode ? 'bg-black/40 border-amber-500/10 text-amber-500/40' : 'bg-amber-100/70 border-amber-900/10 text-amber-900/70'}`}>
                        {adjSubView === 'ACV' && view === 'adjudicated' ? (
                          <tr>
                            <th className="px-10 py-6 text-left">Cliente</th>
                            <th className="px-10 py-6 text-right uppercase">Base</th>
                            <th className="px-10 py-6 text-right uppercase text-orange-500">Mora</th>
                            <th className="px-10 py-6 text-right uppercase text-slate-500">Gasto</th>
                            <th className="px-10 py-6 text-right uppercase text-emerald-600 font-black">Total</th>
                            <th className="px-10 py-6 text-center">Magia</th>
                          </tr>
                        ) : (
                          <tr>
                            <th className="px-10 py-6 text-left">Identidad</th>
                            <th className="px-10 py-6 text-right uppercase">Cuota</th>
                            <th className="px-10 py-6 text-right uppercase">Saldo Neto</th>
                            <th className="px-10 py-6 text-center">Magia</th>
                          </tr>
                        )}
                      </thead>
                      <tbody className={`divide-y text-left font-serif italic ${darkMode ? 'divide-amber-500/5' : 'divide-amber-900/10'}`}>
                        {filteredList.map(c => {
                          const f = calculateFinancials(c);
                          const totalVal = (view === 'standard' ? (parseFloat(c.installmentValue) * parseFloat(c.overdueCount)) : f.grandTotal);
                          return (
                            <tr key={c.id} className={`transition-all group cursor-default text-left ${darkMode ? 'hover:bg-amber-500/[0.04]' : 'hover:bg-amber-100/50'}`}>
                              <td className="px-10 py-7 text-left leading-tight">
                                <p className={`font-black uppercase tracking-wider text-left leading-none mb-1 font-cinzel ${darkMode ? 'text-amber-100' : 'text-slate-900'}`}>{c.name}</p>
                                <p className={`text-[10px] font-mono tracking-widest not-italic text-left uppercase ${darkMode ? 'text-amber-500/30' : 'text-amber-800/60'}`}>{c.overdueCount} LUNAS VENCIDAS</p>
                              </td>
                              <td className={`px-10 py-7 text-right font-mono font-bold ${darkMode ? 'text-amber-500/40' : 'text-slate-600'}`}>${(parseFloat(c.installmentValue) || 0).toFixed(2)}</td>
                              
                              {adjSubView === 'ACV' && view === 'adjudicated' ? (
                                <>
                                  <td className="px-10 py-7 text-right font-mono font-bold text-orange-500">${f.totalMora.toFixed(2)}</td>
                                  <td className={`px-10 py-7 text-right font-mono font-bold ${darkMode ? 'text-slate-500 opacity-30' : 'text-slate-500'}`}>${f.totalGasto.toFixed(2)}</td>
                                  <td className={`px-10 py-7 text-right font-black text-xl font-mono ${darkMode ? 'text-emerald-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.3)]' : 'text-emerald-700'}`}>${f.grandTotal.toFixed(2)}</td>
                                </>
                              ) : (
                                <td className={`px-10 py-7 text-right font-black text-xl font-mono ${darkMode ? 'text-amber-500' : 'text-amber-700'}`}>
                                  ${totalVal.toFixed(2)}
                                </td>
                              )}

                              <td className="px-10 py-7 text-center">
                                 <div className="flex justify-center gap-2">
                                    <button onClick={() => handleOpenDispatch(c)} className={`p-4 rounded-2xl border hover:bg-amber-500 hover:text-black transition-all group-hover:scale-110 lumos-effect shadow-md ${darkMode ? 'bg-slate-800 text-amber-500 border-amber-500/20 shadow-black/40' : 'bg-amber-100 text-amber-800 border-amber-400/50'}`}><MessageCircle className="w-5 h-5" /></button>
                                    <button onClick={async () => {
                                       const execId = currentUser.replace(/\s+/g, '').toLowerCase();
                                       await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', `clients_${execId}`, c.id));
                                       showToast("Muggle desvanecido.");
                                    }} className={`p-4 rounded-2xl text-red-500 hover:bg-red-500 hover:text-white transition-all active:scale-90 border ${darkMode ? 'border-red-500/10' : 'bg-red-50 border-red-200'}`}><Trash2 className="w-5 h-5" /></button>
                                 </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                   </table>
                </div>
              </div>
            )}
          </main>
        </div>
      )}

      {/* --- MODAL BÓVEDA DE IMÁGENES (ONLINE) --- */}
      {showMediaModal && (
        <div className="fixed inset-0 bg-slate-950/95 z-[700] flex items-center justify-center p-6 backdrop-blur-2xl animate-fade-in text-left">
          <div className="bg-slate-900 rounded-[3rem] w-full max-w-4xl overflow-hidden border-2 border-amber-500/30 flex flex-col max-h-[90vh] shadow-[0_0_100px_rgba(0,0,0,0.8)] pensieve-zoom">
            <div className="px-10 py-8 border-b border-amber-500/10 flex justify-between items-center bg-black/40">
              <div className="flex items-center gap-3">
                 <ImageIcon className="w-5 h-5 text-amber-500" />
                 <span className="text-xs font-black uppercase text-amber-100 tracking-widest font-cinzel">Bóveda de Retratos Gráficos (Online)</span>
              </div>
              <button onClick={() => setShowMediaModal(false)} className="text-amber-500/40 hover:text-amber-50 transition-all hover:rotate-90 p-2"><X className="w-8 h-8" /></button>
            </div>
            
            <div className="p-10 space-y-8 overflow-y-auto custom-scrollbar flex-1 grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Formulario de Carga */}
              <div className="md:col-span-1 bg-black/40 p-6 rounded-3xl border border-amber-500/10 space-y-6 self-start">
                <h4 className="text-sm font-black uppercase text-amber-400 font-cinzel tracking-widest">Añadir Nuevo Retrato</h4>
                
                <form onSubmit={handleAddImage} className="space-y-4">
                  <div>
                    <label className="block text-[9px] font-black uppercase text-amber-500/40 mb-2">Nombre del Reporte</label>
                    <input 
                      required type="text" placeholder="Ej: Afiche Cobranzas V1" 
                      className="w-full p-4 bg-slate-950 border border-amber-500/20 rounded-xl text-xs font-black uppercase outline-none focus:border-amber-500 text-amber-100 placeholder:text-amber-900"
                      value={imageName} onChange={e => setImageName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-black uppercase text-amber-500/40 mb-2">Pegar URL de Imagen</label>
                    <input 
                      type="text" placeholder="https://..." 
                      className="w-full p-4 bg-slate-950 border border-amber-500/20 rounded-xl text-xs font-medium outline-none focus:border-amber-500 text-amber-100 placeholder:text-amber-900 font-mono"
                      value={imageUrlInput} onChange={e => setImageUrlInput(e.target.value)}
                    />
                  </div>
                  <div className="relative text-center pt-2">
                    <span className="text-[9px] font-black text-amber-500/40 uppercase block mb-3">— O SUBE DESDE LA COMPU —</span>
                    <input type="file" accept="image/*" className="hidden" id="file-img-vault" onChange={handleLocalImageUpload} />
                    <label htmlFor="file-img-vault" className="cursor-pointer block w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-amber-500 rounded-xl text-[10px] font-black uppercase tracking-wider border border-amber-500/20 text-center transition-all">
                      <UploadCloud className="w-4 h-4 inline-block mr-2" />
                      Cargar Archivo Local
                    </label>
                  </div>
                  
                  <button 
                    type="submit" disabled={uploadingImage}
                    className="w-full py-4 bg-amber-500 text-black rounded-xl text-[10px] font-black uppercase tracking-widest transition-all hover:bg-amber-400 active:scale-95 disabled:opacity-40"
                  >
                    {uploadingImage ? 'Lanzando hechizo...' : 'Sincronizar en la Nube'}
                  </button>
                </form>
              </div>

              {/* Grid de Imágenes Sincronizadas */}
              <div className="md:col-span-2 space-y-4">
                <h4 className="text-sm font-black uppercase text-amber-400 font-cinzel tracking-widest">Pergaminos Gráficos Disponibles</h4>
                
                <div className="grid grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {executivesImages.map(img => (
                    <div 
                      key={img.id} 
                      className={`bg-slate-950/80 rounded-2xl border p-4 flex flex-col justify-between group transition-all duration-300 relative ${activeImageId === img.id ? 'border-amber-500 ring-2 ring-amber-500/30' : 'border-amber-500/10'}`}
                    >
                      <div className="relative w-full h-28 bg-black/40 rounded-xl overflow-hidden mb-3">
                        <img src={img.url} alt={img.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        {activeImageId === img.id && (
                          <div className="absolute top-2 right-2 bg-amber-500 text-black p-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider shadow-lg">
                            Adjunto Activo
                          </div>
                        )}
                      </div>
                      <p className="text-xs font-black uppercase tracking-wider text-amber-100 truncate mb-4">{img.name}</p>
                      
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setActiveImageId(img.id)}
                          className={`flex-1 py-2 rounded-lg text-[9px] font-black uppercase transition-all ${activeImageId === img.id ? 'bg-amber-500 text-black' : 'bg-slate-800 text-amber-500 border border-amber-500/10 hover:bg-amber-500 hover:text-black'}`}
                        >
                          Adjuntar
                        </button>
                        <button 
                          onClick={() => handleDeleteImage(img.id)}
                          className="p-2 bg-red-950/40 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all border border-red-500/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {executivesImages.length === 0 && (
                    <div className="col-span-2 text-center py-20 text-amber-500/20 italic font-serif">"No hay reportes gráficos en la bóveda..."</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL DESPACHADOR DE BÚHOS (PREVIEW DE ENVÍO CON NUEVA LÓGICA DE COPIADO DIRECTO) --- */}
      {showDispatchModal && selectedClientForDispatch && (
        <div className="fixed inset-0 bg-slate-950/95 z-[700] flex items-center justify-center p-6 backdrop-blur-2xl animate-fade-in text-left">
          <div className="bg-slate-900 rounded-[3rem] w-full max-w-2xl overflow-hidden border-2 border-amber-500/30 flex flex-col max-h-[90vh] shadow-2xl pensieve-zoom">
            <div className="px-10 py-8 border-b border-amber-500/10 flex justify-between items-center bg-black/40">
              <div className="flex items-center gap-3">
                 <Bird className="w-5 h-5 text-amber-500 animate-slow-bounce" />
                 <span className="text-xs font-black uppercase text-amber-100 tracking-widest font-cinzel">Despacho de Búhos (WhatsApp Delivery)</span>
              </div>
              <button onClick={() => setShowDispatchModal(false)} className="text-amber-500/40 hover:text-amber-50 transition-all hover:rotate-90 p-2"><X className="w-8 h-8" /></button>
            </div>
            
            <div className="p-10 space-y-6 overflow-y-auto custom-scrollbar flex-1">
              <p className="text-slate-400 text-xs font-semibold">Previsualiza y sella el despacho oficial para el mago deudor antes de lanzarlo por WhatsApp.</p>
              
              {/* SELECTOR DE MODO DE ENVÍO */}
              <div className="space-y-2">
                <label className="block text-[9px] font-black uppercase text-amber-500/40 tracking-wider">Modo de Despacho</label>
                <div className="flex bg-slate-800 p-1.5 rounded-2xl border border-amber-500/10 max-w-md">
                  <button
                    type="button"
                    onClick={() => setDispatchMode('onlyText')}
                    className={`flex-1 py-3 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all ${dispatchMode === 'onlyText' ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'text-slate-400 hover:text-amber-300'}`}
                  >
                    Solo Reporte
                  </button>
                  <button
                    type="button"
                    disabled={!activeAttachedImage}
                    onClick={() => setDispatchMode('textAndImage')}
                    className={`flex-1 py-3 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all ${!activeAttachedImage ? 'opacity-30 cursor-not-allowed' : ''} ${dispatchMode === 'textAndImage' ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'text-slate-400 hover:text-amber-300'}`}
                  >
                    Reporte + Imagen
                  </button>
                  <button
                    type="button"
                    disabled={!activeAttachedImage}
                    onClick={() => setDispatchMode('onlyImage')}
                    className={`flex-1 py-3 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all ${!activeAttachedImage ? 'opacity-30 cursor-not-allowed' : ''} ${dispatchMode === 'onlyImage' ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'text-slate-400 hover:text-amber-300'}`}
                  >
                    Solo Imagen
                  </button>
                </div>
                {!activeAttachedImage && (
                  <p className="text-[10px] text-red-400/80 italic">⚠ Para activar modos gráficos, selecciona primero un retrato desde la Bóveda de Imágenes.</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Parchment Text Preview */}
                <div className="bg-amber-50/5 p-6 rounded-2xl border border-amber-500/10 font-mono text-[10px] text-amber-100/90 whitespace-pre-wrap leading-relaxed shadow-inner">
                  {dispatchMode === 'onlyImage' ? (
                    <div className="text-center py-12 text-amber-500/40 italic">
                      "Se enviará únicamente la imagen seleccionada sin texto de reporte de cobro."
                    </div>
                  ) : (
                    generateMessageText(selectedClientForDispatch, dispatchMode)
                  )}
                </div>

                {/* Adjunto Visual Preview */}
                <div className="flex flex-col justify-between bg-black/30 p-6 rounded-2xl border border-amber-500/10">
                  <div>
                    <h5 className="text-[10px] font-black uppercase text-amber-500/40 mb-3 tracking-widest">Archivo Adjunto de la Bóveda</h5>
                    {activeAttachedImage ? (
                      <div className="space-y-3">
                        <div className="w-full h-32 rounded-xl overflow-hidden border border-amber-500/20 relative">
                          <img src={activeAttachedImage.url} alt="Attached" className="w-full h-full object-cover" />
                        </div>
                        <p className="text-[10px] font-bold text-amber-100 uppercase">{activeAttachedImage.name}</p>
                      </div>
                    ) : (
                      <div className="border-2 border-dashed border-amber-500/20 rounded-xl p-8 text-center text-amber-500/20 italic text-[11px]">
                        "Ningún afiche adjunto. Solo se enviará el pergamino de texto..."
                      </div>
                    )}
                  </div>

                  <div className="mt-6 bg-slate-950 p-4 rounded-xl border border-amber-500/5 text-[9px] text-amber-300/60 leading-relaxed italic">
                    💡 <strong>Sugerencia del Profeta:</strong> Al hacer clic en "Lanzar Despacho", el texto se copiará y pre-llenará en el chat. Si usas imagen Base64, el archivo físico de la imagen se guardará en tu portapapeles; al abrir WhatsApp, solo presiona <strong>Ctrl + V</strong> para mandarla junto al texto.
                  </div>
                </div>
              </div>
            </div>

            <div className="px-10 py-6 border-t border-amber-500/10 bg-black/40 flex gap-4">
              {/* Botón dedicado a copiar la imagen física (si es base64) para resolver el "no se envía la imagen" */}
              {activeAttachedImage && activeAttachedImage.url.startsWith('data:image') && (
                <button 
                  onClick={() => copyImageBlobToClipboard(activeAttachedImage.url)}
                  className="py-4 px-6 bg-blue-950/80 text-blue-400 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-blue-500/20 hover:bg-blue-900 transition-all flex items-center gap-2"
                >
                  <ImageIcon className="w-4 h-4" />
                  Copiar Imagen Física
                </button>
              )}
              
              <button 
                onClick={() => {
                  const text = generateMessageText(selectedClientForDispatch, dispatchMode);
                  const imgUrl = activeAttachedImage ? activeAttachedImage.url : '';
                  copyToClipboard(text, imgUrl, dispatchMode);
                }}
                className="flex-1 py-4 bg-slate-800 text-amber-500 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-amber-500/20 hover:bg-slate-700 transition-all"
              >
                {dispatchMode === 'onlyImage' ? 'Copiar Enlace' : 'Copiar Reporte Texto'}
              </button>
              
              <button 
                onClick={executeDispatch}
                className="flex-1 py-4 bg-amber-500 text-black rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-400 shadow-xl transition-all font-cinzel text-center"
              >
                Lanzar Despacho
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL CONFIRMACIÓN PURGA --- */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-red-950/95 z-[700] flex items-center justify-center p-6 backdrop-blur-2xl animate-fade-in text-center">
          <div className="bg-slate-900 rounded-[3.5rem] max-w-sm p-12 text-left shadow-2xl mx-auto border-2 border-red-500 relative overflow-hidden">
            <div className="w-20 h-20 bg-red-500 text-black rounded-3xl flex items-center justify-center mb-8 shadow-xl mx-auto"><AlertCircle className="w-10 h-10" /></div>
            <h3 className="text-2xl font-black uppercase mb-3 tracking-tighter text-amber-100 text-center font-cinzel">¿Confirmar Purga?</h3>
            <p className="text-amber-100/40 text-xs mb-10 leading-relaxed text-center font-serif italic">
              Este hechizo de desvanecimiento eliminará permanentemente los registros de <strong>{deleteTarget === 'all' ? 'TODA LA BÓVEDA' : (deleteTarget === 'standard' ? 'MUGGLES ESTÁNDAR' : deleteTarget)}</strong>. Esta acción no se puede deshacer.
            </p>
            <div className="space-y-3">
               <button onClick={handleClearDatabase} className="w-full bg-red-600 text-white py-5 rounded-2xl font-black uppercase text-[10px] shadow-xl active:scale-95 text-center tracking-[0.2em] hover:bg-red-500 transition-all font-cinzel">LANZAR PURGA</button>
               <button onClick={() => { setShowDeleteConfirm(false); setDeleteTarget(null); }} className="w-full bg-slate-800 text-amber-500/40 py-4 rounded-2xl font-black uppercase text-[10px] hover:bg-slate-700 text-center tracking-widest">DESHACER</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL INCRIPCION MANUAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/90 z-[500] flex items-center justify-center p-6 backdrop-blur-md animate-fade-in text-left">
          <div className="bg-slate-900 rounded-[3.5rem] w-full max-w-md overflow-hidden shadow-2xl border border-amber-500/30 pensieve-zoom text-left">
            <div className={`h-3 w-full ${newClient.subType === 'ACV' ? 'bg-emerald-500' : 'bg-blue-600'}`}></div>
            <form onSubmit={handleAddClient} className="p-10 space-y-6 text-left">
              <h3 className="text-xl font-black uppercase text-amber-100 font-cinzel tracking-widest text-left leading-none font-cinzel">Inscripción Manual</h3>
              <div className="space-y-5 text-left text-left">
                <div>
                  <label className="block text-[10px] font-black uppercase text-amber-500/40 mb-2 tracking-widest text-left">Identidad Muggle</label>
                  <input required className="w-full p-4 bg-black/40 border border-amber-500/20 rounded-2xl text-amber-100 font-black uppercase text-sm outline-none focus:border-amber-500 text-left" value={newClient.name} onChange={e => setNewClient({...newClient, name: e.target.value})} placeholder="Nombre" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-amber-500/40 mb-2 tracking-widest text-left text-left">Búho (Celular)</label>
                  <input required className="w-full p-4 bg-black/40 border border-amber-500/20 rounded-2xl text-amber-100 font-black text-sm outline-none focus:border-amber-500 font-mono text-left" value={newClient.phone} onChange={e => setNewClient({...newClient, phone: e.target.value})} placeholder="593..." />
                </div>
                <div className="grid grid-cols-2 gap-4 text-left">
                  <div className="text-left text-left">
                    <label className="block text-[10px] font-black uppercase text-amber-500/40 mb-2 tracking-widest text-left text-left">Cuota Galeón</label>
                    <input required type="number" step="0.01" className="w-full p-4 bg-black/40 border border-amber-500/20 rounded-2xl text-amber-100 font-black outline-none focus:border-amber-500 font-mono text-left" value={newClient.installmentValue} onChange={e => setNewClient({...newClient, installmentValue: e.target.value})} />
                  </div>
                  <div className="text-left text-left">
                    <label className="block text-[10px] font-black uppercase text-amber-500/40 mb-2 tracking-widest text-left text-left">Lunas</label>
                    <input required type="number" className="w-full p-4 bg-black/40 border border-amber-500/20 rounded-2xl text-amber-100 font-black outline-none focus:border-amber-500 font-mono text-left" value={newClient.overdueCount} onChange={e => setNewClient({...newClient, overdueCount: e.target.value})} />
                  </div>
                </div>
                {newClient.subType === 'ACV' && (
                  <div>
                    <label className="block text-[10px] font-black uppercase text-emerald-500 mb-2 tracking-widest">Valor del Plan ($)</label>
                    <input required type="number" step="0.01" className="w-full p-4 bg-black/40 border border-emerald-500/20 rounded-2xl text-amber-100 font-black outline-none focus:border-emerald-500 font-mono text-left" value={newClient.planAmount} onChange={e => setNewClient({...newClient, planAmount: e.target.value})} placeholder="Monto total del plan" />
                  </div>
                )}
              </div>
              <button type="submit" className="w-full py-5 bg-amber-500 text-black rounded-2xl text-[10px] font-black uppercase tracking-widest lumos-effect shadow-xl active:scale-95 border-b-4 border-amber-700 font-cinzel text-center">Sellar Registro</button>
              <button type="button" onClick={() => setShowAddModal(false)} className="w-full text-xs font-black text-slate-500 uppercase tracking-widest pt-2 hover:text-amber-100 text-center transition-colors">Cerrar</button>
            </form>
          </div>
        </div>
      )}

      {showImportModal && (
        <div className="fixed inset-0 bg-slate-950/95 z-[500] flex items-center justify-center p-6 backdrop-blur-3xl animate-fade-in text-center">
          <div className="bg-slate-900 rounded-[4rem] shadow-2xl w-full max-w-sm p-12 border-2 border-amber-500/30 text-center relative pensieve-zoom text-center">
             <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-amber-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-amber-900/40 animate-pulse-glow"><Sparkles className="w-12 h-12 text-black text-left" /></div>
             <h3 className="text-3xl font-black italic uppercase mb-2 tracking-tighter text-amber-100 mt-10 font-cinzel text-center leading-tight">Invocar Registros</h3>
             <p className="text-amber-500/40 text-[9px] font-black uppercase mb-12 tracking-[0.4em] text-center">Pergamino Sagrado de Datos</p>
             <input type="file" accept=".xlsx, .xls" onChange={(e) => handleFileUpload(e, view === 'standard' ? 'standard' : 'adjudicated', view === 'standard' ? 'NONE' : adjSubView)} className="hidden" id="file-std-modal" />
             <label htmlFor="file-std-modal" className="cursor-pointer block w-full py-6 bg-amber-500 text-black rounded-[2rem] text-[10px] font-black uppercase tracking-[0.3em] shadow-2xl hover:bg-amber-400 active:scale-95 transition-all mb-6 lumos-effect font-cinzel text-center">Elegir Pergamino</label>
             <button onClick={() => setShowImportModal(false)} className="text-[10px] font-black uppercase text-amber-500/20 hover:text-amber-50 transition-all tracking-widest font-cinzel text-center text-center">Regresar</button>
          </div>
        </div>
      )}

      {/* --- REGISTRO DE PREFECTOS --- */}
      {showUserMgmtModal && (
        <div className="fixed inset-0 bg-slate-950/95 z-[700] flex items-center justify-center p-6 backdrop-blur-2xl animate-fade-in text-left">
          <div className="bg-slate-900 rounded-[3rem] w-full max-w-md overflow-hidden border-2 border-amber-500/30 flex flex-col max-h-[90vh] shadow-[0_0_100px_rgba(0,0,0,0.8)] pensieve-zoom">
            <div className="px-10 py-8 border-b border-amber-500/10 flex justify-between items-center bg-black/40">
              <div className="flex items-center gap-3">
                 <ShieldCheck className="w-5 h-5 text-amber-500" />
                 <span className="text-xs font-black uppercase text-amber-100 tracking-widest font-cinzel">Registro de Prefectos</span>
              </div>
              <button onClick={() => setShowUserMgmtModal(false)} className="text-amber-500/40 hover:text-amber-50 transition-all hover:rotate-90 p-2"><X className="w-8 h-8" /></button>
            </div>
            <div className="p-10 space-y-8 overflow-y-auto custom-scrollbar text-left text-left">
              <form onSubmit={handleAddExecutive} className="flex gap-3 text-left">
                <input required type="text" placeholder="Nuevo Mago..." className="flex-1 p-5 bg-black/40 border border-amber-500/20 rounded-2xl text-sm font-black uppercase outline-none focus:border-amber-500 text-amber-100 transition-all shadow-inner text-left" value={newExecName} onChange={e => setNewExecName(e.target.value)} />
                <button type="submit" className="bg-amber-500 text-black px-6 rounded-2xl hover:bg-amber-400 shadow-lg active:scale-95 lumos-effect font-black text-xl text-left">+</button>
              </form>
              <div className="space-y-3 text-left">
                {(executives || []).map(name => (
                  <div key={`exec-${name}`} className="flex items-center justify-between p-5 bg-black/20 rounded-2xl border border-amber-500/5 group hover:border-amber-500/30 transition-all magic-item-hover text-left">
                    <span className="font-black text-amber-100/80 text-sm uppercase tracking-wider font-cinzel">{name}</span>
                    <button onClick={() => handleDeleteExecutive(name)} className="p-2 text-red-950 hover:text-red-500 transition-all text-left"><UserMinus className="w-5 h-5 text-left" /></button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ESTILOS MAGICOS */}
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700;900&family=Montserrat:wght@100;400;700;900&display=swap');
        body { font-family: 'Montserrat', sans-serif; background: #020617; overflow-x: hidden; }
        .font-cinzel { font-family: 'Cinzel', serif; }
        * { cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path fill="%235D4037" d="M4 28L28 4l2 2L6 30z"/><circle cx="28" cy="4" r="2" fill="%23FFD54F"/><circle cx="28" cy="4" r="5" fill="%23FFD54F" fill-opacity="0.4"/></svg>') 28 4, auto !important; }

        .fog-layer { position: fixed; inset: 0; pointer-events: none; z-index: 2; background: url('https://www.transparenttextures.com/patterns/foggy-birds.png'); opacity: 0.15; filter: invert(1); }
        .fog-1 { animation: drift-fog 60s infinite linear; background-size: 800px; } .fog-2 { animation: drift-fog 45s infinite linear reverse; background-size: 1000px; }
        @keyframes drift-fog { from { background-position: 0 0; } to { background-position: 1000px 500px; } }
        .lightning-flash { position: fixed; inset: 0; pointer-events: none; z-index: 1; background: white; opacity: 0; animation: storm 15s infinite; }
        @keyframes storm { 0%, 94%, 96%, 100% { opacity: 0; } 95% { opacity: 0.2; } }

        .dementor { position: fixed; width: 400px; height: 600px; background: radial-gradient(ellipse at center, rgba(30, 41, 59, 0.5), transparent 70%); filter: blur(60px); z-index: 3; pointer-events: none; opacity: 0; }
        .ds-1 { animation: dementor-float 45s infinite linear; top: 5%; } .ds-2 { animation: dementor-float 60s infinite linear reverse; top: 40%; animation-delay: 10s; }
        @keyframes dementor-float { 0% { left: -500px; opacity: 0; } 10% { opacity: 0.6; } 90% { opacity: 0.6; } 100% { left: 120vw; opacity: 0; } }

        .letters-container { position: fixed; inset: 0; pointer-events: none; z-index: 5; }
        .flying-letter { position: absolute; color: white; opacity: 0.2; animation: fly-across 15s infinite linear; }
        .l1 { top: 20%; left: -50px; animation-delay: 0s; } .l2 { top: 50%; left: -50px; animation-delay: 5s; } .l3 { top: 80%; left: -50px; animation-delay: 10s; }
        @keyframes fly-across { from { transform: translate(-50px, 0) rotate(0); } to { transform: translate(110vw, 100px) rotate(720deg); } }

        .snitch { position: fixed; width: 14px; height: 14px; background: radial-gradient(circle, #fef08a, #ca8a04); border-radius: 50%; z-index: 45; box-shadow: 0 0 15px #facc15; animation: snitch-flight 20s infinite linear; pointer-events: none; }
        .snitch-wing { position: absolute; width: 25px; height: 8px; background: rgba(255,255,255,0.4); border-radius: 50%; top: 50%; animation: flutter 0.1s infinite alternate; }
        .snitch-wing-left { left: -22px; } .snitch-wing-right { right: -22px; }
        @keyframes snitch-flight { 0% { left: -5%; top: 20%; } 25% { left: 40%; top: 80%; } 50% { left: 95%; top: 10%; } 100% { left: -5%; top: 20%; } }
        @keyframes flutter { from { transform: rotate(25deg); } to { transform: rotate(-25deg); } }

        .golden-trio { position: fixed; bottom: 20px; right: 20px; display: flex; z-index: 60; }
        .character { width: 60px; height: 60px; animation: float-harry 4s ease-in-out infinite; filter: drop-shadow(0 0 10px rgba(0,0,0,0.5)); }
        .hermione { animation-delay: 0.5s; margin-left: -20px; } .ron { animation-delay: 1s; margin-left: -20px; }
        @keyframes float-harry { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-15px); } }

        .candle-container { position: fixed; inset: 0; pointer-events: none; z-index: 5; }
        .candle { position: absolute; width: 8px; height: 30px; background: rgba(255,255,255,0.6); border-radius: 4px; box-shadow: 0 0 15px #f59e0b; animation: float-candle 12s ease-in-out infinite; }
        .candle::before { content: ''; position: absolute; top: -10px; left: 2px; width: 4px; height: 10px; background: #f59e0b; border-radius: 50%; animation: flicker 0.2s infinite alternate; }
        @keyframes float-candle { 0%, 100% { transform: translateY(110vh); } 50% { transform: translateY(-10vh); } }
        @keyframes flicker { from { transform: scale(1); } to { transform: scale(1.3); } }

        .magic-particle { position: fixed; background: #fbbf24; border-radius: 50%; z-index: 9999; animation: particle-fade 1s forwards; }
        @keyframes particle-fade { from { opacity: 0.9; } to { opacity: 0; transform: scale(0.1); } }
        .pensieve-zoom { animation: pensieve-zoom 0.7s cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes pensieve-zoom { from { transform: scale(1.15); filter: blur(25px); opacity: 0; } to { transform: scale(1); filter: blur(0); opacity: 1; } }
        .platform-sign { position: fixed; top: 100px; right: -20px; background: #740001; color: white; padding: 10px 30px; border-radius: 50%; font-family: 'Cinzel'; border: 4px solid #eeb932; transform: rotate(-15deg); z-index: 5; box-shadow: 0 0 20px rgba(0,0,0,0.5); font-weight: 900; }
        .magic-glow-border { border: 1px solid rgba(245, 158, 11, 0.3) !important; box-shadow: 0 0 25px rgba(245, 158, 11, 0.05); }
        .lumos-effect:active { box-shadow: 0 0 60px #fff !important; transition: box-shadow 0.1s; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #f59e0b; border-radius: 10px; }

        /* --- MODO CLARO (LUMOS / PERGAMINO) --- */
        .light-theme .fog-layer { opacity: 0.08; filter: none; }
        .light-theme .dementor-shadow { opacity: 0.15; }
        .light-theme .candle { background: rgba(245, 158, 11, 0.45); box-shadow: 0 0 12px rgba(217, 119, 6, 0.5); }
        .light-theme .magic-glow-border { border: 1px solid rgba(180, 83, 9, 0.2) !important; box-shadow: 0 10px 35px rgba(120, 53, 15, 0.08); }
        .light-theme .bg-slate-900 { background-color: #fffdf7 !important; color: #1e293b !important; }
        .light-theme .bg-slate-950\\/95,
        .light-theme .bg-slate-950\\/90 { background-color: rgba(245, 239, 224, 0.85) !important; }
        .light-theme .bg-slate-950\\/80,
        .light-theme .bg-slate-950 { background-color: #faf3e0 !important; color: #1e293b !important; }
        .light-theme .bg-black\\/40,
        .light-theme .bg-black\\/30,
        .light-theme .bg-black\\/20 { background-color: rgba(245, 158, 11, 0.09) !important; }
        .light-theme .bg-slate-800 { background-color: #fef3c7 !important; color: #78350f !important; }
        .light-theme .text-amber-100,
        .light-theme .text-amber-100\\/90,
        .light-theme .text-amber-100\\/80,
        .light-theme .text-amber-50 { color: #1e293b !important; }
        .light-theme .text-amber-400 { color: #b45309 !important; }
        .light-theme .text-amber-500\\/40,
        .light-theme .text-amber-300\\/60,
        .light-theme .text-amber-100\\/40 { color: #78350f !important; }
        .light-theme .bg-amber-50\\/5 { background-color: #fef9ec !important; border-color: rgba(180, 83, 9, 0.2) !important; }
        .light-theme .bg-\\[\\#740001\\] .text-amber-50,
        .light-theme .bg-\\[\\#740001\\] { color: #fffbeb !important; }
      `}} />

      {/* TOAST NOTIFICATION */}
      {notification && (
        <div className="fixed bottom-12 right-12 z-[800] animate-bounce-in text-left text-left">
          <div className="bg-slate-900/90 backdrop-blur-xl text-amber-50 px-8 py-6 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.5)] border-2 border-blue-400/30 flex items-center gap-5 text-left text-left">
             <div className="bg-blue-500 p-2 rounded-xl text-white group-hover:rotate-12 transition-transform shadow-[0_0_15px_#3b82f6] text-left text-left"><Sparkles className="w-5 h-5 text-left text-left" /></div>
             <div className="text-left text-left text-left"><p className="text-[9px] font-black text-blue-400 uppercase tracking-widest mb-1 font-cinzel text-left text-left">Encantamiento Realizado</p><span className="text-xs font-black uppercase tracking-wider text-amber-100 italic text-left text-left">{notification.message}</span></div>
          </div>
        </div>
      )}
    </div>
  );
}

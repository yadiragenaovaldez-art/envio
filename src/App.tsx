import React, { useState, useEffect, useMemo } from 'react';
import { 
  Package, 
  Users, 
  Plus, 
  Search, 
  Truck, 
  Phone, 
  MapPin, 
  History,
  CheckCircle2,
  Clock,
  ArrowRight,
  UserPlus,
  Printer,
  Settings,
  Trash2,
  Eye,
  X,
  AlertTriangle,
  Upload,
  Image as ImageIcon,
  Download,
  FileUp,
  Save,
  RotateCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { storage } from './lib/storage';
import { Customer, Shipment } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'shipments' | 'customers' | 'settings'>('shipments');
  const [phoneSearch, setPhoneSearch] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    shippingCompany: '',
    notes: '',
  });
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isNewCustomer, setIsNewCustomer] = useState(false);
  const initialSettings = useMemo(() => storage.getSettings(), []);
  const [ticketSize, setTicketSize] = useState<'58mm' | '80mm' | '108mm' | '4x4' | '2x2' | '4x6' | '6x4' | '5x5'>(initialSettings.ticketSize);
  const [ticketOrientation, setTicketOrientation] = useState<'portrait' | 'landscape'>(initialSettings.ticketOrientation || 'portrait');
  const [logoUrl, setLogoUrl] = useState(initialSettings.logoUrl || '');
  const [systemName, setSystemName] = useState(initialSettings.systemName || 'EnvioMaster');

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleExportData = () => {
    const data = {
      shipments: storage.getShipments(),
      customers: storage.getCustomers(),
      settings: storage.getSettings(),
      version: '1.0.0',
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `respaldo_${systemName.toLowerCase().replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.shipments && data.customers) {
          if (confirm('¿Estás seguro de que quieres importar estos datos? Se sobrescribirán tus datos actuales.')) {
            localStorage.setItem('enviomaster_shipments', JSON.stringify(data.shipments));
            localStorage.setItem('enviomaster_customers', JSON.stringify(data.customers));
            if (data.settings) {
              localStorage.setItem('enviomaster_settings', JSON.stringify(data.settings));
            }
            window.location.reload();
          }
        } else {
          alert('El archivo no tiene el formato correcto de respaldo.');
        }
      } catch (err) {
        alert('Error al leer el archivo de respaldo.');
      }
    };
    reader.readAsText(file);
  };
  const [rotation, setRotation] = useState(0);

  const getTicketDimensions = (size: string, orientation: 'portrait' | 'landscape') => {
    let dims;
    switch (size) {
      case '58mm': dims = { width: '58mm', height: 'auto', fontSize: '10px', isLabel: false }; break;
      case '80mm': dims = { width: '80mm', height: 'auto', fontSize: '12px', isLabel: false }; break;
      case '108mm': dims = { width: '108mm', height: '152mm', fontSize: '16px', isLabel: true }; break;
      case '4x4': dims = { width: '4in', height: '4in', fontSize: '16px', isLabel: true }; break;
      case '2x2': dims = { width: '2in', height: '2in', fontSize: '10px', isLabel: true }; break;
      case '4x6': dims = { width: '4in', height: '6in', fontSize: '16px', isLabel: true }; break;
      case '6x4': dims = { width: '6in', height: '4in', fontSize: '16px', isLabel: true }; break;
      case '5x5': dims = { width: '5in', height: '5in', fontSize: '18px', isLabel: true }; break;
      default: dims = { width: '108mm', height: '152mm', fontSize: '16px', isLabel: true }; break;
    }

    const isLandscape = orientation === 'landscape';
    const currentIsLandscape = dims.height !== 'auto' && parseFloat(dims.width) > parseFloat(dims.height);

    if (dims.height !== 'auto' && isLandscape !== currentIsLandscape) {
      const temp = dims.width;
      dims.width = dims.height;
      dims.height = temp;
    }

    return dims;
  };

  const renderTicket = (shipment: Shipment, isPreview: boolean = false) => {
    const dims = getTicketDimensions(ticketSize, ticketOrientation);
    const scaleFactor = isPreview ? 'scale-[0.9] origin-top' : '';

    if (dims.isLabel) {
      return (
        /* Label Design for Shipping Labels (e.g., 4x6, 108mm, etc.) */
        <div 
          className={`border-4 border-black p-4 flex flex-col justify-between bg-white text-black select-none ${scaleFactor}`}
          style={{ 
            height: '100%',
            fontFamily: 'sans-serif',
            boxSizing: 'border-box'
          }}
        >
          {/* Header */}
          <div className="flex justify-between items-start border-b-2 border-black pb-2 mb-2 shrink-0">
            <div className="flex items-center gap-2">
              {logoUrl && (
                <img 
                  src={logoUrl} 
                  alt="Logo" 
                  className="w-12 h-12 object-contain" 
                  referrerPolicy="no-referrer"
                />
              )}
              <div>
                <h1 className="text-xl font-black uppercase leading-none tracking-tight">{systemName}</h1>
                <p className="text-[10px] font-bold mt-1 tracking-wider text-gray-700">LOGÍSTICA Y ENTREGAS</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-gray-500 uppercase leading-none">FECHA:</p>
              <p className="text-sm font-black mt-1 leading-none">{new Date(shipment.date).toLocaleDateString()}</p>
            </div>
          </div>

          {/* Destinatario Section */}
          <div className="flex-1 space-y-2 mb-2 min-h-0 overflow-hidden flex flex-col justify-center">
            <div className="bg-black text-white px-2 py-0.5 inline-block text-xs font-black uppercase tracking-widest self-start shrink-0">
              DESTINATARIO
            </div>
            
            <div className="space-y-1 mt-1">
              <div>
                <p className="text-[9px] font-bold uppercase text-gray-500 leading-none">Nombre:</p>
                <p className="text-xl font-black leading-tight uppercase text-black break-words mt-0.5">
                  {shipment.customerName}
                </p>
              </div>

              <div>
                <p className="text-[9px] font-bold uppercase text-gray-500 leading-none">Teléfono:</p>
                <p className="text-lg font-black leading-none text-black mt-0.5">{shipment.customerPhone}</p>
              </div>

              <div className="pt-1 border-t border-black/10">
                <p className="text-[9px] font-bold uppercase text-gray-500 leading-none">Dirección de Entrega:</p>
                <p className="text-base font-bold leading-tight uppercase text-black break-words whitespace-pre-wrap mt-0.5">
                  {shipment.address}
                </p>
              </div>

              {shipment.notes && (
                <div className="pt-1 border-t border-black/10 bg-yellow-50/50 p-1 rounded">
                  <p className="text-[9px] font-black uppercase text-red-500 leading-none">Notas / Instrucciones:</p>
                  <p className="text-xs font-black text-red-700 uppercase leading-snug break-words mt-0.5">
                    {shipment.notes}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Footer Part */}
          <div className="mt-auto border-t-2 border-black pt-2 shrink-0">
            <div className="flex items-end justify-between">
              <div className="flex-1">
                <p className="text-[9px] font-bold uppercase text-gray-500 leading-none">Transportadora:</p>
                <p className="text-2xl font-black uppercase italic tracking-tight text-black leading-none mt-0.5">
                  {shipment.shippingCompany}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[9px] font-bold uppercase tracking-tighter text-gray-500 leading-none">ID Seguimiento:</p>
                <p className="text-sm font-black font-mono leading-none mt-1">
                  #{shipment.id.slice(0, 8).toUpperCase()}
                </p>
              </div>
            </div>
            
            {/* Barcode section */}
            <div className="mt-2 flex flex-col items-center">
              <div className="w-full h-10 bg-black flex items-center justify-center">
                <div className="w-[90%] h-[75%] flex gap-[1px]">
                  {Array.from({ length: 48 }).map((_, i) => (
                    <div 
                      key={i} 
                      className="bg-white h-full" 
                      style={{ width: `${i % 3 === 0 ? 3 : 1}px`, flexShrink: 0, opacity: Math.random() > 0.15 ? 1 : 0 }}
                    />
                  ))}
                </div>
              </div>
              <p className="text-[7px] font-bold mt-0.5 font-mono tracking-[0.3em] uppercase leading-none text-black">
                {shipment.id.toUpperCase()}
              </p>
            </div>
          </div>
        </div>
      );
    } else {
      return (
        /* Standard POS Receipt Design (58mm or 80mm) */
        <div className="font-mono text-black p-2 bg-white select-none">
          <div className="text-center border-b border-black pb-2 mb-2">
            {logoUrl && (
              <img 
                src={logoUrl} 
                alt="Logo" 
                className="w-12 h-12 object-contain mx-auto mb-2" 
                referrerPolicy="no-referrer"
              />
            )}
            <h1 className="text-base font-bold uppercase leading-tight">{systemName}</h1>
            <p className="text-[9px] uppercase tracking-wide text-gray-700">Sistema de Envíos Local</p>
            <p className="text-[9px] mt-0.5 text-gray-650">{new Date(shipment.date).toLocaleString()}</p>
          </div>

          <div className="space-y-2 mb-4 text-xs">
            <div>
              <p className="font-bold border-b border-black inline-block">CLIENTE:</p>
              <p className="uppercase mt-0.5 font-black">{shipment.customerName}</p>
              <p>{shipment.customerPhone}</p>
            </div>

            <div className="pt-1 border-t border-black/10">
              <p className="font-bold border-b border-black inline-block">DIRECCIÓN DE ENVÍO:</p>
              <p className="uppercase whitespace-pre-wrap mt-0.5">{shipment.address}</p>
            </div>

            {shipment.notes && (
              <div className="pt-1 border-t border-black/10">
                <p className="font-bold">NOTA:</p>
                <p className="uppercase mt-0.5 break-words text-red-600 font-bold">{shipment.notes}</p>
              </div>
            )}

            <div className="pt-2 border-t border-dashed border-black">
              <p className="font-bold">COMPAÑÍA & PREFERENCIA:</p>
              <p className="text-sm font-black uppercase text-black mt-0.5">{shipment.shippingCompany}</p>
            </div>
          </div>

          <div className="text-center border-t border-black pt-2 mt-4 text-xs">
            <p className="font-bold">ID ENVÍO: {shipment.id.slice(0, 8).toUpperCase()}</p>
            <div className="mt-2 flex justify-center">
              <div className="h-6 w-full bg-black/5 flex items-center justify-center text-[7px] font-mono tracking-widest font-bold">
                |||| |||| |||| |||| |||| ||||
              </div>
            </div>
            <p className="mt-1 text-[8px] uppercase tracking-wider">¡Gracias por su preferencia!</p>
          </div>
        </div>
      );
    }
  };

  const [lastShipment, setLastShipment] = useState<Shipment | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<string | null>(null);
  const [showPrintHint, setShowPrintHint] = useState(false);

  const handlePrint = () => {
    try {
      window.print();
    } catch (err) {
      console.warn("Printing failed inside iframe context:", err);
      setShowPrintHint(true);
    }
  };

  // Load initial data
  useEffect(() => {
    setShipments(storage.getShipments());
    setCustomers(storage.getCustomers());
  }, []);

  // Save settings when ticketSize, ticketOrientation, logoUrl or systemName changes
  useEffect(() => {
    storage.saveSettings({ ticketSize, ticketOrientation, logoUrl, systemName });
  }, [ticketSize, ticketOrientation, logoUrl, systemName]);

  // Search customer by phone as user types
  useEffect(() => {
    const searchPhone = phoneSearch.trim();
    if (searchPhone.length > 0) {
      const found = storage.findCustomerByPhone(searchPhone);
      if (found) {
        setFormData({
          name: found.name,
          phone: found.phone,
          address: found.address,
          shippingCompany: found.shippingCompany,
          notes: '',
        });
        setIsNewCustomer(false);
      } else {
        // If not found, we keep the phone but clear other fields if they were from a previous search
        setFormData(prev => ({
          ...prev,
          phone: searchPhone,
          name: isNewCustomer ? prev.name : '',
          address: isNewCustomer ? prev.address : '',
          shippingCompany: isNewCustomer ? prev.shippingCompany : '',
        }));
        setIsNewCustomer(true);
      }
    } else {
      setFormData({ name: '', phone: '', address: '', shippingCompany: '', notes: '' });
      setIsNewCustomer(false);
    }
  }, [phoneSearch]);

  const handleCreateShipment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.address || !formData.shippingCompany) return;

    // Save/Update customer
    const customerData: Customer = {
      id: '', // Will be generated if new
      name: formData.name,
      phone: formData.phone,
      address: formData.address,
      shippingCompany: formData.shippingCompany,
      lastUpdated: Date.now(),
    };
    storage.saveCustomer(customerData);

    // Save shipment
    const newShipment = storage.saveShipment({
      customerId: '', // Not strictly needed for this local version
      customerName: formData.name,
      customerPhone: formData.phone,
      address: formData.address,
      shippingCompany: formData.shippingCompany,
      status: 'pending',
      notes: formData.notes,
    });

    // Refresh state
    setShipments(prev => [newShipment, ...prev]);
    setCustomers(storage.getCustomers());
    
    // Set for preview
    setLastShipment(newShipment);
    setShowPreview(true);

    // Reset form
    setFormData({ name: '', phone: '', address: '', shippingCompany: '', notes: '' });
    setPhoneSearch('');
    setIsNewCustomer(false);
  };

  const filteredShipments = useMemo(() => {
    return shipments.filter(s => 
      s.customerName.toLowerCase().includes(phoneSearch.toLowerCase()) ||
      s.customerPhone.includes(phoneSearch)
    );
  }, [shipments, phoneSearch]);

  const handleDeleteCustomer = (phone: string) => {
    storage.deleteCustomer(phone);
    setCustomers(storage.getCustomers());
    setCustomerToDelete(null);
  };

  return (
    <div className="min-h-screen bg-[#FFFDF0] text-[#1A1A1A] font-sans selection:bg-yellow-200">
      {/* Header */}
      <header className="bg-red-600 border-b border-red-700 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-yellow-400 p-2 rounded-lg shadow-inner">
              <Package className="text-red-700 w-6 h-6" />
            </div>
            <h1 className="text-xl font-black tracking-tighter text-white uppercase">{systemName} <span className="text-yellow-400 font-medium text-sm ml-1 normal-case tracking-normal">Local</span></h1>
          </div>
          
          <nav className="hidden md:flex items-center gap-1 bg-red-700/50 p-1 rounded-xl">
            <button 
              onClick={() => setActiveTab('shipments')}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'shipments' ? 'bg-yellow-400 text-red-700 shadow-sm' : 'text-red-100 hover:bg-red-500'}`}
            >
              <Truck className="w-4 h-4" /> Envíos
            </button>
            <button 
              onClick={() => setActiveTab('customers')}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'customers' ? 'bg-yellow-400 text-red-700 shadow-sm' : 'text-red-100 hover:bg-red-500'}`}
            >
              <Users className="w-4 h-4" /> Clientes
            </button>
            <button 
              onClick={() => setActiveTab('settings')}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'settings' ? 'bg-yellow-400 text-red-700 shadow-sm' : 'text-red-100 hover:bg-red-500'}`}
            >
              <Settings className="w-4 h-4" /> Configuración
            </button>
          </nav>

          <div className="flex items-center gap-4 text-sm font-medium">
            <div className="hidden sm:flex items-center gap-1.5 bg-yellow-400 text-red-700 px-3 py-1 rounded-full border border-yellow-500 font-bold shadow-sm">
              <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
              Local
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {activeTab === 'shipments' ? (
            <motion.div 
              key="shipments"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Left Column: Form */}
              <div className="lg:col-span-5 space-y-6">
                <section className="bg-white rounded-2xl border-2 border-red-100 shadow-xl shadow-red-900/5 overflow-hidden">
                  <div className="p-6 border-b border-red-50 bg-yellow-50">
                    <h2 className="text-lg font-bold flex items-center gap-2 text-red-600 uppercase tracking-tight">
                      <Plus className="w-5 h-5" />
                      Nuevo Envío
                    </h2>
                    <p className="text-sm text-red-800/60 mt-1">Ingresa el teléfono para buscar o registrar cliente.</p>
                  </div>
                  
                  <form onSubmit={handleCreateShipment} className="p-6 space-y-5">
                    {/* Phone Search Input */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-2">
                        <Phone className="w-3 h-3" /> Teléfono del Cliente
                      </label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-300" />
                        <input
                          type="tel"
                          placeholder="Ej: 8095551234"
                          className="w-full pl-10 pr-4 py-3 bg-red-50/30 border border-red-100 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 transition-all outline-none font-bold text-red-900 placeholder:text-red-200"
                          value={phoneSearch}
                          onChange={(e) => setPhoneSearch(e.target.value)}
                        />
                      </div>
                      {isNewCustomer && phoneSearch.length >= 7 && (
                        <motion.div 
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex items-center gap-2 text-red-700 text-xs font-bold bg-yellow-400 p-2 rounded-lg border border-yellow-500"
                        >
                          <UserPlus className="w-3 h-3" /> Cliente nuevo detectado
                        </motion.div>
                      )}
                    </div>

                    <AnimatePresence mode="wait">
                      {(phoneSearch.length >= 7 || formData.name) && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-5 overflow-hidden"
                        >
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-red-400">Nombre Completo</label>
                            <input
                              type="text"
                              required
                              placeholder="Nombre del cliente"
                              className="w-full px-4 py-3 bg-red-50/30 border border-red-100 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 transition-all outline-none font-medium"
                              value={formData.name}
                              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-2">
                              <MapPin className="w-3 h-3" /> Dirección de Envío
                            </label>
                            <textarea
                              required
                              placeholder="Calle, Número, Ciudad..."
                              rows={3}
                              className="w-full px-4 py-3 bg-red-50/30 border border-red-100 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 transition-all outline-none resize-none font-medium"
                              value={formData.address}
                              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-2">
                              <Truck className="w-3 h-3" /> Compañía de Envío
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="Escribe la compañía (Ej: FedEx, Moto Express...)"
                              className="w-full px-4 py-3 bg-red-50/30 border border-red-100 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 transition-all outline-none font-medium"
                              value={formData.shippingCompany}
                              onChange={(e) => setFormData({ ...formData, shippingCompany: e.target.value })}
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-2">
                              <History className="w-3 h-3" /> Notas del Envío (Opcional)
                            </label>
                            <textarea
                              placeholder="Ej: Frágil, Entregar en portería, etc."
                              rows={2}
                              className="w-full px-4 py-3 bg-red-50/30 border border-red-100 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 transition-all outline-none resize-none font-medium"
                              value={formData.notes}
                              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            />
                          </div>

                          <button
                            type="submit"
                            className="w-full bg-red-600 hover:bg-red-700 text-yellow-400 font-black py-4 rounded-xl shadow-lg shadow-red-500/30 transition-all active:scale-[0.98] flex items-center justify-center gap-2 uppercase tracking-widest"
                          >
                            Vista Previa y Registro <Eye className="w-4 h-4" />
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </form>
                </section>
              </div>

              {/* Right Column: History */}
              <div className="lg:col-span-7 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black flex items-center gap-2 text-red-700 uppercase">
                    <History className="w-5 h-5" />
                    Envíos Recientes
                  </h2>
                  <span className="text-xs font-bold text-red-700 bg-yellow-400 px-3 py-1 rounded-full border border-yellow-500">
                    {filteredShipments.length} registros
                  </span>
                </div>

                <div className="space-y-4">
                  {filteredShipments.length === 0 ? (
                    <div className="bg-white border-4 border-dashed border-red-50 rounded-2xl p-12 text-center">
                      <div className="bg-yellow-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Package className="w-8 h-8 text-red-200" />
                      </div>
                      <h3 className="text-red-300 font-bold uppercase tracking-wider">No hay envíos registrados</h3>
                      <p className="text-sm text-red-200 mt-1">Los nuevos envíos aparecerán aquí.</p>
                    </div>
                  ) : (
                    filteredShipments.map((shipment) => (
                      <motion.div
                        layout
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        key={shipment.id}
                        className="bg-white rounded-2xl border-2 border-red-50 p-5 shadow-sm hover:shadow-xl hover:border-yellow-400 transition-all group"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-black text-red-700 uppercase text-lg">{shipment.customerName}</h3>
                              <span className="text-[10px] text-red-200 font-mono font-bold">#{shipment.id.slice(0, 8)}</span>
                            </div>
                            <div className="flex flex-wrap gap-y-2 gap-x-4 text-sm font-medium text-red-900/70">
                              <span className="flex items-center gap-1.5">
                                <Phone className="w-3.5 h-3.5 text-red-400" /> {shipment.customerPhone}
                              </span>
                              <span className="flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-red-400" /> {shipment.address}
                              </span>
                              {shipment.notes && (
                                <span className="flex items-center gap-1.5 text-red-600 font-bold">
                                  <History className="w-3.5 h-3.5" /> {shipment.notes}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="inline-flex items-center gap-1.5 bg-yellow-400 text-red-700 px-3 py-1 rounded-full text-xs font-black border border-yellow-500 mb-2 uppercase italic">
                              <Truck className="w-3 h-3" /> {shipment.shippingCompany}
                            </div>
                            <div className="text-[10px] text-red-300 font-bold uppercase tracking-tighter">
                              {new Date(shipment.date).toLocaleString()}
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-red-50 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1.5 text-xs font-black text-red-600 uppercase tracking-wider">
                              <Clock className="w-3.5 h-3.5" /> Pendiente
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => {
                                setLastShipment(shipment);
                                setShowPreview(true);
                              }}
                              className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity uppercase"
                            >
                              <Eye className="w-3 h-3" /> Previsualizar
                            </button>
                            <button className="text-xs font-black text-red-600 hover:text-yellow-600 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity uppercase">
                              Ver detalles <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          ) : activeTab === 'customers' ? (
            <motion.div 
              key="customers"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Left Column: New Customer Form */}
              <div className="lg:col-span-5 space-y-6">
                <section className="bg-white rounded-2xl border-2 border-red-100 shadow-xl shadow-red-900/5 overflow-hidden">
                  <div className="p-6 border-b border-red-50 bg-yellow-50">
                    <h2 className="text-lg font-bold flex items-center gap-2 text-red-600 uppercase tracking-tight">
                      <UserPlus className="w-5 h-5" />
                      Nuevo Cliente
                    </h2>
                    <p className="text-sm text-red-800/60 mt-1">Registra un cliente para futuros envíos.</p>
                  </div>
                  
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const customerData: Customer = {
                        id: '',
                        name: formData.name,
                        phone: formData.phone,
                        address: formData.address,
                        shippingCompany: formData.shippingCompany,
                        lastUpdated: Date.now(),
                      };
                      storage.saveCustomer(customerData);
                      setCustomers(storage.getCustomers());
                      setFormData({ name: '', phone: '', address: '', shippingCompany: '' });
                    }} 
                    className="p-6 space-y-5"
                  >
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-2">
                        <Phone className="w-3 h-3" /> Teléfono
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="Ej: 8095551234"
                        className="w-full px-4 py-3 bg-red-50/30 border border-red-100 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 transition-all outline-none font-bold text-red-900"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-red-400">Nombre Completo</label>
                      <input
                        type="text"
                        required
                        placeholder="Nombre del cliente"
                        className="w-full px-4 py-3 bg-red-50/30 border border-red-100 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 transition-all outline-none font-medium"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-2">
                        <MapPin className="w-3 h-3" /> Dirección Predeterminada
                      </label>
                      <textarea
                        required
                        placeholder="Calle, Número, Ciudad..."
                        rows={3}
                        className="w-full px-4 py-3 bg-red-50/30 border border-red-100 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 transition-all outline-none resize-none font-medium"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-2">
                        <Truck className="w-3 h-3" /> Compañía Preferida
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Escribe la compañía preferida..."
                        className="w-full px-4 py-3 bg-red-50/30 border border-red-100 rounded-xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 transition-all outline-none font-medium"
                        value={formData.shippingCompany}
                        onChange={(e) => setFormData({ ...formData, shippingCompany: e.target.value })}
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-red-600 hover:bg-red-700 text-yellow-400 font-black py-4 rounded-xl shadow-lg shadow-red-500/30 transition-all active:scale-[0.98] flex items-center justify-center gap-2 uppercase tracking-widest"
                    >
                      Guardar Cliente <CheckCircle2 className="w-4 h-4" />
                    </button>
                  </form>
                </section>
              </div>

              {/* Right Column: Customer List */}
              <div className="lg:col-span-7 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black flex items-center gap-2 text-red-700 uppercase">
                    <Users className="w-5 h-5" />
                    Directorio de Clientes
                  </h2>
                  <span className="text-xs font-bold text-red-700 bg-yellow-400 px-3 py-1 rounded-full border border-yellow-500">
                    {customers.length} clientes
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {customers.length === 0 ? (
                    <div className="col-span-full bg-white border-4 border-dashed border-red-50 rounded-2xl p-12 text-center">
                      <Users className="w-12 h-12 text-red-100 mx-auto mb-4" />
                      <h3 className="text-red-200 font-bold uppercase tracking-wider">No hay clientes registrados</h3>
                    </div>
                  ) : (
                    customers.map((customer) => (
                      <motion.div
                        layout
                        key={customer.phone}
                        className="bg-white rounded-2xl border-2 border-red-50 p-4 shadow-sm hover:shadow-xl hover:border-yellow-400 transition-all"
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-yellow-400 font-black shadow-inner">
                            {customer.name.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-black text-red-700 uppercase text-sm">{customer.name}</h3>
                              <button 
                                onClick={() => setCustomerToDelete(customer.phone)}
                                className="text-red-200 hover:text-red-600 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <p className="text-xs text-red-400 font-bold">{customer.phone}</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <p className="text-xs text-red-900/60 font-medium flex items-start gap-1.5">
                            <MapPin className="w-3 h-3 mt-0.5 shrink-0 text-red-300" /> {customer.address}
                          </p>
                          <div className="flex items-center justify-between pt-2 border-t border-red-50">
                            <span className="text-[10px] font-black text-red-700 bg-yellow-400 px-2 py-0.5 rounded uppercase italic border border-yellow-500">
                              {customer.shippingCompany}
                            </span>
                            <button 
                              onClick={() => {
                                setPhoneSearch(customer.phone);
                                setActiveTab('shipments');
                              }}
                              className="text-[10px] font-black text-red-400 hover:text-red-700 flex items-center gap-1 uppercase tracking-tighter"
                            >
                              Nuevo envío <ArrowRight className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="settings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-2xl mx-auto w-full"
            >
              <section className="bg-white rounded-3xl border-2 border-red-100 shadow-xl shadow-red-900/5 overflow-hidden">
                <div className="p-8 border-b border-red-50 bg-yellow-50">
                  <h2 className="text-2xl font-black flex items-center gap-3 text-red-600 uppercase tracking-tight">
                    <Settings className="w-7 h-7" />
                    Configuración de Marca
                  </h2>
                  <p className="text-sm text-red-800/60 mt-2 font-medium">Personaliza el nombre y el logo que aparecerán en tus tickets y etiquetas.</p>
                </div>
                
                <div className="p-8 space-y-8">
                  {/* System Name */}
                  <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-widest text-red-400 flex items-center gap-2">
                      Nombre del Sistema / Empresa
                    </label>
                    <input
                      type="text"
                      placeholder="Ej: Mi Logística Express"
                      className="w-full px-5 py-4 bg-red-50/30 border-2 border-red-50 rounded-2xl focus:ring-4 focus:ring-yellow-400/30 focus:border-yellow-400 transition-all outline-none font-black text-xl text-red-900"
                      value={systemName}
                      onChange={(e) => setSystemName(e.target.value)}
                    />
                    <p className="text-[10px] text-red-300 font-bold uppercase italic">* Este nombre aparecerá en la cabecera y en todos los tickets.</p>
                  </div>

                  {/* Logo Upload */}
                  <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-widest text-red-400 flex items-center gap-2">
                      Logo de la Empresa
                    </label>
                    
                    <div className="flex items-center gap-6">
                      {logoUrl ? (
                        <div className="relative group w-32 h-32 bg-white border-4 border-red-50 rounded-3xl overflow-hidden shadow-md shrink-0">
                          <img 
                            src={logoUrl} 
                            alt="Logo Preview" 
                            className="w-full h-full object-contain p-3"
                            referrerPolicy="no-referrer"
                          />
                          <button
                            type="button"
                            onClick={() => setLogoUrl('')}
                            className="absolute inset-0 bg-red-600/90 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-6 h-6" />
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center w-32 h-32 border-4 border-dashed border-red-100 rounded-3xl bg-red-50/30 cursor-pointer hover:bg-red-50 transition-all shrink-0">
                          <Upload className="w-8 h-8 text-red-200" />
                          <input 
                            type="file" 
                            className="hidden" 
                            accept="image/*" 
                            onChange={handleLogoUpload}
                          />
                        </label>
                      )}
                      
                      <div className="flex-1 space-y-2">
                        <h4 className="font-bold text-red-700 text-sm uppercase">Sube tu imagen PNG</h4>
                        <p className="text-xs text-red-900/50 leading-relaxed">Se recomienda un logo con fondo transparente. El logo se ajustará automáticamente a los tickets.</p>
                      </div>
                    </div>
                  </div>

                  {/* Ticket Size Default */}
                  <div className="space-y-3 pt-6 border-t border-red-50">
                    <label className="text-xs font-black uppercase tracking-widest text-red-400 flex items-center gap-2">
                      Tamaño de Impresión Predeterminado
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <button
                        type="button"
                        onClick={() => setTicketSize('58mm')}
                        className={`py-3 rounded-2xl text-[10px] font-black border-2 transition-all uppercase tracking-tighter ${ticketSize === '58mm' ? 'bg-yellow-400 border-yellow-500 text-red-700 shadow-lg shadow-yellow-400/20' : 'bg-white border-red-50 text-red-200 hover:border-red-100'}`}
                      >
                        POS 58mm
                      </button>
                      <button
                        type="button"
                        onClick={() => setTicketSize('80mm')}
                        className={`py-3 rounded-2xl text-[10px] font-black border-2 transition-all uppercase tracking-tighter ${ticketSize === '80mm' ? 'bg-yellow-400 border-yellow-500 text-red-700 shadow-lg shadow-yellow-400/20' : 'bg-white border-red-50 text-red-200 hover:border-red-100'}`}
                      >
                        POS 80mm
                      </button>
                      <button
                        type="button"
                        onClick={() => setTicketSize('108mm')}
                        className={`py-3 rounded-2xl text-[10px] font-black border-2 transition-all uppercase tracking-tighter ${ticketSize === '108mm' ? 'bg-yellow-400 border-yellow-500 text-red-700 shadow-lg shadow-yellow-400/20' : 'bg-white border-red-50 text-red-200 hover:border-red-100'}`}
                      >
                        Etiqueta 4.25"
                      </button>
                      <button
                        type="button"
                        onClick={() => setTicketSize('4x4')}
                        className={`py-3 rounded-2xl text-[10px] font-black border-2 transition-all uppercase tracking-tighter ${ticketSize === '4x4' ? 'bg-yellow-400 border-yellow-500 text-red-700 shadow-lg shadow-yellow-400/20' : 'bg-white border-red-50 text-red-200 hover:border-red-100'}`}
                      >
                        4x4 in
                      </button>
                      <button
                        type="button"
                        onClick={() => setTicketSize('2x2')}
                        className={`py-3 rounded-2xl text-[10px] font-black border-2 transition-all uppercase tracking-tighter ${ticketSize === '2x2' ? 'bg-yellow-400 border-yellow-500 text-red-700 shadow-lg shadow-yellow-400/20' : 'bg-white border-red-50 text-red-200 hover:border-red-100'}`}
                      >
                        2x2 in
                      </button>
                      <button
                        type="button"
                        onClick={() => setTicketSize('4x6')}
                        className={`py-3 rounded-2xl text-[10px] font-black border-2 transition-all uppercase tracking-tighter ${ticketSize === '4x6' ? 'bg-yellow-400 border-yellow-500 text-red-700 shadow-lg shadow-yellow-400/20' : 'bg-white border-red-50 text-red-200 hover:border-red-100'}`}
                      >
                        4x6 in
                      </button>
                      <button
                        type="button"
                        onClick={() => setTicketSize('6x4')}
                        className={`py-3 rounded-2xl text-[10px] font-black border-2 transition-all uppercase tracking-tighter ${ticketSize === '6x4' ? 'bg-yellow-400 border-yellow-500 text-red-700 shadow-lg shadow-yellow-400/20' : 'bg-white border-red-50 text-red-200 hover:border-red-100'}`}
                      >
                        6x4 in
                      </button>
                      <button
                        type="button"
                        onClick={() => setTicketSize('5x5')}
                        className={`py-3 rounded-2xl text-[10px] font-black border-2 transition-all uppercase tracking-tighter ${ticketSize === '5x5' ? 'bg-yellow-400 border-yellow-500 text-red-700 shadow-lg shadow-yellow-400/20' : 'bg-white border-red-50 text-red-200 hover:border-red-100'}`}
                      >
                        5x5 in
                      </button>
                    </div>
                  </div>

                  {/* Ticket Orientation */}
                  <div className="space-y-3 pt-6 border-t border-red-50">
                    <label className="text-xs font-black uppercase tracking-widest text-red-400 flex items-center gap-2">
                      Orientación del Ticket
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setTicketOrientation('portrait')}
                        className={`py-4 rounded-2xl text-xs font-black border-2 transition-all uppercase tracking-tighter flex items-center justify-center gap-2 ${ticketOrientation === 'portrait' ? 'bg-yellow-400 border-yellow-500 text-red-700 shadow-lg shadow-yellow-400/20' : 'bg-white border-red-50 text-red-200 hover:border-red-100'}`}
                      >
                        <div className="w-3 h-4 border-2 border-current rounded-sm" /> Vertical
                      </button>
                      <button
                        type="button"
                        onClick={() => setTicketOrientation('landscape')}
                        className={`py-4 rounded-2xl text-xs font-black border-2 transition-all uppercase tracking-tighter flex items-center justify-center gap-2 ${ticketOrientation === 'landscape' ? 'bg-yellow-400 border-yellow-500 text-red-700 shadow-lg shadow-yellow-400/20' : 'bg-white border-red-50 text-red-200 hover:border-red-100'}`}
                      >
                        <div className="w-4 h-3 border-2 border-current rounded-sm" /> Horizontal
                      </button>
                    </div>
                  </div>

                  <div className="bg-red-50 p-4 rounded-2xl border border-red-100 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <p className="text-xs text-red-900/70 font-medium leading-relaxed">
                      Tus cambios se guardan automáticamente y se aplicarán a todos los tickets nuevos y existentes.
                    </p>
                  </div>

                  {/* Backup & Restore Section */}
                  <div className="pt-8 border-t border-red-50 space-y-4">
                    <h3 className="text-sm font-black uppercase tracking-widest text-red-600 flex items-center gap-2">
                      <Save className="w-4 h-4" /> Copia de Seguridad y Datos
                    </h3>
                    <p className="text-xs text-red-900/50 font-medium">
                      Descarga todos tus datos (clientes, envíos y configuración) para moverlos a otra PC o guardarlos como respaldo.
                    </p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <button
                        onClick={handleExportData}
                        className="flex items-center justify-center gap-3 py-4 px-6 bg-red-600 hover:bg-red-700 text-white font-black rounded-2xl transition-all shadow-lg shadow-red-600/20 uppercase text-xs"
                      >
                        <Download className="w-5 h-5" /> Exportar Respaldo
                      </button>
                      
                      <label className="flex items-center justify-center gap-3 py-4 px-6 bg-white border-2 border-red-100 hover:border-red-200 text-red-600 font-black rounded-2xl transition-all cursor-pointer uppercase text-xs">
                        <FileUp className="w-5 h-5" /> Importar Respaldo
                        <input 
                          type="file" 
                          className="hidden" 
                          accept=".json" 
                          onChange={handleImportData}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer / Stats */}
      <footer className="max-w-7xl mx-auto px-4 py-12 border-t border-red-100 mt-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2">
            <h4 className="text-xs font-black uppercase tracking-widest text-red-400">Total Clientes</h4>
            <p className="text-4xl font-black text-red-600">{customers.length}</p>
          </div>
          <div className="space-y-2">
            <h4 className="text-xs font-black uppercase tracking-widest text-red-400">Envíos Totales</h4>
            <p className="text-4xl font-black text-red-600">{shipments.length}</p>
          </div>
          <div className="space-y-2">
            <h4 className="text-xs font-black uppercase tracking-widest text-red-400">Seguridad Local</h4>
            <p className="text-sm text-red-900/60 font-medium">Tus datos se guardan localmente en este navegador. No se envían a ningún servidor externo.</p>
          </div>
        </div>
      </footer>

      {/* Printable Ticket Area */}
      <div className="hidden print:block fixed inset-0 bg-white z-[9999]" id="printable-ticket-area">
        <style dangerouslySetInnerHTML={{ __html: `
          @media print {
            @page { 
              margin: 0; 
              size: ${getTicketDimensions(ticketSize, ticketOrientation).width} ${getTicketDimensions(ticketSize, ticketOrientation).height};
            }
            body { 
              margin: 0; 
              padding: 0; 
              background: white !important;
              -webkit-print-color-adjust: exact;
            }
            header, main, footer, .no-print {
              display: none !important;
            }
            #printable-ticket-area {
              display: block !important;
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 100% !important;
              height: 100% !important;
              background: white !important;
            }
            .print-container {
              transform: rotate(${rotation}deg);
              transform-origin: center;
            }
            * { box-sizing: border-box; }
          }
        `}} />
        
        {lastShipment && (
          <div 
            className="mx-auto bg-white text-black p-2 print-container"
            style={{ 
              width: getTicketDimensions(ticketSize, ticketOrientation).width,
              height: getTicketDimensions(ticketSize, ticketOrientation).height === 'auto' ? 'auto' : getTicketDimensions(ticketSize, ticketOrientation).height,
              fontSize: getTicketDimensions(ticketSize, ticketOrientation).fontSize,
              lineHeight: '1.4',
              pageBreakAfter: 'always',
              boxSizing: 'border-box',
              overflow: 'hidden'
            }}
          >
            {renderTicket(lastShipment, false)}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      <AnimatePresence>
        {showPreview && lastShipment && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-red-900/40 backdrop-blur-sm no-print">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="bg-red-600 p-4 flex items-center justify-between text-white">
                <h3 className="font-black uppercase tracking-wider flex items-center gap-2">
                  <Eye className="w-5 h-5" /> Vista Previa
                </h3>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setRotation(prev => (prev + 90) % 360)}
                    className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-xl text-[10px] font-black transition-all uppercase border border-white/10"
                  >
                    <RotateCw className="w-3.5 h-3.5" /> Girar 90°
                  </button>
                  <button onClick={() => setShowPreview(false)} className="hover:bg-red-700 p-1 rounded-lg transition-colors">
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>
              
              <div className="p-8 bg-gray-100 flex justify-center overflow-y-auto max-h-[60vh]">
                <div 
                  className="bg-white shadow-lg p-2 text-black"
                  style={{ 
                    width: getTicketDimensions(ticketSize, ticketOrientation).width,
                    height: getTicketDimensions(ticketSize, ticketOrientation).height === 'auto' ? 'auto' : getTicketDimensions(ticketSize, ticketOrientation).height,
                    minHeight: getTicketDimensions(ticketSize, ticketOrientation).height === 'auto' ? '100mm' : getTicketDimensions(ticketSize, ticketOrientation).height,
                    fontSize: getTicketDimensions(ticketSize, ticketOrientation).fontSize,
                    transform: `rotate(${rotation}deg)`,
                    transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxSizing: 'border-box',
                    overflow: 'hidden'
                  }}
                >
                  {renderTicket(lastShipment, true)}
                </div>
              </div>

              {typeof window !== 'undefined' && window.self !== window.top && (
                <div className="mx-6 mb-2 p-3 bg-yellow-400 text-red-950 rounded-xl flex items-start gap-2 text-[11px] font-bold select-none no-print shadow-sm">
                  <span className="text-base leading-none shrink-0">💡</span>
                  <p className="leading-snug">
                    <strong>¡Atención!</strong> Abre esta app en una nueva pestaña (botón arriba a la derecha en el editor) para que funcione el botón de imprimir sin bloqueos.
                  </p>
                </div>
              )}

              <div className="p-6 bg-white border-t border-gray-100 flex gap-3">
                <button
                  onClick={() => setShowPreview(false)}
                  className="flex-1 py-4 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold rounded-2xl transition-all uppercase text-sm"
                >
                  Cerrar
                </button>
                <button
                  onClick={handlePrint}
                  className="flex-[2] py-4 bg-red-600 hover:bg-red-700 text-yellow-400 font-black rounded-2xl shadow-lg shadow-red-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 uppercase text-sm"
                >
                  Confirmar e Imprimir <Printer className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Print Hint Modal */}
      <AnimatePresence>
        {showPrintHint && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-red-950/80 backdrop-blur-md no-print">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden p-8 text-center"
            >
              <div className="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <Printer className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-black text-red-700 uppercase mb-2">Impresión Bloqueada</h3>
              <p className="text-red-900/60 font-medium mb-6 leading-relaxed text-xs">
                Has intentado imprimir dentro de la vista previa de AI Studio. Tu navegador bloquea la apertura de servicios como la impresión dentro de paneles incrustados (iframes) para proteger tu seguridad.
              </p>
              
              <div className="bg-red-50 border border-red-100 rounded-2xl p-4 text-left mb-6 space-y-2">
                <p className="font-bold text-red-800 text-xs uppercase">Solución en 1 segundo:</p>
                <ol className="text-xs text-red-800/80 list-decimal pl-4 space-y-1 font-bold">
                  <li>Haz clic en el botón <strong>"Abrir en pestaña nueva"</strong> situado en la esquina superior derecha de la pantalla (el icono de la flecha con cuadro).</li>
                  <li>Inicia sesión o usa la aplicación normalmente.</li>
                  <li>¡Presiona imprimir y se abrirá el cuadro de diálogo de impresión al instante!</li>
                </ol>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowPrintHint(false);
                    setShowPreview(false);
                  }}
                  className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-yellow-400 font-black rounded-2xl transition-all uppercase text-sm shadow-md"
                >
                  Entendido, abrir en pestaña nueva
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {customerToDelete && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-red-900/60 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden p-8 text-center"
            >
              <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="w-10 h-10 text-red-600" />
              </div>
              <h3 className="text-xl font-black text-red-700 uppercase mb-2">¿Eliminar Cliente?</h3>
              <p className="text-red-900/60 font-medium mb-8">
                Esta acción no se puede deshacer. Se eliminarán todos los datos del cliente con teléfono <span className="font-bold text-red-600">{customerToDelete}</span>.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setCustomerToDelete(null)}
                  className="flex-1 py-4 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold rounded-2xl transition-all uppercase text-sm"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => handleDeleteCustomer(customerToDelete)}
                  className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white font-black rounded-2xl shadow-lg shadow-red-500/20 transition-all uppercase text-sm"
                >
                  Eliminar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

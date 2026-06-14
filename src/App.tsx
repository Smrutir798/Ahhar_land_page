import { useState } from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import {
  QrCode,
  TrendingUp,
  ChefHat,
  Receipt,
  ClipboardList,
  Bell,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Menu,
  X,
  XCircle,
  Play,
  Trash2,
  Printer,
  Coins,
  Heart,
  ChevronDown,
  Check,
  AlertTriangle,
  RefreshCw,
  Utensils,
  Zap,
  Clock
} from 'lucide-react';

// Configure your Google Sheets Apps Script Web App URL here (loaded from .env file VITE_GOOGLE_SHEET_WEBAPP_URL)
const GOOGLE_SHEET_WEBAPP_URL = import.meta.env.VITE_GOOGLE_SHEET_WEBAPP_URL || '';

// Types for interactive sandbox
interface Table {
  id: string;
  number: string;
  capacity: number;
  status: 'available' | 'occupied';
  qrCodeUrl: string;
}

interface OrderItem {
  name: string;
  quantity: number;
}

interface KitchenOrder {
  id: string;
  table: string;
  items: OrderItem[];
  status: 'Pending' | 'Preparing' | 'Ready' | 'Served';
  time: string;
}

interface InventoryItem {
  id: string;
  name: string;
  stock: number; // percentage 0-100
  quantity: string;
  alert: boolean;
}

interface BillingRecord {
  id: string;
  table: string;
  subtotal: number;
  cgst: number;
  sgst: number;
  total: number;
  method: 'UPI' | 'CASH';
  status: 'PAID';
}

// Animation Variants for Scroll Trigger
const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08
    }
  }
};

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { 
    opacity: 1, 
    y: 0, 
    transition: { 
      duration: 0.6, 
      ease: [0.16, 1, 0.3, 1] 
    } 
  }
};

const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  show: { 
    opacity: 1, 
    scale: 1, 
    transition: { 
      duration: 0.5, 
      ease: [0.16, 1, 0.3, 1] 
    } 
  }
};

export default function App() {
  // Navigation State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('home');

  // Pricing State
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>('monthly');

  // Dashboard Tabs State
  const [activeTab, setActiveTab] = useState<'executive' | 'billing' | 'tables' | 'kitchen' | 'inventory'>('executive');

  // Interactive Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Legal & Support Modals State
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [supportFormSubmitted, setSupportFormSubmitted] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Mock Table Data state
  const [tables, setTables] = useState<Table[]>([
    { id: '1', number: '1', capacity: 2, status: 'available', qrCodeUrl: 'A1' },
    { id: '2', number: '2', capacity: 4, status: 'occupied', qrCodeUrl: 'A2' },
    { id: '3', number: '3', capacity: 6, status: 'available', qrCodeUrl: 'A3' }
  ]);
  const [newTableNum, setNewTableNum] = useState('');
  const [newTableCap, setNewTableCap] = useState('4');

  const handleAddTable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableNum.trim()) return;
    const exists = tables.some(t => t.number === newTableNum);
    if (exists) {
      showToast(`Table ${newTableNum} already exists!`);
      return;
    }
    const newT: Table = {
      id: Date.now().toString(),
      number: newTableNum,
      capacity: parseInt(newTableCap) || 4,
      status: 'available',
      qrCodeUrl: `A${newTableNum}`
    };
    setTables([...tables, newT]);
    setNewTableNum('');
    showToast(`Table ${newTableNum} added successfully with generated QR!`);
  };

  const handleDeleteTable = (id: string, num: string) => {
    setTables(tables.filter(t => t.id !== id));
    showToast(`Table ${num} deleted.`);
  };

  // Mock Kitchen Orders state
  const [kitchenOrders, setKitchenOrders] = useState<KitchenOrder[]>([
    {
      id: 'ORD-9821',
      table: '2',
      items: [{ name: 'Butter Chicken', quantity: 1 }, { name: 'Butter Naan', quantity: 2 }],
      status: 'Preparing',
      time: '5 mins ago'
    },
    {
      id: 'ORD-9822',
      table: '1',
      items: [{ name: 'Paneer Tikka', quantity: 1 }, { name: 'Garlic Naan', quantity: 1 }],
      status: 'Pending',
      time: '1 min ago'
    },
    {
      id: 'ORD-9820',
      table: '3',
      items: [{ name: 'Chicken Biryani', quantity: 1 }, { name: 'Raita', quantity: 1 }],
      status: 'Ready',
      time: '12 mins ago'
    }
  ]);

  const advanceOrderStatus = (orderId: string) => {
    setKitchenOrders(prev =>
      prev.map(ord => {
        if (ord.id !== orderId) return ord;
        let nextStatus: KitchenOrder['status'] = ord.status;
        if (ord.status === 'Pending') nextStatus = 'Preparing';
        else if (ord.status === 'Preparing') nextStatus = 'Ready';
        else if (ord.status === 'Ready') nextStatus = 'Served';
        
        showToast(`Order ${ord.id} status updated to ${nextStatus}!`);
        return { ...ord, status: nextStatus };
      })
    );
  };

  // Mock Inventory state
  const [inventory, setInventory] = useState<InventoryItem[]>([
    { id: 'i1', name: 'Chicken Breast', stock: 85, quantity: '42.5 kg / 50 kg', alert: false },
    { id: 'i2', name: 'Amul Butter', stock: 12, quantity: '1.2 kg / 10 kg', alert: true },
    { id: 'i3', name: 'Basmati Rice', stock: 95, quantity: '95 kg / 100 kg', alert: false },
    { id: 'i4', name: 'Heavy Cream', stock: 18, quantity: '3.6 L / 20 L', alert: true },
    { id: 'i5', name: 'Paneer Block', stock: 60, quantity: '9 kg / 15 kg', alert: false }
  ]);

  const restockItem = (itemId: string, name: string) => {
    setInventory(prev =>
      prev.map(item => {
        if (item.id !== itemId) return item;
        showToast(`Restocked ${name} to 100%!`);
        return { ...item, stock: 100, quantity: item.quantity.split(' / ')[1] + ' / ' + item.quantity.split(' / ')[1], alert: false };
      })
    );
  };

  // Mock Billing state
  const [billingRecords, setBillingRecords] = useState<BillingRecord[]>([
    { id: 'INV-892930', table: '4', subtotal: 240, cgst: 6, sgst: 6, total: 252, method: 'CASH', status: 'PAID' },
    { id: 'INV-142704', table: '2', subtotal: 120, cgst: 3, sgst: 3, total: 126, method: 'UPI', status: 'PAID' },
    { id: 'INV-227451', table: '1', subtotal: 120, cgst: 3, sgst: 3, total: 126, method: 'CASH', status: 'PAID' },
    { id: 'INV-340350', table: '6', subtotal: 120, cgst: 3, sgst: 3, total: 126, method: 'UPI', status: 'PAID' },
    { id: 'INV-806008', table: '8', subtotal: 120, cgst: 3, sgst: 3, total: 126, method: 'CASH', status: 'PAID' },
    { id: 'INV-992941', table: '5', subtotal: 480, cgst: 12, sgst: 12, total: 504, method: 'UPI', status: 'PAID' }
  ]);

  // Add Billing item demo helper
  const handleSimulatePayment = () => {
    const randomTable = Math.floor(Math.random() * 10) + 1;
    const randomSubtotal = [180, 240, 360, 420, 520, 680][Math.floor(Math.random() * 6)];
    const cgst = Number((randomSubtotal * 0.025).toFixed(2));
    const sgst = Number((randomSubtotal * 0.025).toFixed(2));
    const total = randomSubtotal + cgst + sgst;
    const method = Math.random() > 0.5 ? 'UPI' : 'CASH';
    const newBill: BillingRecord = {
      id: `INV-${Math.floor(100000 + Math.random() * 900000)}`,
      table: randomTable.toString(),
      subtotal: randomSubtotal,
      cgst,
      sgst,
      total,
      method,
      status: 'PAID'
    };
    setBillingRecords([newBill, ...billingRecords.slice(0, 5)]);
    showToast(`New simulated payment received: Table ${randomTable} - ₹${total}!`);
  };

  // Analytics Section state
  const [analyticsMetric, setAnalyticsMetric] = useState<'revenue' | 'peak' | 'items'>('revenue');

  // Collapsible FAQ states
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Demo Modal State
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoFormSubmitted, setDemoFormSubmitted] = useState(false);

  // Booking Form Fields State
  const [bookingRestaurant, setBookingRestaurant] = useState('');
  const [bookingEmail, setBookingEmail] = useState('');
  const [bookingPhone, setBookingPhone] = useState('');

  // Support Form Fields State
  const [supportEmail, setSupportEmail] = useState('');
  const [supportTopic, setSupportTopic] = useState('billing');
  const [supportDesc, setSupportDesc] = useState('');

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDemoFormSubmitted(true);

    const payload = {
      formType: 'demo_booking',
      restaurantName: bookingRestaurant,
      contactEmail: bookingEmail,
      phoneNumber: bookingPhone,
      timestamp: new Date().toISOString()
    };

    if (GOOGLE_SHEET_WEBAPP_URL) {
      fetch(GOOGLE_SHEET_WEBAPP_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      .then(() => {
        setBookingRestaurant('');
        setBookingEmail('');
        setBookingPhone('');
      })
      .catch((err) => {
        console.error("Error saving booking details to Google Sheets:", err);
      });
    }

    setTimeout(() => {
      setDemoModalOpen(false);
      setDemoFormSubmitted(false);
      showToast("Thank you! Our AI specialist will reach out within 2 hours.");
    }, 1500);
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSupportFormSubmitted(true);

    const payload = {
      formType: 'support_ticket',
      contactEmail: supportEmail,
      topic: supportTopic,
      description: supportDesc,
      timestamp: new Date().toISOString()
    };

    if (GOOGLE_SHEET_WEBAPP_URL) {
      fetch(GOOGLE_SHEET_WEBAPP_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      .then(() => {
        setSupportEmail('');
        setSupportTopic('billing');
        setSupportDesc('');
      })
      .catch((err) => {
        console.error("Error saving support ticket to Google Sheets:", err);
      });
    }

    setTimeout(() => {
      setSupportModalOpen(false);
      setSupportFormSubmitted(false);
      showToast("Support request sent successfully!");
    }, 1500);
  };

  // Auto-scroll handler
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setActiveNav(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="relative min-h-screen bg-[#000000] text-zinc-100 overflow-x-hidden selection:bg-white/20 selection:text-white">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-full glass-panel border border-white/20 text-white font-semibold text-sm shadow-[0_4px_30px_rgba(255,255,255,0.08)] flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Monochrome Decorative Glow Orbs */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-white/[0.02] rounded-full blur-[120px] pointer-events-none -z-10 animate-pulse-slow"></div>
      <div className="absolute top-[20%] right-1/4 w-[600px] h-[600px] bg-white/[0.015] rounded-full blur-[150px] pointer-events-none -z-10 animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
      <div className="absolute bottom-[20%] left-1/3 w-[500px] h-[500px] bg-white/[0.01] rounded-full blur-[120px] pointer-events-none -z-10 animate-pulse-slow"></div>

      {/* Header / Navbar */}
      <nav className="sticky top-0 z-40 w-full glass-panel border-b border-white/5 bg-[#000000]/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5 cursor-pointer group" onClick={() => scrollToSection('home')}>
            <div className="w-9 h-9 flex items-center justify-center group-hover:scale-105 transition-transform duration-300 relative">
              <img src="/logo.png" alt="Ahhar Logo" className="w-full h-full object-contain mix-blend-screen" />
            </div>
            <div className="text-left">
              <span className="text-sm font-extrabold tracking-tight text-white leading-none block">Ahhar<span className="text-zinc-500">.AI</span></span>
              <div className="flex items-center gap-1 mt-1">
                <span className="text-[7.5px] text-zinc-500 font-extrabold tracking-wider leading-none uppercase">by ThinkDiffrent</span>
                <span className="w-1 h-1 rounded-full bg-zinc-500 animate-pulse"></span>
              </div>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-8">
            {['features', 'product-showcase', 'pricing', 'why-us'].map((item) => (
              <button
                key={item}
                onClick={() => scrollToSection(item)}
                className={`relative py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors hover:text-white cursor-pointer ${
                  activeNav === item ? 'text-white' : 'text-zinc-400'
                }`}
              >
                <span className="relative z-10">{item.replace('-', ' ')}</span>
                {activeNav === item && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)]"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* Nav Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <button 
              onClick={() => window.location.href = 'https://ahhar2.vercel.app/'} 
              className="text-xs font-bold uppercase tracking-wider text-zinc-400 hover:text-white transition-colors px-4 py-2"
            >
              Log In
            </button>
            <button
              onClick={() => setDemoModalOpen(true)}
              className="px-6 py-2.5 rounded-full bg-white hover:bg-zinc-200 text-black font-bold text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.25)] transition-all duration-300 hover:-translate-y-0.5"
            >
              Start Free Demo
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-zinc-400 hover:text-white transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-white/5 bg-[#000000] px-6 py-6 flex flex-col gap-5"
            >
              {['features', 'product-showcase', 'pricing', 'why-us'].map((item) => (
                <button
                  key={item}
                  onClick={() => scrollToSection(item)}
                  className="text-left text-sm font-semibold text-zinc-300 uppercase tracking-wider py-1"
                >
                  {item.replace('-', ' ')}
                </button>
              ))}
              <hr className="border-white/5 my-2" />
              <div className="flex flex-col gap-4">
                <button 
                  onClick={() => { setMobileMenuOpen(false); window.location.href = 'https://ahhar2.vercel.app/'; }}
                  className="text-center py-2.5 rounded-lg border border-white/10 font-semibold text-zinc-300 hover:bg-white/5 transition-colors text-xs uppercase tracking-wider"
                >
                  Log In
                </button>
                <button
                  onClick={() => { setMobileMenuOpen(false); setDemoModalOpen(true); }}
                  className="text-center py-2.5 rounded-lg bg-white text-black font-bold text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                >
                  Start Free Demo
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative pt-12 pb-24 md:pt-24 md:pb-32 px-6 bg-dot-pattern">
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-6 px-4 py-1.5 rounded-full glass-panel border-white/10 text-[10px] font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2 shadow-[0_2px_10px_rgba(0,0,0,0.5)]"
          >
            <span className="flex h-1.5 w-1.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white"></span>
            </span>
            Meet the Future of Dining Operations
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.1] max-w-4xl text-white mb-6"
          >
            Transform Your Restaurant <br />
            <span className="text-gradient-primary text-glow-white">Operations</span>
          </motion.h1>

          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-zinc-400 text-sm md:text-base font-semibold max-w-xl leading-relaxed mb-10"
          >
            Manage QR ordering, kitchen display workflows, billing, inventory, waiter requests, and analytics from one unified, intelligent platform.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center gap-4 mb-20 z-10"
          >
            <button
              onClick={() => setDemoModalOpen(true)}
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-white hover:bg-zinc-200 text-black font-bold uppercase tracking-wider text-xs shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] transition-all duration-300 hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
            >
              Start Free Demo
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollToSection('product-showcase')}
              className="w-full sm:w-auto px-8 py-4 rounded-full glass-panel hover:bg-white/5 border-white/10 text-white font-bold uppercase tracking-wider text-xs transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current text-white" />
              Watch Product Tour
            </button>
          </motion.div>

          {/* Hero Visual: The Core Simulated Dashboard Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="w-full max-w-6xl glass-panel rounded-2xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-hidden"
          >
            {/* Dashboard Header Bar */}
            <div className="bg-[#080808] border-b border-white/5 px-6 py-4 flex flex-col lg:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-800 border border-white/10"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-700 border border-white/10"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-600 border border-white/10"></span>
                </div>
                <span className="text-[10px] text-zinc-600 font-mono tracking-wider ml-2">https://admin.ahhar.ai/dashboard</span>
              </div>
              
              {/* Tabs navigation */}
              <div className="flex items-center bg-zinc-900/60 p-1 rounded-xl border border-white/5 overflow-x-auto w-full lg:w-auto max-w-full">
                {[
                  { id: 'executive', label: 'Executive Dashboard', icon: TrendingUp },
                  { id: 'billing', label: 'Smart Billing', icon: Receipt },
                  { id: 'tables', label: 'Table QRs', icon: QrCode },
                  { id: 'kitchen', label: 'Kitchen KDS', icon: ChefHat },
                  { id: 'inventory', label: 'Smart Inventory', icon: ClipboardList }
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[10px] uppercase tracking-wider font-bold transition-colors duration-200 shrink-0 cursor-pointer ${
                        activeTab === tab.id
                          ? 'text-black font-extrabold'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {activeTab === tab.id && (
                        <motion.div
                          layoutId="activeDashboardTab"
                          className="absolute inset-0 bg-white rounded-lg shadow-md"
                          style={{ zIndex: 0 }}
                          transition={{ type: "spring", stiffness: 350, damping: 30 }}
                        />
                      )}
                      <Icon className="w-3.5 h-3.5 relative z-10" />
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dashboard Workspace */}
            <div className="bg-[#050505]/95 min-h-[460px] p-4 sm:p-6 relative">
              <AnimatePresence mode="wait">
                
                {/* 1. EXECUTIVE TAB */}
                {activeTab === 'executive' && (
                  <motion.div
                    key="executive"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.3 }}
                    className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left"
                  >
                    {/* Metrics column */}
                    <div className="lg:col-span-2 space-y-6">
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        <div className="bg-zinc-900/20 p-4 rounded-xl border border-white/5 hover:border-white/20 transition-all duration-300">
                          <span className="text-[9px] text-zinc-500 tracking-wider uppercase font-bold">Today's Revenue</span>
                          <h4 className="text-xl font-bold text-white mt-1">₹16,380</h4>
                          <span className="text-[10px] text-zinc-300 font-semibold flex items-center gap-0.5 mt-1">
                            <TrendingUp className="w-3 h-3 text-white" /> +14% vs yesterday
                          </span>
                        </div>
                        <div className="bg-zinc-900/20 p-4 rounded-xl border border-white/5 hover:border-white/20 transition-all duration-300">
                          <span className="text-[9px] text-zinc-500 tracking-wider uppercase font-bold">Est. Profit</span>
                          <h4 className="text-xl font-bold text-white mt-1">₹11,466</h4>
                          <span className="text-[10px] text-zinc-300 font-semibold flex items-center gap-0.5 mt-1">
                            70% profit margin
                          </span>
                        </div>
                        <div className="bg-zinc-900/20 p-4 rounded-xl border border-white/5 hover:border-white/20 col-span-2 sm:col-span-1 transition-all duration-300">
                          <span className="text-[9px] text-zinc-500 tracking-wider uppercase font-bold">Orders Today</span>
                          <h4 className="text-xl font-bold text-white mt-1">120</h4>
                          <span className="text-[10px] text-zinc-400 font-semibold flex items-center gap-0.5 mt-1">
                            Avg wait time 9.2m
                          </span>
                        </div>
                      </div>

                      {/* Revenue Chart Visual */}
                      <div className="bg-zinc-900/10 p-5 rounded-xl border border-white/5">
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-xs font-semibold text-zinc-300">Revenue Trend (Last 7 Days)</span>
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded bg-white/10 text-white text-[9px] font-bold border border-white/20 uppercase tracking-wider">Live</span>
                            <span className="text-[10px] text-zinc-500 font-semibold">Peak hour: 9:00 PM</span>
                          </div>
                        </div>
                        {/* Custom visual line chart */}
                        <div className="h-40 flex items-end justify-between gap-2 pt-6 pb-2 relative">
                          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20 text-[10px] text-zinc-500">
                            <div className="border-b border-white/10 w-full pb-0.5">₹4000</div>
                            <div className="border-b border-white/10 w-full pb-0.5">₹3000</div>
                            <div className="border-b border-white/10 w-full pb-0.5">₹2000</div>
                            <div className="border-b border-white/10 w-full pb-0.5">₹1000</div>
                          </div>
                          {[
                            { day: 'Mon', rev: '₹2,100', h: '45%' },
                            { day: 'Tue', rev: '₹2,600', h: '55%' },
                            { day: 'Wed', rev: '₹1,900', h: '40%' },
                            { day: 'Thu', rev: '₹3,400', h: '72%' },
                            { day: 'Fri', rev: '₹4,800', h: '95%' },
                            { day: 'Sat', rev: '₹5,100', h: '100%' },
                            { day: 'Sun', rev: '₹3,900', h: '82%' }
                          ].map((item, idx) => (
                            <div key={idx} className="flex-1 flex flex-col items-center group relative z-10">
                              {/* Glowing bar hover */}
                              <div className="absolute -top-8 bg-black px-2 py-1 rounded border border-white/10 text-[9px] text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                                {item.rev}
                              </div>
                              <div className="w-full bg-zinc-900/60 rounded-t h-28 flex items-end">
                                <motion.div 
                                  initial={{ height: 0 }}
                                  animate={{ height: item.h }}
                                  transition={{ duration: 0.8, ease: "easeOut", delay: idx * 0.05 }}
                                  className="w-full bg-gradient-to-t from-white/40 to-white rounded-t group-hover:from-white/70 group-hover:to-white transition-all duration-300 shadow-[0_0_10px_rgba(255,255,255,0.1)]" 
                                ></motion.div>
                              </div>
                              <span className="text-[10px] text-zinc-500 mt-2 font-medium">{item.day}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* AI Insights & Info */}
                    <div className="space-y-6 text-left">
                      <div className="bg-zinc-950 p-5 rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300 relative overflow-hidden group">
                        <div className="absolute -top-12 -right-12 w-28 h-28 bg-white/[0.02] rounded-full blur-2xl group-hover:bg-white/[0.04] transition-all"></div>
                        <div className="flex items-center gap-2 mb-4">
                          <Sparkles className="w-4 h-4 text-white text-glow-white" />
                          <span className="text-[10px] uppercase font-bold text-white tracking-wider">AI Business Insights</span>
                        </div>
                        <div className="space-y-4 text-xs">
                          <div className="flex gap-2.5 bg-white/[0.02] p-3 rounded-lg border border-white/5 items-start">
                            <TrendingUp className="w-4 h-4 text-white shrink-0 mt-0.5" />
                            <p className="text-zinc-300 leading-relaxed">
                              Your best seller is <strong className="text-white">Butter Chicken</strong>! Consider creating a combo promotion with Garlic Naan to push sales higher.
                            </p>
                          </div>
                          <div className="flex gap-2.5 bg-white/[0.02] p-3 rounded-lg border border-white/5 items-start">
                            <Clock className="w-4 h-4 text-white shrink-0 mt-0.5" />
                            <p className="text-zinc-300 leading-relaxed">
                              Your peak order hour is around <strong className="text-white">9:00 PM</strong>. Ensure adequate waitstaff scheduling on Fridays and Saturdays.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Best Sellers card */}
                      <div className="bg-zinc-900/10 p-5 rounded-xl border border-white/5">
                        <span className="text-xs font-semibold text-zinc-300 block mb-3">Top 3 Best Sellers</span>
                        <div className="space-y-3">
                          {[
                            { name: 'Butter Chicken', share: '45%', count: '280 sold' },
                            { name: 'Paneer Tikka', share: '30%', count: '190 sold' },
                            { name: 'Dal Makhani', share: '25%', count: '155 sold' }
                          ].map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between text-xs p-2 rounded bg-black/40 border border-white/5">
                              <span className="font-semibold text-white">{item.name}</span>
                              <div className="flex items-center gap-3">
                                <span className="text-zinc-500 font-mono text-[10px]">{item.count}</span>
                                <span className="bg-white/10 text-white px-2 py-0.5 rounded font-bold text-[9px] border border-white/10">{item.share}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 2. SMART BILLING TAB */}
                {activeTab === 'billing' && (
                  <motion.div
                    key="billing"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6 text-left animate-fade-in"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-white uppercase tracking-wider">Live Transactions</h4>
                        <p className="text-xs text-zinc-400">View and print invoices dynamically.</p>
                      </div>
                      <button
                        onClick={handleSimulatePayment}
                        className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[10px] uppercase tracking-wider font-bold border border-white/20 flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Coins className="w-3.5 h-3.5" />
                        Simulate Payment
                      </button>
                    </div>

                    {/* Invoices grid */}
                    <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <AnimatePresence mode="popLayout">
                        {billingRecords.map((bill) => (
                          <motion.div
                            layout
                            key={bill.id}
                            initial={{ opacity: 0, scale: 0.9, y: 15 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: -15 }}
                            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                            className="bg-zinc-900/20 p-4 rounded-xl border border-white/5 hover:border-white/20 transition-all duration-300 relative group"
                          >
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <span className="text-sm font-bold text-white">Table {bill.table}</span>
                                <span className="block text-[10px] text-zinc-500 font-mono mt-0.5">{bill.id}</span>
                              </div>
                              <span className="bg-white/10 text-white text-[9px] tracking-wider font-bold px-2.5 py-0.5 rounded-full border border-white/20 flex items-center gap-1">
                                <Check className="w-3 h-3" /> PAID
                              </span>
                            </div>

                            <div className="space-y-1.5 text-xs border-y border-white/5 py-2.5 my-2.5 text-zinc-400">
                              <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span className="font-medium text-zinc-200">₹{bill.subtotal}.00</span>
                              </div>
                              <div className="flex justify-between text-[11px]">
                                <span>CGST (2.5%)</span>
                                <span>₹{bill.cgst}.00</span>
                              </div>
                              <div className="flex justify-between text-[11px]">
                                <span>SGST (2.5%)</span>
                                <span>₹{bill.sgst}.00</span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between">
                              <div>
                                <span className="text-[10px] text-zinc-500">Paid via</span>
                                <span className="block text-xs font-bold text-white font-mono">{bill.method}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-base font-extrabold text-white">₹{bill.total}</span>
                                <button
                                  onClick={() => showToast(`Printing receipt for invoice ${bill.id}...`)}
                                  className="p-2 rounded bg-black text-zinc-400 hover:text-white hover:bg-zinc-900 border border-white/5 transition-colors cursor-pointer"
                                  title="Print Receipt"
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </motion.div>
                  </motion.div>
                )}

                {/* 3. TABLES TAB */}
                {activeTab === 'tables' && (
                  <motion.div
                    key="tables"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.3 }}
                    className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left"
                  >
                    {/* Left: Add table Form */}
                    <div className="lg:col-span-1 bg-zinc-900/10 p-5 rounded-xl border border-white/5 space-y-4">
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">Add New Table</h4>
                        <p className="text-[11px] text-zinc-400">Generate a unique dynamic QR code for a new table.</p>
                      </div>

                      <form onSubmit={handleAddTable} className="space-y-4">
                        <div>
                          <label className="block text-[10px] uppercase font-semibold text-zinc-500 mb-1.5">Table Number</label>
                          <input
                            type="text"
                            placeholder="e.g. 9"
                            value={newTableNum}
                            onChange={(e) => setNewTableNum(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-lg text-xs glass-input text-white font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase font-semibold text-zinc-500 mb-1.5">Capacity (Persons)</label>
                          <select
                            value={newTableCap}
                            onChange={(e) => setNewTableCap(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-lg text-xs glass-input text-zinc-300 font-semibold bg-black"
                          >
                            <option value="2">2 Persons</option>
                            <option value="4">4 Persons</option>
                            <option value="6">6 Persons</option>
                            <option value="8">8 Persons</option>
                          </select>
                        </div>
                        <button
                          type="submit"
                          className="w-full py-2.5 rounded-lg bg-white hover:bg-zinc-200 text-black font-bold text-xs uppercase tracking-wider shadow-md transition-colors cursor-pointer"
                        >
                          Add & Generate
                        </button>
                      </form>
                    </div>

                    {/* Right: Tables Grid */}
                    <div className="lg:col-span-2 space-y-4">
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">Active Restaurant Tables</h4>
                        <p className="text-xs text-zinc-400">Download QRs for table layout integration.</p>
                      </div>

                      <motion.div layout className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        <AnimatePresence mode="popLayout">
                          {tables.map(table => (
                            <motion.div
                              layout
                              key={table.id}
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.95, y: 15 }}
                              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                              className="bg-zinc-900/20 p-4 rounded-xl border border-white/5 flex flex-col items-center justify-between text-center relative hover:border-white/20 transition-all duration-300"
                            >
                              <div className="w-full flex items-center justify-between mb-2">
                                <span className="text-xs font-bold text-zinc-300">Table {table.number}</span>
                                <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase ${
                                  table.status === 'available'
                                    ? 'bg-white/10 text-white'
                                    : 'bg-zinc-800 text-zinc-400'
                                }`}>
                                  {table.status}
                                </span>
                              </div>

                              {/* Stylized Simulated QR code SVG */}
                              <div className="w-24 h-24 bg-white p-2 rounded-lg my-2 shadow-[0_4px_10px_rgba(0,0,0,0.5)] relative group">
                                <svg viewBox="0 0 100 100" className="w-full h-full text-black">
                                  <rect width="25" height="25" fill="currentColor" />
                                  <rect x="75" width="25" height="25" fill="currentColor" />
                                  <rect y="75" width="25" height="25" fill="currentColor" />
                                  <rect x="35" y="35" width="30" height="30" fill="currentColor" />
                                  <rect x="10" y="45" width="10" height="10" fill="currentColor" />
                                  <rect x="55" y="10" width="10" height="15" fill="currentColor" />
                                  <rect x="80" y="45" width="15" height="10" fill="currentColor" />
                                  <rect x="45" y="80" width="20" height="10" fill="currentColor" />
                                </svg>
                              </div>

                              <p className="text-[10px] text-zinc-500 mb-3">Capacity: {table.capacity} Pax</p>

                              <div className="w-full flex items-center gap-1.5">
                                <button
                                  onClick={() => showToast(`QR code for Table ${table.number} downloaded!`)}
                                  className="flex-1 py-1.5 rounded bg-black text-zinc-300 hover:text-white text-[10px] font-bold border border-white/5 transition-colors cursor-pointer"
                                >
                                  Download QR
                                </button>
                                <button
                                  onClick={() => handleDeleteTable(table.id, table.number)}
                                  className="p-1.5 rounded bg-zinc-900 text-zinc-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer border border-white/5"
                                  title="Delete Table"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </motion.div>
                    </div>
                  </motion.div>
                )}

                {/* 4. KITCHEN TAB */}
                {activeTab === 'kitchen' && (
                  <motion.div
                    key="kitchen"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6 text-left"
                  >
                    <div>
                      <h4 className="text-sm font-bold text-white uppercase tracking-wider">Kitchen Display System (KDS)</h4>
                      <p className="text-xs text-zinc-400">Real-time digital ticket stream. Click to progress order state.</p>
                    </div>

                    <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <AnimatePresence mode="popLayout">
                        {kitchenOrders.map(order => (
                          <motion.div
                            layout
                            key={order.id}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -15 }}
                            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                            className={`bg-zinc-900/20 p-4 rounded-xl border transition-all duration-300 flex flex-col justify-between min-h-[160px] ${
                              order.status === 'Pending'
                                ? 'border-white/10 hover:border-white/30'
                                : order.status === 'Preparing'
                                ? 'border-white/20 hover:border-white/40'
                                : order.status === 'Ready'
                                ? 'border-white hover:border-white'
                                : 'border-zinc-900 opacity-40'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold text-white font-mono">{order.id}</span>
                                <span className="text-[10px] text-zinc-500 font-medium">{order.time}</span>
                              </div>

                              <div className="flex items-center gap-1.5 mb-3">
                                <span className="text-sm font-bold text-zinc-200">Table {order.table}</span>
                                <span className="text-xs text-zinc-600">•</span>
                                <span className="text-[10px] font-bold uppercase text-white">
                                  {order.status}
                                </span>
                              </div>

                              <ul className="space-y-1.5 text-xs text-zinc-300 border-t border-white/5 pt-2 mb-4">
                                {order.items.map((it, idx) => (
                                  <li key={idx} className="flex justify-between font-medium">
                                    <span>{it.name}</span>
                                    <span className="font-mono text-white font-semibold">x{it.quantity}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {order.status !== 'Served' && (
                              <button
                                onClick={() => advanceOrderStatus(order.id)}
                                className="w-full py-1.5 rounded text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 bg-white text-black hover:bg-zinc-200"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                                {order.status === 'Pending' && 'Start Preparation'}
                                {order.status === 'Preparing' && 'Mark as Prepared'}
                                {order.status === 'Ready' && 'Mark as Served'}
                              </button>
                            )}
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </motion.div>
                  </motion.div>
                )}

                {/* 5. INVENTORY TAB */}
                {activeTab === 'inventory' && (
                  <motion.div
                    key="inventory"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6 text-left"
                  >
                    <div>
                      <h4 className="text-sm font-bold text-white uppercase tracking-wider">Stock Control Dashboard</h4>
                      <p className="text-xs text-zinc-400">Predictive ingredient waste alerts. Click restock to refill items.</p>
                    </div>

                    <motion.div layout className="space-y-4">
                      {inventory.map(item => (
                        <motion.div
                          layout
                          key={item.id}
                          className="bg-zinc-900/20 p-4 rounded-xl border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-white/10 transition-colors"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1.5">
                              <span className="text-xs font-bold text-white">{item.name}</span>
                              <AnimatePresence>
                                {item.alert && (
                                  <motion.span
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ 
                                      opacity: 1, 
                                      scale: 1,
                                      borderColor: ['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.4)', 'rgba(255, 255, 255, 0.1)'],
                                      backgroundColor: ['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.15)', 'rgba(255, 255, 255, 0.05)']
                                    }}
                                    exit={{ opacity: 0, scale: 0.8 }}
                                    transition={{
                                      borderColor: { repeat: Infinity, duration: 2, ease: "easeInOut" },
                                      backgroundColor: { repeat: Infinity, duration: 2, ease: "easeInOut" },
                                      duration: 0.2
                                    }}
                                    className="bg-white/10 text-white text-[9px] font-bold tracking-wider px-2 py-0.5 rounded border border-white/20 flex items-center gap-0.5"
                                  >
                                    <AlertTriangle className="w-3.5 h-3.5 text-glow-white" /> LOW STOCK
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            </div>
                            
                            {/* Stock progress bar */}
                            <div className="flex items-center gap-3">
                              <div className="flex-1 bg-zinc-950 h-2 rounded-full overflow-hidden border border-white/5">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${item.stock}%` }}
                                  transition={{ duration: 0.8, ease: "easeOut" }}
                                  className="h-full rounded-full bg-white"
                                ></motion.div>
                              </div>
                              <span className="text-[10px] text-zinc-400 font-bold font-mono shrink-0 w-8 text-right">
                                {item.stock}%
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-6 shrink-0">
                            <div>
                              <span className="text-[9px] text-zinc-600 block">Available stock</span>
                              <span className="text-xs font-bold text-zinc-300 font-mono">{item.quantity}</span>
                            </div>

                            <button
                              onClick={() => restockItem(item.id, item.name)}
                              className={`px-3 py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
                                item.alert
                                  ? 'bg-white hover:bg-zinc-200 text-black shadow-lg shadow-white/5'
                                  : 'bg-zinc-950 hover:bg-zinc-900 text-zinc-300 border border-white/5'
                              }`}
                            >
                              Restock
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Problem Section */}
      <section id="features" className="py-24 px-6 relative border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h3 className="text-xs font-bold tracking-widest text-zinc-500 uppercase mb-3">The Hard Truth</h3>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white">Restaurants Lose Revenue Every Day</h2>
            <p className="text-zinc-400 mt-4 text-sm md:text-base font-semibold">Traditional workflows rely on fragmented, paper-based systems, leading to severe leakages in margins and operational slowdowns.</p>
          </div>

          <motion.div variants={staggerContainer} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-100px" }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {[
              { stat: '15 Min', label: 'Manual Order Taking', desc: 'Customers wait for staff to take orders, limiting table turnover.', icon: '✕' },
              { stat: '12%', label: 'Billing Delays', desc: 'Slow payments create checkout friction and limit revenue capture.', icon: '✕' },
              { stat: '8%', label: 'Kitchen Miscommunication', desc: 'Lost slips and wrong details increase recipe wastage.', icon: '✕' },
              { stat: '₹25K', label: 'Inventory Wastage', desc: 'Lack of real-time visibility leads to massive ingredient spoilage.', icon: '✕' },
              { stat: '70%', label: 'Lack of Insights', desc: 'Owners run operations on gut feeling rather than verified sales metrics.', icon: '✕' }
            ].map((prob, idx) => (
              <motion.div
                key={idx}
                variants={fadeInUp}
                whileHover={{ y: -5 }}
                className="bg-zinc-900/10 p-5 rounded-2xl border border-white/5 hover:border-white/20 transition-all duration-300 text-left flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-lg font-bold text-white">{prob.icon}</span>
                    <span className="text-zinc-500 text-[9px] uppercase tracking-wider font-bold">Leaking Costs</span>
                  </div>
                  <h4 className="text-xs uppercase tracking-wider font-bold text-zinc-200 mb-1.5">{prob.label}</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed font-semibold">{prob.desc}</p>
                </div>
                <div className="mt-6 pt-3 border-t border-white/5">
                  <span className="text-lg font-black text-white font-mono block">{prob.stat}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Solution Section */}
      <section className="py-24 px-6 relative border-t border-white/5 bg-[#000000]/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h3 className="text-xs font-bold tracking-widest text-zinc-500 uppercase mb-3">The Solution</h3>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white">One Platform. Complete Restaurant Control.</h2>
            <p className="text-zinc-400 mt-4 text-sm md:text-base font-semibold">Ahhar.AI unifies ordering, kitchen operations, inventory, billing, and analytics into a single intelligent platform.</p>
          </div>

          {/* Animated Workflow Timeline */}
          <div className="relative p-6 bg-zinc-900/10 rounded-3xl border border-white/5 max-w-4xl mx-auto overflow-hidden">
            <motion.div 
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-white/5 via-white/25 to-white/5 -translate-y-1/2 hidden md:block origin-left"
            ></motion.div>
            
            <motion.div 
              variants={staggerContainer}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-100px" }}
              className="grid grid-cols-1 md:grid-cols-6 gap-6 relative z-10"
            >
              {[
                { title: 'Customer Scan QR', icon: QrCode, step: '1' },
                { title: 'Place Order', icon: ShoppingCartIcon, step: '2' },
                { title: 'Kitchen Receives', icon: ChefHat, step: '3' },
                { title: 'Food Prepared', icon: Utensils, step: '4' },
                { title: 'Bill Generated', icon: Receipt, step: '5' },
                { title: 'Analytics Updated', icon: TrendingUp, step: '6' }
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div key={idx} variants={scaleIn} className="flex flex-col items-center text-center group">
                    <div className="w-11 h-11 rounded-full bg-zinc-950 border border-white/10 group-hover:border-white/50 flex items-center justify-center mb-3 text-white shadow-md transition-all duration-300">
                      <Icon className="w-4.5 h-4.5 text-white" />
                    </div>
                    <span className="text-[9px] text-zinc-500 font-bold tracking-widest uppercase mb-1">Step 0{item.step}</span>
                    <h4 className="text-xs font-bold text-white leading-tight">{item.title}</h4>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section className="py-24 px-6 relative border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h3 className="text-xs font-bold tracking-widest text-zinc-500 uppercase mb-3">Features</h3>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white">Engineered to scale restaurant operations</h2>
            <p className="text-zinc-400 mt-4 text-sm md:text-base font-semibold">A unified feature suite that turns table delays and manual mistakes into structured revenue growth.</p>
          </div>

          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            
            {/* Feature 1 */}
            <motion.div variants={fadeInUp} className="glass-panel glass-panel-hover p-6 sm:p-8 rounded-3xl text-left md:col-span-2 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-white/[0.02] to-transparent rounded-full blur-2xl group-hover:from-white/[0.04] transition-all"></div>
              <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white mb-6 group-hover:scale-105 transition-transform">
                <QrCode className="w-5.5 h-5.5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">QR Ordering System</h3>
              <p className="text-sm text-zinc-400 leading-relaxed mb-6 font-semibold">
                Customers scan, browse, customize, and order instantly from their tables. Reduces staff workload and accelerates service speed by 35%. Supports custom modifiers and reordering flow.
              </p>
              <span className="text-xs font-bold text-white flex items-center gap-1">
                Zero app downloads required <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </motion.div>

            {/* Feature 2 */}
            <motion.div variants={fadeInUp} className="glass-panel glass-panel-accent-hover p-6 sm:p-8 rounded-3xl text-left relative overflow-hidden group">
              <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white mb-6 group-hover:scale-105 transition-transform">
                <ChefHat className="w-5.5 h-5.5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Kitchen Display</h3>
              <p className="text-sm text-zinc-400 leading-relaxed font-semibold">
                Real-time digital ticket stream replaces physical paper. Kitchen staff prepares food with detailed timers and ready notifications.
              </p>
            </motion.div>

            {/* Feature 3 */}
            <motion.div variants={fadeInUp} className="glass-panel glass-panel-accent-hover p-6 sm:p-8 rounded-3xl text-left relative overflow-hidden group">
              <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white mb-6 group-hover:scale-105 transition-transform">
                <Receipt className="w-5.5 h-5.5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Smart Billing</h3>
              <p className="text-sm text-zinc-400 leading-relaxed font-semibold">
                Split bills, apply auto GST/taxes, and generate compliant invoices instantly. Integrates with standard card and contactless interfaces.
              </p>
            </motion.div>

            {/* Feature 4 */}
            <motion.div variants={fadeInUp} className="glass-panel glass-panel-hover p-6 sm:p-8 rounded-3xl text-left md:col-span-2 relative overflow-hidden group">
              <div className="absolute bottom-0 right-0 w-48 h-48 bg-gradient-to-tr from-white/[0.02] to-transparent rounded-full blur-2xl group-hover:from-white/[0.04] transition-all"></div>
              <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white mb-6 group-hover:scale-105 transition-transform">
                <ClipboardList className="w-5.5 h-5.5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Inventory Management</h3>
              <p className="text-sm text-zinc-400 leading-relaxed mb-6 font-semibold">
                Map recipes directly to raw ingredients. Ingredients automatically deduct from stock levels upon kitchen dispatch, warning you before you run dry.
              </p>
              <span className="text-xs font-bold text-white flex items-center gap-1">
                99.8% tracking accuracy <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </motion.div>

            {/* Feature 5 */}
            <motion.div variants={fadeInUp} className="glass-panel glass-panel-hover p-6 sm:p-8 rounded-3xl text-left relative overflow-hidden group">
              <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white mb-6 group-hover:scale-105 transition-transform">
                <Bell className="w-5.5 h-5.5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Waiter Assistance</h3>
              <p className="text-sm text-zinc-400 leading-relaxed font-semibold">
                Customers request water, tissue, cleanups, or waiter attention at the tap of a button. Alerts dispatch directly to waitstaff devices immediately.
              </p>
            </motion.div>

            {/* Feature 6 */}
            <motion.div variants={fadeInUp} className="glass-panel glass-panel-accent-hover p-6 sm:p-8 rounded-3xl text-left md:col-span-2 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-white/[0.02] to-transparent rounded-full blur-2xl group-hover:from-white/[0.04] transition-all"></div>
              <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white mb-6 group-hover:scale-105 transition-transform">
                <TrendingUp className="w-5.5 h-5.5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Business Analytics</h3>
              <p className="text-sm text-zinc-400 leading-relaxed mb-6 font-semibold">
                Understand sales patterns, top sellers, customer satisfaction scores, and inventory turnover. Built-in daily reviews.
              </p>
              <span className="text-xs font-bold text-white flex items-center gap-1">
                Read business performance reports <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </motion.div>

          </motion.div>
        </div>
      </section>

      {/* Why Ahhar / Comparison Section */}
      <section id="comparison" className="py-24 px-6 relative border-t border-white/5 bg-[#000000]/50">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h3 className="text-xs font-bold tracking-widest text-zinc-500 uppercase mb-3">Comparison</h3>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white text-gradient-primary">How Ahhar Compares</h2>
            <p className="text-zinc-400 mt-4 text-sm md:text-base font-semibold">Built as a full ERP, not a billing add-on.</p>
          </div>

          {/* Comparison Table / Cards Container */}
          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            className="max-w-5xl mx-auto glass-panel rounded-3xl border border-white/5 overflow-hidden"
          >
            {/* Desktop Header Row (Hidden on Mobile) */}
            <div className="hidden md:grid grid-cols-12 gap-4 p-6 bg-zinc-900/40 border-b border-white/5 text-xs font-bold uppercase tracking-wider text-zinc-400">
              <div className="col-span-3">Feature Aspect</div>
              <div className="col-span-5 text-white flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                Ahhar.AI ERP
              </div>
              <div className="col-span-4 text-zinc-500">Typical Restaurant POS</div>
            </div>

            {/* Comparison Rows */}
            <div className="divide-y divide-white/5">
              {[
                {
                  aspect: "Cost",
                  ahhar: "No monthly subscription, no per-order commission, no paid KDS add-on",
                  typical: "₹1,000–1,500+/month plus extra fees for KDS and inventory"
                },
                {
                  aspect: "Real-time sync",
                  ahhar: "Instant WebSocket updates across customer, kitchen, waiter, and admin screens",
                  typical: "Refresh-based or app-dependent updates"
                },
                {
                  aspect: "Inventory & ERP",
                  ahhar: "Recipe-based auto stock deduction, COGS, wastage tracking, and profit analytics built in from day one",
                  typical: "Inventory and analytics often sold as separate paid modules"
                },
                {
                  aspect: "Staff workflow",
                  ahhar: "Smart waiter task prioritization (Bill > Call Waiter > Cleaning > Water) with per-table assignment badges",
                  typical: "Flat, unprioritized request lists"
                },
                {
                  aspect: "Ownership",
                  ahhar: "Fully owned, customizable codebase tailored to your restaurant",
                  typical: "Locked SaaS platform with limited customization"
                }
              ].map((row, idx) => (
                <motion.div 
                  key={idx}
                  variants={fadeInUp}
                  className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:items-center hover:bg-white/[0.01] transition-colors text-xs"
                >
                  {/* Aspect Title */}
                  <div className="col-span-1 md:col-span-3 font-extrabold text-white md:text-zinc-400 uppercase tracking-wider md:normal-case md:tracking-normal text-[11px] md:text-xs">
                    {row.aspect}
                  </div>

                  {/* Ahhar Value */}
                  <div className="col-span-1 md:col-span-5 flex items-start gap-2.5 bg-white/[0.02] md:bg-transparent p-4 md:p-0 rounded-2xl border border-white/5 md:border-none">
                    <CheckCircle2 className="w-4.5 h-4.5 text-white shrink-0 mt-0.5" />
                    <div>
                      <span className="block md:hidden text-[9px] uppercase font-bold text-zinc-500 mb-1">Ahhar.AI</span>
                      <p className="text-zinc-200 font-semibold leading-relaxed">{row.ahhar}</p>
                    </div>
                  </div>

                  {/* Typical POS Value */}
                  <div className="col-span-1 md:col-span-4 flex items-start gap-2.5 bg-black/20 md:bg-transparent p-4 md:p-0 rounded-2xl border border-white/[0.02] md:border-none">
                    <X className="w-4.5 h-4.5 text-zinc-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="block md:hidden text-[9px] uppercase font-bold text-zinc-600 mb-1">Typical POS</span>
                      <p className="text-zinc-500 font-semibold leading-relaxed">{row.typical}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Roadmap / Coming Soon Badges */}
          <div className="mt-16 text-center">
            <p className="text-[10px] font-bold text-zinc-500 tracking-widest uppercase mb-6">Features & Roadmap</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="px-4 py-2 rounded-full bg-white text-black text-xs font-extrabold flex items-center gap-2 shadow-[0_0_15px_rgba(255,255,255,0.15)] hover:bg-zinc-200 transition-colors">
                <span className="w-1.5 h-1.5 rounded-full bg-black"></span>
                Live Payment Gateway
              </span>
              {[
                "Zomato/Swiggy Integration",
                "Offline Billing Mode"
              ].map((pill, idx) => (
                <span 
                  key={idx} 
                  className="px-4 py-2 rounded-full bg-zinc-950 border border-white/5 text-zinc-300 text-xs font-semibold flex items-center gap-2 shadow-[0_2px_10px_rgba(0,0,0,0.5)] hover:border-white/10 transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-500"></span>
                  {pill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Product Showcase Section */}
      <section id="product-showcase" className="py-24 px-6 relative border-t border-white/5 bg-[#000000]/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h3 className="text-xs font-bold tracking-widest text-zinc-500 uppercase mb-3">Product Showcase</h3>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white">SaaS Operating UI Mockups</h2>
            <p className="text-zinc-400 mt-4 text-sm md:text-base font-semibold">Review the realistic dashboard panels representing major operating interfaces.</p>
          </div>

          <motion.div variants={staggerContainer} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Admin Dashboard */}
            <motion.div variants={fadeInUp} className="glass-panel rounded-2xl border border-white/5 overflow-hidden flex flex-col justify-between">
              <div className="p-6 border-b border-white/5 bg-zinc-900/40">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-white tracking-widest uppercase">Admin Dashboard</span>
                  <span className="text-[9px] text-zinc-500 font-mono">ADMIN HUB</span>
                </div>
                <h3 className="text-sm font-bold text-zinc-300">Executive Panel Mockup</h3>
                <p className="text-xs text-zinc-400 mt-1">Review live financial metrics and operational levels.</p>
              </div>

              {/* Mock Admin UI */}
              <div className="p-6 bg-zinc-950/20 flex-1 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-zinc-900/40 p-3 rounded-lg border border-white/5">
                    <span className="text-[9px] text-zinc-500 tracking-wider block font-bold">REVENUE</span>
                    <span className="text-sm font-bold text-white">₹16,380</span>
                  </div>
                  <div className="bg-zinc-900/40 p-3 rounded-lg border border-white/5">
                    <span className="text-[9px] text-zinc-500 tracking-wider block font-bold">ORDERS</span>
                    <span className="text-sm font-bold text-white">120</span>
                  </div>
                  <div className="bg-zinc-900/40 p-3 rounded-lg border border-white/5">
                    <span className="text-[9px] text-zinc-500 tracking-wider block font-bold">ACTIVE TABLES</span>
                    <span className="text-sm font-bold text-white">14 / 20</span>
                  </div>
                  <div className="bg-zinc-900/40 p-3 rounded-lg border border-white/5">
                    <span className="text-[9px] text-zinc-500 tracking-wider block font-bold">ALERTS</span>
                    <span className="text-sm font-bold text-white">2 Alerts</span>
                  </div>
                </div>

                <div className="p-3 bg-zinc-900/20 rounded-lg border border-white/5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-zinc-400 font-bold">Financial Health</span>
                    <span className="text-[9px] text-white font-bold">70% profit</span>
                  </div>
                  <div className="h-1.5 bg-zinc-900 rounded-full overflow-hidden border border-white/5">
                    <div className="bg-white h-full w-[70%]"></div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Kitchen Dashboard */}
            <motion.div variants={fadeInUp} className="glass-panel rounded-2xl border border-white/5 overflow-hidden flex flex-col justify-between">
              <div className="p-6 border-b border-white/5 bg-zinc-900/40">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-white tracking-widest uppercase">Kitchen Dashboard</span>
                  <span className="text-[9px] text-zinc-500 font-mono">STAFF KDS</span>
                </div>
                <h3 className="text-sm font-bold text-zinc-300">KDS Board Mockup</h3>
                <p className="text-xs text-zinc-400 mt-1">Real-time KDS queue for chef workflow tracking.</p>
              </div>

              {/* Mock Kitchen UI */}
              <div className="p-6 bg-zinc-950/20 flex-1 space-y-4">
                <div className="space-y-2">
                  {[
                    { id: 'ORD-9821', table: 'Table 2', status: 'Preparing' },
                    { id: 'ORD-9822', table: 'Table 1', status: 'Pending' },
                    { id: 'ORD-9820', table: 'Table 3', status: 'Ready' }
                  ].map((ord, idx) => (
                    <div key={idx} className="bg-zinc-900/40 p-2.5 rounded-lg border border-white/5 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-white font-mono">{ord.id}</span>
                        <span className="block text-[10px] text-zinc-400">{ord.table}</span>
                      </div>
                      <span className="font-bold text-[9px] uppercase tracking-wider text-white bg-white/10 px-2 py-0.5 rounded border border-white/10">{ord.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Inventory Dashboard */}
            <motion.div variants={fadeInUp} className="glass-panel rounded-2xl border border-white/5 overflow-hidden flex flex-col justify-between">
              <div className="p-6 border-b border-white/5 bg-zinc-900/40">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-white tracking-widest uppercase">Inventory Dashboard</span>
                  <span className="text-[9px] text-zinc-500 font-mono">STOCK MANAGER</span>
                </div>
                <h3 className="text-sm font-bold text-zinc-300">Stock Levels Mockup</h3>
                <p className="text-xs text-zinc-400 mt-1">Refill triggers, stock monitoring and logs.</p>
              </div>

              {/* Mock Inventory UI */}
              <div className="p-6 bg-zinc-950/20 flex-1 space-y-4">
                <div className="space-y-3">
                  {[
                    { name: 'Basmati Rice', level: 95 },
                    { name: 'Amul Butter', level: 12 },
                    { name: 'Heavy Cream', level: 18 }
                  ].map((item, idx) => (
                    <div key={idx} className="text-xs">
                      <div className="flex justify-between mb-1.5">
                        <span className="font-semibold text-zinc-200">{item.name}</span>
                        <span className="text-[10px] font-bold text-white">
                          {item.level}% Stock
                        </span>
                      </div>
                      <div className="h-1 bg-zinc-900 rounded-full overflow-hidden border border-white/5">
                        <div className="h-full bg-white" style={{ width: `${item.level}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

          </motion.div>
        </div>
      </section>

      {/* Workflow Steps Section */}
      <section className="py-24 px-6 relative border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h3 className="text-xs font-bold tracking-widest text-zinc-500 uppercase mb-3">Workflow</h3>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white">How Ahhar.AI Works</h2>
            <p className="text-zinc-400 mt-4 text-sm md:text-base font-semibold">Simple 5-step operational loop that replaces physical delays.</p>
          </div>

          <motion.div variants={staggerContainer} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid grid-cols-1 md:grid-cols-5 gap-8 max-w-5xl mx-auto relative text-left">
            {[
              { step: '01', title: 'Scan QR', desc: 'Customers scan the tabletop QR code using their standard camera.' },
              { step: '02', title: 'Browse Menu', desc: 'Interactive online digital menu loads instantly with smart filter groups.' },
              { step: '03', title: 'Place Order', desc: 'Customers check out. Order is instantly compiled and dispatched.' },
              { step: '04', title: 'Kitchen Prepares', desc: 'Kitchen Display System receives tickets instantly. Chefs prepare food.' },
              { step: '05', title: 'Pay & Review', desc: 'Customers pay via UPI/card directly from mobile browser.' }
            ].map((step, idx) => (
              <motion.div key={idx} variants={fadeInUp} className="relative group">
                <div className="text-4xl font-black text-zinc-800 group-hover:text-white/20 transition-colors duration-300 font-mono mb-4">{step.step}</div>
                <h4 className="text-base font-bold text-white mb-2">{step.title}</h4>
                <p className="text-xs text-zinc-400 leading-relaxed font-semibold">{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Why Choose Ahhar.AI */}
      <section id="why-us" className="py-24 px-6 relative border-t border-white/5 bg-[#000000]/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h3 className="text-xs font-bold tracking-widest text-zinc-500 uppercase mb-3">Why Ahhar.AI</h3>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white">Why Restaurant Owners Choose Us</h2>
            <p className="text-zinc-400 mt-4 text-sm md:text-base font-semibold">Designed exclusively to power high-growth food and beverage establishments.</p>
          </div>

          <motion.div variants={staggerContainer} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto text-left">
            {[
              { title: 'Faster Service', icon: Zap, desc: 'Orders go directly to the kitchen. Cuts table ordering latency by 45%.' },
              { title: 'Higher Revenue', icon: TrendingUp, desc: 'Smart upsell suggestions prompt customers to add appetizers or beverages.' },
              { title: 'AI Insights', icon: Sparkles, desc: 'Predict daily sales trends and optimize ingredient purchases automatically.' },
              { title: 'Better Inventory Control', icon: ClipboardList, desc: 'Prevent food waste and track raw ingredient quantities in real-time.' },
              { title: 'Efficient Kitchen', icon: ChefHat, desc: 'Ditch confusing paper tickets. Modernized digital status board tracking.' },
              { title: 'Faster Billing', icon: Receipt, desc: 'Contactless payments directly from the table. Free up staff instantly.' }
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={idx}
                  variants={fadeInUp}
                  className="bg-zinc-900/10 p-6 rounded-2xl border border-white/5 hover:border-white/20 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h4 className="text-base font-bold text-white mb-2">{card.title}</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed font-semibold">{card.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Interactive Analytics Sandbox */}
      <section className="py-24 px-6 relative border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h3 className="text-xs font-bold tracking-widest text-zinc-500 uppercase mb-3">Analytics Sandbox</h3>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white">Turn Restaurant Data into Growth</h2>
            <p className="text-zinc-400 mt-4 text-sm md:text-base font-semibold">Test our analytics dashboard in real time. Switch metrics to examine how Ahhar compiles metrics.</p>
          </div>

          {/* Metrics switcher */}
          <div className="flex items-center justify-center gap-2 mb-10 bg-zinc-900/60 p-1.5 rounded-xl border border-white/5 max-w-fit mx-auto overflow-x-auto">
            {[
              { id: 'revenue', label: 'Revenue Trends' },
              { id: 'peak', label: 'Peak Hour Sales' },
              { id: 'items', label: 'Best Sellers Share' }
            ].map((btn) => (
              <button
                key={btn.id}
                onClick={() => setAnalyticsMetric(btn.id as any)}
                className={`relative px-4 py-2 rounded-lg text-[10px] uppercase tracking-wider font-bold transition-colors duration-200 cursor-pointer shrink-0 ${
                  analyticsMetric === btn.id
                    ? 'text-black'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {analyticsMetric === btn.id && (
                  <motion.div
                    layoutId="activeAnalyticsTab"
                    className="absolute inset-0 bg-white rounded-lg shadow-[0_0_15px_rgba(255,255,255,0.15)]"
                    style={{ zIndex: 0 }}
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{btn.label}</span>
              </button>
            ))}
          </div>

          {/* Responsive SVG Chart visualizer */}
          <div className="max-w-4xl mx-auto bg-zinc-900/10 p-6 rounded-3xl border border-white/5 relative overflow-hidden min-h-[340px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              {analyticsMetric === 'revenue' && (
                <motion.div
                  key="revenue-chart"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="w-full space-y-4"
                >
                  <div className="flex justify-between items-center mb-2 text-left">
                    <div>
                      <span className="text-[10px] text-zinc-500 font-bold block uppercase tracking-wider">REVENUE GROWTH</span>
                      <h4 className="text-lg font-bold text-white">Weekly sales metrics increased by 18%</h4>
                    </div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-white bg-white/10 px-2 py-1 rounded border border-white/10">Avg: ₹41k/day</span>
                  </div>
                  {/* SVG line chart */}
                  <svg viewBox="0 0 500 200" className="w-full h-48 overflow-visible text-white">
                    <defs>
                      <linearGradient id="chart-glow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.15" />
                        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    {/* Fill */}
                    <path
                      d="M 10 180 Q 80 140 150 160 T 300 80 T 450 40 L 450 180 L 10 180 Z"
                      fill="url(#chart-glow)"
                    />
                    {/* Line */}
                    <path
                      d="M 10 180 Q 80 140 150 160 T 300 80 T 450 40"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    {/* Dots */}
                    <circle cx="150" cy="160" r="4.5" fill="#000000" stroke="#ffffff" strokeWidth="2.5" />
                    <circle cx="300" cy="80" r="4.5" fill="#000000" stroke="#ffffff" strokeWidth="2.5" />
                    <circle cx="450" cy="40" r="4.5" fill="#000000" stroke="#ffffff" strokeWidth="2.5" />
                  </svg>
                  <div className="flex justify-between text-[10px] text-zinc-500 font-bold px-2">
                    <span>MON</span>
                    <span>WED</span>
                    <span>FRI</span>
                    <span>SUN (PEAK)</span>
                  </div>
                </motion.div>
              )}

              {analyticsMetric === 'peak' && (
                <motion.div
                  key="peak-chart"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="w-full space-y-4"
                >
                  <div className="flex justify-between items-center mb-2 text-left">
                    <div>
                      <span className="text-[10px] text-zinc-500 font-bold block uppercase tracking-wider">PEAK HOURS LOG</span>
                      <h4 className="text-lg font-bold text-white">Busy dining periods detected between 8pm and 10pm</h4>
                    </div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-white bg-white/10 px-2 py-1 rounded border border-white/10">120 Orders / Hr Max</span>
                  </div>
                  {/* Peak hours vertical bars */}
                  <div className="h-44 flex items-end justify-between gap-1.5 sm:gap-4 pt-4">
                    {[
                      { hr: '12 PM', val: 30, color: 'bg-zinc-800/60' },
                      { hr: '2 PM', val: 55, color: 'bg-zinc-800/60' },
                      { hr: '4 PM', val: 20, color: 'bg-zinc-800/60' },
                      { hr: '6 PM', val: 65, color: 'bg-zinc-700/60' },
                      { hr: '8 PM', val: 95, color: 'bg-white shadow-[0_0_15px_rgba(255,255,255,0.15)]' },
                      { hr: '10 PM', val: 80, color: 'bg-zinc-200' },
                      { hr: '12 AM', val: 15, color: 'bg-zinc-800/60' }
                    ].map((bar, idx) => (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                        <div className="w-full bg-zinc-950 rounded-t h-32 flex items-end border border-white/5">
                          <motion.div 
                            initial={{ height: 0 }}
                            animate={{ height: `${bar.val}%` }}
                            transition={{ duration: 0.8, ease: "easeOut", delay: idx * 0.05 }}
                            className={`w-full rounded-t transition-all duration-500 ${bar.color}`} 
                          ></motion.div>
                        </div>
                        <span className="text-[10px] text-zinc-500 font-bold">{bar.hr}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {analyticsMetric === 'items' && (
                <motion.div
                  key="items-chart"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="w-full space-y-6 text-left"
                >
                  <div>
                    <span className="text-[10px] text-zinc-500 font-bold block uppercase tracking-wider">CATEGORY SPLITS</span>
                    <h4 className="text-lg font-bold text-white">Butter Chicken continues to lead sales share</h4>
                  </div>
                  
                  {/* Share progress blocks */}
                  <div className="space-y-4">
                    {[
                      { name: 'Main Course (Butter Chicken, Biryanis)', share: 55, revenue: '₹9,009', color: 'bg-white' },
                      { name: 'Appetizers (Paneer Tikka, Kebabs)', share: 25, revenue: '₹4,095', color: 'bg-zinc-400' },
                      { name: 'Beverages & Desserts (Lassi, Gulab Jamun)', share: 20, revenue: '₹3,276', color: 'bg-zinc-600' }
                    ].map((item, idx) => (
                      <div key={idx} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-zinc-300">{item.name}</span>
                          <span className="text-white font-mono">{item.revenue} ({item.share}%)</span>
                        </div>
                        <div className="h-2 bg-zinc-950 rounded-full overflow-hidden border border-white/5">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${item.share}%` }}
                            transition={{ duration: 0.8, ease: "easeOut", delay: idx * 0.1 }}
                            className={`h-full transition-all duration-500 ${item.color}`} 
                          ></motion.div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>


      {/* Pricing Section */}
      <section id="pricing" className="py-24 px-6 relative border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h3 className="text-xs font-bold tracking-widest text-zinc-500 uppercase mb-3">Pricing Plans</h3>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white">Simple, transparent pricing</h2>
            <p className="text-zinc-400 mt-4 text-sm md:text-base font-semibold">Choose the tier that fits your establishment. Save 20% with annual subscription packages.</p>
          </div>

          {/* Pricing Toggle */}
          <div className="flex items-center justify-center gap-3 mb-16">
            <span className={`text-xs font-bold uppercase tracking-wider ${billingPeriod === 'monthly' ? 'text-white' : 'text-zinc-500'}`}>Monthly</span>
            <button
              onClick={() => setBillingPeriod(billingPeriod === 'monthly' ? 'annual' : 'monthly')}
              className="w-12 h-6.5 rounded-full bg-zinc-900 border border-white/10 p-0.5 relative cursor-pointer"
            >
              <motion.div
                layout
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="w-5 h-5 rounded-full bg-white absolute top-0.5"
                style={{ left: billingPeriod === 'annual' ? '24px' : '2px' }}
              />
            </button>
            <span className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${billingPeriod === 'annual' ? 'text-white' : 'text-zinc-500'}`}>
              Annual
              <span className="px-2 py-0.5 rounded bg-white/10 text-white text-[9px] font-extrabold border border-white/20">
                20% OFF
              </span>
            </span>
          </div>

          {/* Pricing cards grid */}
          <motion.div variants={staggerContainer} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-20 items-stretch text-left">
            
            {/* Starter Plan */}
            <motion.div variants={fadeInUp} className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/5 flex flex-col justify-between hover:border-white/20 transition-colors">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Starter</span>
                <div className="flex items-baseline gap-1 mt-4 mb-2">
                  <span className="text-3xl font-black text-white font-mono">
                    ₹{billingPeriod === 'monthly' ? '999' : '799'}
                  </span>
                  <span className="text-xs text-zinc-500">/month</span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed mb-6 font-semibold">Designed for small food stalls or single table test operations.</p>
                
                <hr className="border-white/5 my-6" />

                <ul className="space-y-3.5 text-xs text-zinc-300 font-semibold">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0" /> Up to 3 Tables
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0" /> Basic QR Ordering Menu
                  </li>
                  <li className="flex items-center gap-2.5 text-zinc-600">
                    <XCircle className="w-4 h-4 text-zinc-700 shrink-0" /> Full KDS Panel
                  </li>
                  <li className="flex items-center gap-2.5 text-zinc-600">
                    <XCircle className="w-4 h-4 text-zinc-700 shrink-0" /> Inventory Recipe Mapping
                  </li>
                </ul>
              </div>
              
              <button
                onClick={() => setDemoModalOpen(true)}
                className="w-full mt-8 py-3 rounded-full bg-zinc-950 hover:bg-zinc-900 text-zinc-300 hover:text-white font-bold text-xs uppercase tracking-wider border border-white/5 transition-all cursor-pointer"
              >
                Get Started
              </button>
            </motion.div>

            {/* Professional Plan (Recommended) */}
            <motion.div variants={fadeInUp} className="glass-panel p-6 sm:p-8 rounded-3xl border-2 border-white shadow-[0_0_40px_rgba(255,255,255,0.06)] flex flex-col justify-between relative">
              <span className="absolute -top-3.5 left-1/2 transform -translate-x-1/2 bg-white text-black font-extrabold text-[9px] tracking-widest uppercase px-4 py-1.5 rounded-full shadow-lg">
                RECOMMENDED
              </span>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-white">Professional</span>
                <div className="flex items-baseline gap-1 mt-4 mb-2">
                  <span className="text-3xl font-black text-white font-mono">
                    ₹{billingPeriod === 'monthly' ? '2,999' : '2,399'}
                  </span>
                  <span className="text-xs text-zinc-500">/month</span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed mb-6 font-semibold">Complete operating solution suite for medium restaurants and dining outlets.</p>
                
                <hr className="border-white/5 my-6" />

                <ul className="space-y-3.5 text-xs text-zinc-300 font-semibold">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0" /> Unlimited Tables & QR codes
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0" /> Digital Kitchen Display System (KDS)
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0" /> Recipe Inventory Mapping
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0" /> Smart GST & Live Payment Gateway
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0" /> Basic Business Analytics
                  </li>
                </ul>
              </div>
              
              <button
                onClick={() => setDemoModalOpen(true)}
                className="w-full mt-8 py-3.5 rounded-full bg-white hover:bg-zinc-200 text-black font-bold text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer"
              >
                Start Free Trial
              </button>
            </motion.div>

            {/* Enterprise Plan */}
            <motion.div variants={fadeInUp} className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/5 flex flex-col justify-between hover:border-white/20 transition-colors">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Enterprise</span>
                <div className="flex items-baseline gap-1 mt-4 mb-2">
                  <span className="text-3xl font-black text-white font-mono">Custom</span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed mb-6 font-semibold">Designed for multi-outlet restaurant chains and luxury hotel dining.</p>
                
                <hr className="border-white/5 my-6" />

                <ul className="space-y-3.5 text-xs text-zinc-300 font-semibold">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0" /> Multi-outlet aggregation dashboard
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0" /> Custom integrations with ERP tools
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0" /> Dedicated Account Manager
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0" /> 99.9% Server SLA guarantee
                  </li>
                </ul>
              </div>
              
              <button
                onClick={() => setDemoModalOpen(true)}
                className="w-full mt-8 py-3 rounded-full bg-zinc-950 hover:bg-zinc-900 text-zinc-300 hover:text-white font-bold text-xs uppercase tracking-wider border border-white/5 transition-all cursor-pointer"
              >
                Contact Sales
              </button>
            </motion.div>

          </motion.div>

          {/* Feature Comparison Table */}
          <div className="max-w-4xl mx-auto glass-panel rounded-3xl border border-white/5 overflow-hidden text-left hidden md:block">
            <div className="p-6 bg-zinc-900/40 border-b border-white/5">
              <h4 className="text-xs uppercase font-bold tracking-wider text-white">Feature Comparison Table</h4>
            </div>
            
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-white/5 text-zinc-500 font-bold">
                  <th className="p-4">Feature</th>
                  <th className="p-4 text-center">Starter</th>
                  <th className="p-4 text-center">Professional</th>
                  <th className="p-4 text-center">Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-zinc-300 font-medium">
                {[
                  { name: 'QR Ordering Menu', s: 'Basic', p: 'Advanced Custom', e: 'Custom White-label' },
                  { name: 'Table Limits', s: '3 Tables Max', p: 'Unlimited', e: 'Unlimited' },
                  { name: 'Billing & Payments', s: 'Standard UPI', p: 'Split + GST + Live Gateway', e: 'Multi-Taxes + Custom Gateway' },
                  { name: 'KDS Screens', s: '✕', p: 'Up to 5 Screens', e: 'Unlimited Screens' },
                  { name: 'Inventory & Recipe', s: '✕', p: 'Yes', e: 'Yes (Multi-warehouse)' },
                  { name: 'Dedicated Support', s: '✕', p: 'Email Support', e: '24/7 Phone + SLA' }
                ].map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.01] transition-colors">
                    <td className="p-4 font-semibold text-zinc-200">{row.name}</td>
                    <td className="p-4 text-center text-zinc-500">{row.s}</td>
                    <td className="p-4 text-center text-white font-bold">{row.p}</td>
                    <td className="p-4 text-center text-zinc-400 font-bold">{row.e}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="py-24 px-6 relative border-t border-white/5 bg-[#000000]/50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16 text-left md:text-center">
            <h3 className="text-xs font-bold tracking-widest text-zinc-500 uppercase mb-3">FAQ</h3>
            <h2 className="text-3xl font-extrabold text-white animate-fade-in">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-4 text-left">
            {[
              {
                q: "Do customers need to download a mobile app to scan and order?",
                a: "No downloads required. Customers simply scan the table QR code using their standard iOS or Android camera, which instantly loads the digital menu in their default mobile web browser."
              },
              {
                q: "Does Ahhar.AI integrate with existing kitchen thermal printers?",
                a: "Yes. Our local browser client integrates seamlessly with standard thermal receipt printers (EPSON, Star, etc.) via Bluetooth, USB, or local network IP protocols."
              },
              {
                q: "How does real-time inventory recipe mapping work?",
                a: "You enter recipes inside the Admin panel (e.g. 1 Butter Chicken requires 150g Chicken, 20g Butter, 10ml Cream). When a customer orders and the KDS prepares the item, those raw values are automatically deducted from your inventory stocks."
              },
              {
                q: "Can we manage multiple restaurant outlets from one dashboard?",
                a: "Yes. Our Enterprise tier includes a multi-location aggregator dashboard, allowing you to compare revenue trends, inventory levels, and guest satisfaction ratings across all outlets in real time."
              }
            ].map((faq, idx) => (
              <div
                key={idx}
                className="glass-panel rounded-2xl border border-white/5 overflow-hidden transition-all duration-300"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-5 flex items-center justify-between text-left font-bold text-zinc-200 text-sm hover:text-white transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform ${openFaq === idx ? 'transform rotate-180' : ''}`} />
                </button>
                
                <AnimatePresence>
                  {openFaq === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden border-t border-white/5 bg-[#030712]/50"
                    >
                      <p className="p-5 text-xs text-zinc-400 leading-relaxed font-semibold">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Footer Section */}
      <section className="py-24 px-6 relative border-t border-white/5 overflow-hidden bg-dot-pattern">
        <div className="max-w-5xl mx-auto glass-panel rounded-3xl border border-white/10 p-12 text-center relative overflow-hidden group shadow-[0_0_50px_rgba(255,255,255,0.02)]">
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/[0.02] rounded-full blur-[100px] pointer-events-none -z-10 group-hover:bg-white/[0.03] transition-all"></div>
          
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-white mb-4">
            Ready to Modernize Your Restaurant?
          </h2>
          <p className="text-zinc-400 max-w-xl mx-auto text-sm md:text-base mb-8 leading-relaxed font-semibold">
            Join the next generation of restaurants powered by Ahhar.AI. Reduce waiter workload and increase average ticket size.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
            <button
              onClick={() => setDemoModalOpen(true)}
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white hover:bg-zinc-200 text-black font-bold text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] transition-all cursor-pointer hover:-translate-y-0.5"
            >
              Book Demo
            </button>
            <button
              onClick={() => scrollToSection('pricing')}
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-zinc-950 hover:bg-zinc-900 text-zinc-300 hover:text-white border border-white/5 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#000000] border-t border-white/5 px-6 py-16 text-zinc-600">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 mb-12 text-left">
          
          <div className="col-span-2 md:col-span-1 space-y-4">
            <div className="flex items-center gap-2.5 cursor-pointer group" onClick={() => scrollToSection('home')}>
              <div className="w-8 h-8 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                <img src="/logo.png" alt="Ahhar Logo" className="w-full h-full object-contain mix-blend-screen" />
              </div>
              <div className="text-left">
                <span className="text-xs font-bold text-white leading-none block">Ahhar.AI</span>
                <div className="flex items-center gap-1 mt-1.5">
                  <span className="text-[7px] text-zinc-500 font-bold tracking-wider leading-none uppercase font-mono">by ThinkDiffrent</span>
                  <span className="w-1 h-1 rounded-full bg-zinc-500"></span>
                </div>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-zinc-500 font-semibold">
              Unified operating system powering futuristic restaurants from QR ordering to real-time analytics.
            </p>
          </div>

          <div>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-4">Product</span>
            <ul className="space-y-2.5 text-xs font-semibold">
              <li><button onClick={() => scrollToSection('features')} className="hover:text-zinc-300 transition-colors">Features</button></li>
              <li><button onClick={() => scrollToSection('pricing')} className="hover:text-zinc-300 transition-colors">Pricing</button></li>
              <li><button onClick={() => scrollToSection('product-showcase')} className="hover:text-slate-300 transition-colors font-medium">Documentation</button></li>
            </ul>
          </div>

          <div>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-4">Contact & Legal</span>
            <ul className="space-y-2.5 text-xs font-semibold">
              <li>
                <button 
                  onClick={() => setSupportModalOpen(true)} 
                  className="hover:text-zinc-300 transition-colors cursor-pointer text-left"
                >
                  Contact Support
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setPrivacyModalOpen(true)} 
                  className="hover:text-zinc-300 transition-colors cursor-pointer text-left"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setTermsModalOpen(true)} 
                  className="hover:text-zinc-300 transition-colors cursor-pointer text-left"
                >
                  Terms of Service
                </button>
              </li>
            </ul>
          </div>

          <div>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-4">Social Links</span>
            <ul className="space-y-2.5 text-xs font-semibold">
              <li><a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-300 transition-colors">LinkedIn</a></li>
              <li><a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-300 transition-colors">Instagram</a></li>
              <li><a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-300 transition-colors">Twitter (X)</a></li>
            </ul>
          </div>

        </div>

        <div className="max-w-7xl mx-auto pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold">
          <span>&copy; 2026 Ahhar.AI by ThinkDiffrent. All rights reserved.</span>
          <div className="flex items-center gap-1">
            Made with <Heart className="w-3.5 h-3.5 text-white fill-current" /> for modern hospitality.
          </div>
        </div>
      </footer>

      {/* Demo Booking Modal */}
      <AnimatePresence>
        {demoModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDemoModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            ></motion.div>

            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-md glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 relative z-10 shadow-2xl overflow-hidden text-left"
            >
              <button
                onClick={() => setDemoModalOpen(false)}
                className="absolute top-5 right-5 text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mb-6 col-span-2">
                <h3 className="text-xl font-bold text-white">Book a Product Tour</h3>
                <p className="text-xs text-zinc-400 mt-1 font-semibold">Get custom integration metrics and check compatibility for your establishment.</p>
              </div>

              {demoFormSubmitted ? (
                <div className="py-12 flex flex-col items-center justify-center text-center gap-4 animate-fade-in">
                  <div className="w-12 h-12 rounded-full bg-white/10 border border-white/30 flex items-center justify-center text-white animate-bounce">
                    <Check className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-white">Tour Scheduled!</h4>
                  <p className="text-xs text-zinc-400">Our team is preparing your custom setup report.</p>
                </div>
              ) : (
                <form onSubmit={handleDemoSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-1.5">Restaurant Name</label>
                    <input
                      type="text"
                      required
                      value={bookingRestaurant}
                      onChange={(e) => setBookingRestaurant(e.target.value)}
                      placeholder="e.g. Spice Palace"
                      className="w-full px-4 py-2.5 rounded-lg text-xs glass-input text-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-1.5">Contact Email</label>
                    <input
                      type="email"
                      required
                      value={bookingEmail}
                      onChange={(e) => setBookingEmail(e.target.value)}
                      placeholder="owner@example.com"
                      className="w-full px-4 py-2.5 rounded-lg text-xs glass-input text-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-1.5">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={bookingPhone}
                      onChange={(e) => setBookingPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-4 py-2.5 rounded-lg text-xs glass-input text-white font-semibold"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-lg bg-white hover:bg-zinc-200 text-black font-bold text-xs uppercase tracking-wider shadow-md transition-colors cursor-pointer mt-4"
                  >
                    Confirm My Booking
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Privacy Policy Modal */}
      <AnimatePresence>
        {privacyModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPrivacyModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            ></motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-lg glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 relative z-10 shadow-2xl text-left max-h-[85vh] overflow-y-auto"
            >
              <button
                onClick={() => setPrivacyModalOpen(false)}
                className="absolute top-5 right-5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mb-6">
                <h3 className="text-xl font-bold text-white">Privacy Policy</h3>
                <p className="text-[10px] text-zinc-500 mt-1 uppercase font-bold tracking-widest font-mono">Last updated: June 11, 2026</p>
              </div>

              <div className="space-y-4 text-xs text-zinc-400 leading-relaxed font-semibold">
                <section>
                  <h4 className="text-sm font-bold text-white mb-1">1. Information We Collect</h4>
                  <p>
                    We collect restaurant operational data, including table details, KDS queues, inventory items, and dynamic transaction logs, solely to fulfill operations inside the Ahhar.AI ecosystem.
                  </p>
                </section>
                <section>
                  <h4 className="text-sm font-bold text-white mb-1">2. Data Usage & Analytics</h4>
                  <p>
                    Collected details are compiled inside your private workspace. We compute weekly analytics, sales breakdowns, low stock indicators, and predictive warnings. No business metrics are shared publicly.
                  </p>
                </section>
                <section>
                  <h4 className="text-sm font-bold text-white mb-1">3. Diner Ordering Protection</h4>
                  <p>
                    Diners scanning table QR codes browse menus anonymously. Fulfilling UPI checkout orders does not track personal identifying tags beyond transaction verification requirements.
                  </p>
                </section>
                <section>
                  <h4 className="text-sm font-bold text-white mb-1">4. Storage Security</h4>
                  <p>
                    All database keys and table logs are locked behind enterprise-level encryption keys. Backups are scheduled automatically to prevent data corruption.
                  </p>
                </section>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Terms of Service Modal */}
      <AnimatePresence>
        {termsModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setTermsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            ></motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-lg glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 relative z-10 shadow-2xl text-left max-h-[85vh] overflow-y-auto"
            >
              <button
                onClick={() => setTermsModalOpen(false)}
                className="absolute top-5 right-5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mb-6">
                <h3 className="text-xl font-bold text-white">Terms of Service</h3>
                <p className="text-[10px] text-zinc-500 mt-1 uppercase font-bold tracking-widest font-mono">Last updated: June 11, 2026</p>
              </div>

              <div className="space-y-4 text-xs text-zinc-400 leading-relaxed font-semibold">
                <section>
                  <h4 className="text-sm font-bold text-white mb-1">1. Scope of Subscription</h4>
                  <p>
                    Ahhar.AI grants you a limited, non-exclusive license to operate restaurant dashboards, configure table QR codes and access the Kitchen Display System.
                  </p>
                </section>
                <section>
                  <h4 className="text-sm font-bold text-white mb-1">2. Table QR & Order Fulfillments</h4>
                  <p>
                    You are responsible for table layout validity and printing accuracy. Diners use standard browser cameras to place orders. Ahhar is not liable for device-specific hardware malfunctions.
                  </p>
                </section>
                <section>
                  <h4 className="text-sm font-bold text-white mb-1">3. Merchant Payments & UPI GST</h4>
                  <p>
                    Billing records compute dynamic CGST/SGST total parameters. Merchant settlement operations are handled in compliance with UPI standards, subject to active gateway policies.
                  </p>
                </section>
                <section>
                  <h4 className="text-sm font-bold text-white mb-1">4. Subscription Tiers</h4>
                  <p>
                    Capacity limits (e.g. up to 3 tables for Starter) are strictly enforced by the system. Operational overages require immediate plan level upgrades.
                  </p>
                </section>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Contact Support Modal */}
      <AnimatePresence>
        {supportModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSupportModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            ></motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-md glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 relative z-10 shadow-2xl overflow-hidden text-left"
            >
              <button
                onClick={() => setSupportModalOpen(false)}
                className="absolute top-5 right-5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mb-6">
                <h3 className="text-xl font-bold text-white">Contact Support</h3>
                <p className="text-xs text-zinc-400 mt-1 font-semibold">Our operational support desk averages responses under 15 minutes.</p>
              </div>

              {supportFormSubmitted ? (
                <div className="py-12 flex flex-col items-center justify-center text-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-white/10 border border-white/30 flex items-center justify-center text-white animate-bounce">
                    <Check className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-white">Support Ticket Filed!</h4>
                  <p className="text-xs text-zinc-400">A support manager will contact you at your email address.</p>
                </div>
              ) : (
                <form
                  onSubmit={handleSupportSubmit}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-1.5">Contact Email</label>
                    <input
                      type="email"
                      required
                      value={supportEmail}
                      onChange={(e) => setSupportEmail(e.target.value)}
                      placeholder="e.g. manager@restaurant.com"
                      className="w-full px-4 py-2.5 rounded-lg text-xs glass-input text-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-1.5">Issue Topic</label>
                    <select
                      required
                      value={supportTopic}
                      onChange={(e) => setSupportTopic(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg text-xs glass-input text-zinc-300 font-semibold bg-black"
                    >
                      <option value="billing">Billing & Subscription</option>
                      <option value="hardware">Hardware / Printer Setup</option>
                      <option value="qr">Table QR Code Generation</option>
                      <option value="other">Other Operational Query</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-1.5">Description</label>
                    <textarea
                      required
                      rows={3}
                      value={supportDesc}
                      onChange={(e) => setSupportDesc(e.target.value)}
                      placeholder="Describe the issue you're facing..."
                      className="w-full px-4 py-2.5 rounded-lg text-xs glass-input text-white font-semibold resize-none"
                    ></textarea>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-lg bg-white hover:bg-zinc-200 text-black font-bold text-xs uppercase tracking-wider shadow-md transition-colors cursor-pointer mt-4"
                  >
                    Submit Support Request
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

// Custom ShoppingCartIcon placeholder for Tailwind clean styling inside timelines
function ShoppingCartIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="8" cy="21" r="1" />
      <circle cx="19" cy="21" r="1" />
      <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
    </svg>
  );
}

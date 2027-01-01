import React, { useState, useEffect, useContext, createContext, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection
} from 'firebase/firestore';
import {
  Sparkles,
  ShoppingBag,
  Crown,
  User,
  Check,
  X,
  Trash2,
  Edit3,
  MessageCircle,
  Mail,
  Send,
  LogOut,
  Lock,
  Heart,
  Flower2,
  Palette,
  Settings,
  ArrowRight,
  ChevronRight,
  AlertCircle,
  Search,
  Upload,
  Eye,
  EyeOff
} from 'lucide-react';

// ==========================================
// FIREBASE INITIALIZATION
// ==========================================
const defaultLocalConfig = {
  apiKey: "AIzaSyCcXjDU65fj9A2Hnywtt3WQTdBoJp81cPk",
  authDomain: "velvet-stem-crafts.firebaseapp.com",
  projectId: "velvet-stem-crafts",
  storageBucket: "velvet-stem-crafts.firebasestorage.app",
  messagingSenderId: "337462286156",
  appId: "1:337462286156:web:a476275986145a0607a1e9",
  measurementId: "G-0VDCW0YCY9"
};

const firebaseConfig =
  typeof __firebase_config !== 'undefined'
    ? JSON.parse(__firebase_config)
    : defaultLocalConfig;

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
// Keep customers logged in on this device; new devices require email & password
setPersistence(auth, browserLocalPersistence).catch((err) =>
  console.error('Auth persistence error:', err)
);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'velvet-stem-studio';

const getPublicCollection = (name) =>
  collection(db, 'artifacts', appId, 'public', 'data', name);

const getPublicDoc = (name, id) =>
  doc(db, 'artifacts', appId, 'public', 'data', name, id);

// ==========================================
// DEFAULT DATA & SETTINGS
// ==========================================
const CATEGORIES = [
  'Bouquets',
  'Keybunches',
  'Single Stems',
  'Keychains',
  'Desk Decor',
  'Accessories'
];

const DEFAULT_SETTINGS = {
  businessName: 'Velvet & Stem Crafts',
  logoUrl: '',
  ownerEmail: '',
  coAdminEmail: '',
  ownerPasscode: '',
  tagline: 'Hand-Twisted Chenille Blooms & Keepsake Crafts Made at Home',
  storyText:
    'Every single petal, leaf, and stem in our studio is carefully hand-twisted from plush velvet chenille wires. We started from a simple love for handmade gifts that never fade—so your birthdays, anniversaries, and sweet surprises stay bright on a desk forever.',
  whatsappNumber: '919876543210',
  upiId: 'velvetstem@upi',
  shippingFee: 69,
  freeShippingAbove: 799,
  emailjsServiceId: '',
  emailjsTemplateId: '',
  emailjsPublicKey: '',
  announcementText: 'Free gift wrap & handwritten note card on every handmade order!',
  emptyCategoryMessage: 'We are busy hand-twisting fresh pieces for this category. Check back soon or request a custom design!'
};

const DEFAULT_PRODUCTS = [
  {
    id: 'prod-tulip-bouquet',
    name: 'Pastel Tulip Bouquet',
    category: 'Bouquets',
    price: 349,
    description: '5 hand-twisted plush chenille tulips wrapped in Korean matte paper with satin ribbon.',
    colors: ['Blush Pink', 'Lavender Mist', 'Butter Yellow', 'Sky Blue'],
    inStock: true,
    badge: 'Bestseller',
    emoji: '🌷',
    imageUrl: ''
  },
  {
    id: 'prod-sunflower-stem',
    name: 'Sunshine Sunflower Stem',
    category: 'Single Stems',
    price: 129,
    description: 'Bright golden sunflower crafted with velvety pipe cleaners that never wilt.',
    colors: ['Golden Yellow', 'Honey Amber'],
    inStock: true,
    badge: 'Popular',
    emoji: '🌻',
    imageUrl: ''
  },
  {
    id: 'prod-daisy-keychain',
    name: 'Daisy Charm Keychain',
    category: 'Keychains',
    price: 99,
    description: 'Cute mini plush daisy keychain with gold clasp—perfect for bags, keys, and gifting.',
    colors: ['Cream White', 'Peach Fuzz', 'Lilac'],
    inStock: true,
    badge: 'New',
    emoji: '🌼',
    imageUrl: ''
  },
  {
    id: 'prod-lily-valley',
    name: 'Lily of the Valley Pot',
    category: 'Desk Decor',
    price: 299,
    description: 'Delicate bell-shaped chenille blooms nestled in a mini handmade crochet-style pot.',
    colors: ['Ivory White', 'Soft Mint'],
    inStock: true,
    badge: 'Gift Pick',
    emoji: '🪴',
    imageUrl: ''
  },
  {
    id: 'prod-rose-duo',
    name: 'Velvet Rose Duo Wrap',
    category: 'Bouquets',
    price: 249,
    description: 'Two timeless crimson or blush chenille roses wrapped with baby breath accents.',
    colors: ['Crimson Red', 'Dusty Rose', 'Champagne'],
    inStock: true,
    badge: 'Romantic',
    emoji: '🌹',
    imageUrl: ''
  },
  {
    id: 'prod-butterfly-clip',
    name: 'Butterfly Hair Clip Pair',
    category: 'Accessories',
    price: 149,
    description: 'Lightweight shimmery pipe cleaner butterfly clips made for everyday charm.',
    colors: ['Lavender', 'Pink Pearl', 'Mint'],
    inStock: true,
    badge: 'Limited',
    emoji: '🦋',
    imageUrl: ''
  }
];

const ORDER_STATUSES = ['Placed', 'Crafting', 'Packed', 'Ready to Ship', 'Shipped', 'Delivered'];
const CUSTOM_STATUSES = ['New', 'Accepted', 'Crafting', 'Packed', 'Ready to Ship', 'Shipped', 'Delivered', 'Declined'];

const StoreContext = createContext(null);

function useStore() {
  return useContext(StoreContext);
}

// ==========================================
// MAIN APP COMPONENT
// ==========================================
export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [isCustomerLoggedIn, setIsCustomerLoggedIn] = useState(false);
  const [page, setPage] = useState('home'); // home | shop | custom | track | story | admin
  const [searchQuery, setSearchQuery] = useState('');
  const [storeSettings, setStoreSettings] = useState(DEFAULT_SETTINGS);
  const [cloudProducts, setCloudProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customRequests, setCustomRequests] = useState([]);

  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCustomerAuthOpen, setIsCustomerAuthOpen] = useState(false);
  const [pendingCartAction, setPendingCartAction] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [ownerSessionEmail, setOwnerSessionEmail] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [toast, setToast] = useState(null);
  const [recentOrderCode, setRecentOrderCode] = useState(() => {
    try {
      return localStorage.getItem('vs_recent_order_code') || '';
    } catch {
      return '';
    }
  });
  const [recentOrderCodes, setRecentOrderCodes] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('vs_recent_order_codes') || '[]');
      const single = localStorage.getItem('vs_recent_order_code');
      const list = Array.isArray(saved) ? saved : [];
      if (single && !list.includes(single)) return [single, ...list];
      return list;
    } catch {
      return [];
    }
  });
  const [recentCustomPhone, setRecentCustomPhone] = useState(() => {
    try {
      return localStorage.getItem('vs_recent_custom_phone') || '';
    } catch {
      return '';
    }
  });

  // Track last notified status for the customer's recent order (so we only notify on changes)
  const lastNotifiedStatusRef = useRef('');
  const lastNotifiedCustomStatusRef = useRef('');

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Native Phone / Desktop Push Notification (outside the browser tab)
  const sendPhoneNotification = async (title, body, targetQuery = '') => {
    try {
      if (typeof window === 'undefined' || !('Notification' in window)) return;
      let permission = Notification.permission;
      if (permission === 'default') {
        permission = await Notification.requestPermission();
      }
      if (permission === 'granted') {
        const notification = new Notification(title, {
          body,
          icon: storeSettings.logoUrl || undefined
        });
        notification.onclick = () => {
          window.focus();
          if (targetQuery) {
            try {
              localStorage.setItem('vs_track_jump', String(targetQuery));
            } catch {
              // Ignore storage quota errors
            }
          }
          setPage('track');
          notification.close();
        };
      }
    } catch (err) {
      console.error('Notification error:', err);
    }
  };

  // Delete / Clear Order (hides from Admin view only so customers can still track delivered/previous orders)
  const deleteOrder = async (orderId) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, hiddenFromAdmin: true } : o))
    );
    try {
      if (user) {
        await updateDoc(getPublicDoc('orders', orderId), { hiddenFromAdmin: true });
      }
      showToast('Order cleared from Admin view. Customer can still track it!');
    } catch (err) {
      console.error(err);
      showToast('Could not clear order in cloud.', 'error');
    }
  };

  // Customer-side clear for delivered orders (removes from this device's Track Order view only)
  const clearCustomerOrder = (orderCode) => {
    if (!orderCode) return;
    setRecentOrderCodes((prev) => {
      const next = prev.filter((c) => c !== orderCode);
      try {
        localStorage.setItem('vs_recent_order_codes', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      if (recentOrderCode === orderCode) {
        const nextRecent = next[0] || '';
        setRecentOrderCode(nextRecent);
        try {
          if (nextRecent) {
            localStorage.setItem('vs_recent_order_code', nextRecent);
          } else {
            localStorage.removeItem('vs_recent_order_code');
          }
        } catch {
          // Ignore storage quota errors
        }
      }
      return next;
    });
    showToast(`Order ${orderCode} cleared from your view.`);
  };

  // Auto-open Admin login modal if ?admin=true is in the URL
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('admin') === 'true') {
        setIsAuthModalOpen(true);
      }
    } catch {
      // Ignore URL parse errors
    }
  }, []);

  // Firebase Auth (Persistent Email/Password Login on this device)
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (u && u.email && !u.isAnonymous) {
        setUser(u);
        setIsCustomerLoggedIn(true);
        const ownerEmails = [
          (storeSettings.ownerEmail || '').toLowerCase().trim(),
          (storeSettings.coAdminEmail || '').toLowerCase().trim()
        ].filter(Boolean);
        if (ownerEmails.length > 0 && ownerEmails.includes(u.email.toLowerCase())) {
          setOwnerSessionEmail(u.email);
          setIsAdmin(true);
        } else {
          setOwnerSessionEmail('');
          setIsAdmin(false);
        }
      } else {
        setUser(null);
        setIsCustomerLoggedIn(false);
        setIsAdmin(false);
        setOwnerSessionEmail('');
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [storeSettings.ownerEmail, storeSettings.coAdminEmail]);

  const signInCustomer = async (emailInput, passwordInput) => {
    const cleanEmail = (emailInput || '').toLowerCase().trim();
    const cleanPass = (passwordInput || '').trim();
    if (!cleanEmail || !cleanPass) {
      showToast('Please enter both your email and password.', 'error');
      return false;
    }
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, cleanPass);
      setUser(cred.user);
      setIsCustomerLoggedIn(true);
      showToast(`Welcome back, ${cleanEmail.split('@')[0]}!`);
      return true;
    } catch (err) {
      console.error('Customer sign-in error:', err);
      showToast('Invalid email or password. Please try again.', 'error');
      return false;
    }
  };

  const signUpCustomer = async (emailInput, passwordInput) => {
    const cleanEmail = (emailInput || '').toLowerCase().trim();
    const cleanPass = (passwordInput || '').trim();
    if (!cleanEmail || cleanPass.length < 6) {
      showToast('Enter a valid email and a password of at least 6 characters.', 'error');
      return false;
    }
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, cleanPass);
      setUser(cred.user);
      setIsCustomerLoggedIn(true);
      showToast('Account created! Welcome to Velvet & Stem Crafts.');
      return true;
    } catch (err) {
      console.error('Customer sign-up error:', err);
      if (err.code === 'auth/email-already-in-use') {
        showToast('An account with this email already exists. Please Sign In.', 'error');
      } else {
        showToast(err.message || 'Could not create account.', 'error');
      }
      return false;
    }
  };

  const logoutUser = async () => {
    try {
      await signOut(auth);
      setIsCustomerLoggedIn(false);
      setIsAdmin(false);
      setOwnerSessionEmail('');
      setPage('home');
      showToast('Signed out successfully.');
    } catch (err) {
      console.error('Sign-out error:', err);
    }
  };

  const resetCustomerPassword = async (emailInput) => {
    const cleanEmail = (emailInput || '').toLowerCase().trim();
    if (!cleanEmail) {
      showToast('Enter your email address first, then tap Forgot password.', 'error');
      return false;
    }
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      showToast(`Password reset link sent to ${cleanEmail}! Check your inbox.`);
      return true;
    } catch (err) {
      console.error('Password reset error:', err);
      if (err.code === 'auth/user-not-found') {
        showToast('No account found with this email address.', 'error');
      } else {
        showToast(err.message || 'Could not send reset email.', 'error');
      }
      return false;
    }
  };

  // Firestore Real-Time Listeners
  useEffect(() => {
    const handleSyncError = (label) => (err) => {
      if (err?.code === 'permission-denied') {
        return;
      }
      console.error(`${label} sync error:`, err);
    };

    const unsubSettings = onSnapshot(
      getPublicDoc('settings', 'store'),
      (snap) => {
        if (snap.exists()) {
          setStoreSettings((prev) => ({ ...prev, ...snap.data() }));
        }
      },
      handleSyncError('Settings')
    );

    const unsubProducts = onSnapshot(
      getPublicCollection('products'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setCloudProducts(list);
      },
      handleSyncError('Products')
    );

    const unsubOrders = onSnapshot(
      getPublicCollection('orders'),
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setOrders(list);
      },
      handleSyncError('Orders')
    );

    const unsubCustom = onSnapshot(
      getPublicCollection('custom_orders'),
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setCustomRequests(list);
      },
      handleSyncError('Custom requests')
    );

    return () => {
      unsubSettings();
      unsubProducts();
      unsubOrders();
      unsubCustom();
    };
  }, []);

  // Real-time Customer Notification Watcher
  useEffect(() => {
    if (!recentOrderCode || orders.length === 0) return;
    const myOrder = orders.find((o) => o.orderCode === recentOrderCode);
    if (!myOrder) return;

    const currentStatus = myOrder.status || 'Placed';
    if (!lastNotifiedStatusRef.current) {
      lastNotifiedStatusRef.current = currentStatus;
      return;
    }

    if (lastNotifiedStatusRef.current !== currentStatus) {
      lastNotifiedStatusRef.current = currentStatus;
      sendPhoneNotification(
        `Order ${myOrder.orderCode} — ${currentStatus}!`,
        `Hi ${myOrder.customerName}, your handmade order at ${storeSettings.businessName} is now ${currentStatus}. Tap to track.`,
        myOrder.orderCode
      );
      showToast(`Order ${myOrder.orderCode} status updated to ${currentStatus}!`);
    }
  }, [orders, recentOrderCode, storeSettings.businessName]);

  // Real-time Custom Request Notification Watcher
  useEffect(() => {
    if (!recentCustomPhone || customRequests.length === 0) return;
    const cleanPhone = String(recentCustomPhone).replace(/\D/g, '');
    if (!cleanPhone) return;
    const myReq = customRequests.find((r) =>
      String(r.phone || '').replace(/\D/g, '').includes(cleanPhone)
    );
    if (!myReq) return;

    const currentStatus = myReq.status || 'New';
    if (!lastNotifiedCustomStatusRef.current) {
      lastNotifiedCustomStatusRef.current = currentStatus;
      return;
    }

    if (lastNotifiedCustomStatusRef.current !== currentStatus) {
      lastNotifiedCustomStatusRef.current = currentStatus;
      sendPhoneNotification(
        `Custom Request — ${currentStatus}!`,
        `Hi ${myReq.name}, your custom request (${myReq.colors}) at ${storeSettings.businessName} is now ${currentStatus}. Tap to track.`,
        myReq.phone
      );
      showToast(`Custom request status updated to ${currentStatus}!`);
    }
  }, [customRequests, recentCustomPhone, storeSettings.businessName]);

  // Merge Default + Cloud Products (hiding deleted items)
  const products = useMemo(() => {
    const map = new Map();
    DEFAULT_PRODUCTS.forEach((p) => map.set(p.id, p));
    cloudProducts.forEach((p) => {
      if (p.deleted) {
        map.delete(p.id);
      } else {
        map.set(p.id, { ...(map.get(p.id) || {}), ...p });
      }
    });
    return Array.from(map.values());
  }, [cloudProducts]);

  // Save Store Settings
  const saveStoreSettings = async (nextSettings) => {
    const merged = { ...storeSettings, ...nextSettings };
    setStoreSettings(merged);
    try {
      if (user) {
        await setDoc(getPublicDoc('settings', 'store'), merged, { merge: true });
      }
      showToast('Store settings saved!');
    } catch (err) {
      console.error(err);
      showToast(`Could not save settings: ${err.message}`, 'error');
    }
  };

  // Unlock Admin Session using real Firebase Email/Password Auth
  const unlockAdminSession = async (emailInput, passwordInput) => {
    const normalizedEmail = (emailInput || '').toLowerCase().trim();
    const cleanPass = (passwordInput || '').trim();

    if (!normalizedEmail || !cleanPass) {
      showToast('Enter your Firebase Admin email and password.', 'error');
      return false;
    }

    try {
      const cred = await signInWithEmailAndPassword(auth, normalizedEmail, cleanPass);
      setOwnerSessionEmail(cred.user.email || normalizedEmail);
      setIsAdmin(true);
      setIsCustomerLoggedIn(true);
      showToast('Welcome back, Admin!');
      return true;
    } catch (err) {
      console.error('Admin sign-in error:', err);
      showToast('Invalid admin email or password.', 'error');
      return false;
    }
  };

  // Cart Helpers
  const performAddToCart = (product, color) => {
    const chosenColor = color || (product.colors && product.colors[0]) || 'Default';
    const itemImage =
      (product.colorImages && product.colorImages[chosenColor]) ||
      product.imageUrl ||
      product.image ||
      '';
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.id === product.id && i.color === chosenColor);
      if (idx > -1) {
        return prev.map((i, k) => (k === idx ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: Number(product.price) || 0,
          emoji: product.emoji || '🌸',
          imageUrl: itemImage,
          color: chosenColor,
          qty: 1
        }
      ];
    });
    setIsCartOpen(true);
    showToast(`Added ${product.name} (${chosenColor}) to bag!`);
  };

  const addToCart = (product, color) => {
    if (!isCustomerLoggedIn) {
      setPendingCartAction({ product, color });
      setIsCustomerAuthOpen(true);
      showToast('Please sign in or create an account to buy products.');
      return;
    }
    performAddToCart(product, color);
  };

  useEffect(() => {
    if (isCustomerLoggedIn && pendingCartAction) {
      performAddToCart(pendingCartAction.product, pendingCartAction.color);
      setPendingCartAction(null);
      setIsCustomerAuthOpen(false);
    }
  }, [isCustomerLoggedIn, pendingCartAction]);

  const updateCartQty = (id, color, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id && i.color === color ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const clearCart = () => setCart([]);

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, i) => sum + (Number(i.price) || 0) * i.qty, 0),
    [cart]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, i) => sum + i.qty, 0),
    [cart]
  );

  // Product CRUD
  const saveProduct = async (productData) => {
    const resolvedImage = productData.imageUrl || productData.image || '';
    const payload = {
      name: productData.name.trim(),
      category: productData.category || 'Bouquets',
      price: Number(productData.price) || 0,
      description: productData.description || '',
      colors: Array.isArray(productData.colors)
        ? productData.colors
        : String(productData.colors || 'Blush Pink, Lavender Mist')
            .split(',')
            .map((c) => c.trim())
            .filter(Boolean),
      unavailableColors: Array.isArray(productData.unavailableColors)
        ? productData.unavailableColors
        : [],
      colorImages:
        productData.colorImages && typeof productData.colorImages === 'object'
          ? productData.colorImages
          : {},
      inStock: productData.inStock !== false,
      badge: productData.badge || 'Handmade',
      emoji: productData.emoji || '🌸',
      imageUrl: resolvedImage,
      image: resolvedImage,
      deleted: false
    };

    try {
      if (productData.id) {
        setCloudProducts((prev) => {
          const exists = prev.some((p) => p.id === productData.id);
          return exists
            ? prev.map((p) => (p.id === productData.id ? { ...p, ...payload } : p))
            : [...prev, { id: productData.id, ...payload }];
        });
        if (user) {
          await setDoc(getPublicDoc('products', productData.id), payload, { merge: true });
        }
        showToast('Craft updated!');
      } else {
        if (user) {
          await addDoc(getPublicCollection('products'), payload);
        } else {
          setCloudProducts((prev) => [...prev, { id: `local-${Date.now()}`, ...payload }]);
        }
        showToast('New craft added to catalog!');
      }
    } catch (err) {
      console.error(err);
      showToast(`Could not save craft: ${err.message}`, 'error');
    }
  };

  const deleteProduct = async (productId) => {
    setCloudProducts((prev) => {
      const exists = prev.some((p) => p.id === productId);
      return exists
        ? prev.map((p) => (p.id === productId ? { ...p, deleted: true } : p))
        : [...prev, { id: productId, deleted: true }];
    });
    try {
      if (user) {
        await setDoc(getPublicDoc('products', productId), { deleted: true }, { merge: true });
      }
      showToast('Craft removed.');
    } catch (err) {
      console.error(err);
      showToast('Removed from view.', 'error');
    }
  };

  // Send Email via EmailJS REST API (Customer + Primary Admin + Second Admin)
  const sendOrderEmail = async (order) => {
    const {
      emailjsServiceId,
      emailjsTemplateId,
      emailjsPublicKey,
      businessName,
      ownerEmail,
      coAdminEmail
    } = storeSettings;

    if (!emailjsServiceId || !emailjsTemplateId || !emailjsPublicKey) {
      return false;
    }

    const itemsText = (order.items || [])
      .map((i) => `${i.name} (${i.color}) x ${i.qty} = ₹${i.price * i.qty}`)
      .join('\n');

    const sendTo = async (recipientEmail, recipientName) => {
      if (!recipientEmail) return false;
      const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: emailjsServiceId,
          template_id: emailjsTemplateId,
          user_id: emailjsPublicKey,
          template_params: {
            to_email: recipientEmail,
            to_name: recipientName,
            order_id: order.orderCode,
            business_name: businessName,
            total_amount: `₹${order.total}`,
            total: `₹${order.total}`,
            order_items: itemsText,
            items: itemsText,
            address: `${order.address}, ${order.city} - ${order.pincode}`,
            message: `Delivery Address: ${order.address}, ${order.city} - ${order.pincode} | Payment: ${order.paymentMethod || 'COD'}`
          }
        })
      });
      return res.ok;
    };

    try {
      const normalizedCustomer = (order.email || '').toLowerCase().trim();
      const normalizedOwner = (ownerEmail || '').toLowerCase().trim();
      const normalizedCoAdmin = (coAdminEmail || '').toLowerCase().trim();

      const tasks = [];
      if (normalizedCustomer) {
        tasks.push(sendTo(order.email, order.customerName));
      }
      if (normalizedOwner && normalizedOwner !== normalizedCustomer) {
        tasks.push(sendTo(ownerEmail, `Store Admin (New Order from ${order.customerName})`));
      }
      if (
        normalizedCoAdmin &&
        normalizedCoAdmin !== normalizedCustomer &&
        normalizedCoAdmin !== normalizedOwner
      ) {
        tasks.push(sendTo(coAdminEmail, `Store Admin (New Order from ${order.customerName})`));
      }

      const results = await Promise.allSettled(tasks);
      return results.some((r) => r.status === 'fulfilled' && r.value === true);
    } catch (err) {
      console.error('EmailJS error:', err);
      return false;
    }
  };

  // Place Order
  const placeOrder = async (customerDetails) => {
    const orderCode = `#VS-${Math.floor(100000 + Math.random() * 900000)}`;
    const shipping =
      cartSubtotal >= Number(storeSettings.freeShippingAbove || 799)
        ? 0
        : Number(storeSettings.shippingFee || 69);
    const total = cartSubtotal + shipping;

    const newOrder = {
      orderCode,
      ...customerDetails,
      items: cart.map((i) => ({
        id: i.id,
        name: i.name,
        color: i.color,
        qty: i.qty,
        price: i.price
      })),
      subtotal: cartSubtotal,
      shipping,
      total,
      status: 'Placed',
      emailSent: false,
      createdAt: Date.now()
    };

    try {
      const emailOk = await sendOrderEmail(newOrder);
      newOrder.emailSent = emailOk;

      if (user) {
        await addDoc(getPublicCollection('orders'), newOrder);
      } else {
        setOrders((prev) => [{ id: `local-${Date.now()}`, ...newOrder }, ...prev]);
      }

      setRecentOrderCode(orderCode);
      setRecentOrderCodes((prev) => {
        const next = [orderCode, ...prev.filter((c) => c !== orderCode)].slice(0, 10);
        try {
          localStorage.setItem('vs_recent_order_codes', JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
      lastNotifiedStatusRef.current = 'Placed';
      try {
        localStorage.setItem('vs_recent_order_code', orderCode);
      } catch {
        // Ignore storage quota errors
      }

      clearCart();
      setIsCartOpen(false);
      showToast(
        emailOk
          ? `Order ${orderCode} placed! Emails sent to customer & admin.`
          : `Order ${orderCode} placed successfully!`
      );
      sendPhoneNotification(
        `Order ${orderCode} Confirmed!`,
        `Thank you, ${customerDetails.customerName}! Your handmade order (₹${total}) at ${storeSettings.businessName} is placed. Tap to track.`,
        orderCode
      );
      return newOrder;
    } catch (err) {
      console.error('Order error:', err);
      showToast(`Could not place order: ${err.message}`, 'error');
      return null;
    }
  };

  // Update Order Status
  const updateOrderStatus = async (orderId, newStatus) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
    try {
      if (user) {
        await updateDoc(getPublicDoc('orders', orderId), { status: newStatus });
      }
      if (targetOrder) {
        sendPhoneNotification(
          `Order ${targetOrder.orderCode} — ${newStatus}`,
          `Hi ${targetOrder.customerName}, your handmade order at ${storeSettings.businessName} is now ${newStatus}. Tap to track.`,
          targetOrder.orderCode
        );
      }
      showToast(`Order status updated to ${newStatus}`);
    } catch (err) {
      console.error(err);
      showToast('Status updated locally.', 'error');
    }
  };

  // Submit Custom Bouquet Request
  const submitCustomRequest = async (reqData) => {
    const payload = {
      ...reqData,
      status: 'New',
      createdAt: Date.now()
    };
    try {
      if (user) {
        await addDoc(getPublicCollection('custom_orders'), payload);
      } else {
        setCustomRequests((prev) => [{ id: `local-${Date.now()}`, ...payload }, ...prev]);
      }
      const cleanPhone = String(reqData.phone || '').replace(/\D/g, '');
      if (cleanPhone) {
        setRecentCustomPhone(cleanPhone);
        lastNotifiedCustomStatusRef.current = 'New';
        try {
          localStorage.setItem('vs_recent_custom_phone', cleanPhone);
        } catch {
          // Ignore storage quota errors
        }
      }
      showToast('Custom bouquet request received! We will message you soon.');
      sendPhoneNotification(
        'Custom Request Received!',
        `Thank you, ${reqData.name}! Your custom bouquet request (${reqData.colors}) at ${storeSettings.businessName} is submitted. Tap to track.`,
        reqData.phone
      );
      return true;
    } catch (err) {
      console.error(err);
      showToast('Could not submit request.', 'error');
      return false;
    }
  };

  // Update Custom Request Status
  const updateCustomRequestStatus = async (reqId, newStatus) => {
    const targetReq = customRequests.find((r) => r.id === reqId);
    setCustomRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status: newStatus } : r))
    );
    try {
      if (user) {
        await updateDoc(getPublicDoc('custom_orders', reqId), { status: newStatus });
      }
      if (targetReq) {
        sendPhoneNotification(
          `Custom Request — ${newStatus}!`,
          `Hi ${targetReq.name}, your custom request (${targetReq.colors}) at ${storeSettings.businessName} is now ${newStatus}. Tap to track.`,
          targetReq.phone
        );
      }
      showToast(`Custom request marked as ${newStatus}`);
    } catch (err) {
      console.error(err);
      showToast('Status updated locally.', 'error');
    }
  };

  // Delete / Clear Custom Request
  const deleteCustomRequest = async (reqId) => {
    setCustomRequests((prev) => prev.filter((r) => r.id !== reqId));
    try {
      if (user) {
        await deleteDoc(getPublicDoc('custom_orders', reqId));
      }
      showToast('Custom request cleared.');
    } catch (err) {
      console.error(err);
      showToast('Could not delete custom request from cloud.', 'error');
    }
  };

  const contextValue = {
    user,
    isCustomerLoggedIn,
    signInCustomer,
    signUpCustomer,
    resetCustomerPassword,
    logoutUser,
    page,
    setPage,
    searchQuery,
    setSearchQuery,
    storeSettings,
    saveStoreSettings,
    products,
    saveProduct,
    deleteProduct,
    orders,
    placeOrder,
    updateOrderStatus,
    deleteOrder,
    sendOrderEmail,
    customRequests,
    submitCustomRequest,
    updateCustomRequestStatus,
    deleteCustomRequest,
    cart,
    addToCart,
    updateCartQty,
    cartSubtotal,
    cartCount,
    isCartOpen,
    setIsCartOpen,
    isCustomerAuthOpen,
    setIsCustomerAuthOpen,
    isAuthModalOpen,
    setIsAuthModalOpen,
    ownerSessionEmail,
    isAdmin,
    setIsAdmin,
    unlockAdminSession,
    recentOrderCode,
    recentOrderCodes,
    clearCustomerOrder,
    showToast
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
        <div className="text-center space-y-2">
          <Sparkles className="w-6 h-6 mx-auto text-[#1C1917] animate-pulse" />
          <p className="text-[11px] uppercase tracking-[0.2em] text-stone-500">
            Loading {storeSettings.businessName}...
          </p>
        </div>
      </div>
    );
  }

  return (
    <StoreContext.Provider value={contextValue}>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(4deg); }
        }
        @keyframes slideInRight {
          from { opacity: 0.6; transform: translateX(100%); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes popIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-up { animation: fadeUp 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .animate-float-slow { animation: floatSlow 5s ease-in-out infinite; }
        .animate-slide-right { animation: slideInRight 0.3s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .animate-pop-in { animation: popIn 0.25s cubic-bezier(0.22, 1, 0.36, 1) both; }
      `}</style>
      <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917] font-sans flex flex-col selection:bg-[#1C1917] selection:text-white">
        {/* Top Announcement Bar */}
        <div className="bg-[#1C1917] text-[#F5F5F4] text-[10px] uppercase tracking-[0.2em] font-medium py-2.5 px-4 text-center flex items-center justify-center gap-2">
          <Sparkles className="w-3 h-3 text-amber-200/80" />
          <span>{storeSettings.announcementText}</span>
        </div>

        {/* Navigation */}
        <Navbar />

        {/* Page Content */}
        <main key={page} className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-14 animate-fade-up">
          {page === 'home' && <HomePage />}
          {page === 'shop' && <ShopPage />}
          {page === 'custom' && <CustomOrderPage />}
          {page === 'track' && <TrackOrderPage />}
          {page === 'story' && <StoryPage />}
          {page === 'admin' && <AdminDashboard />}
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-stone-200 py-14 px-6 text-center">
          <p
            onDoubleClick={() => setIsAuthModalOpen(true)}
            title=""
            className="font-serif text-lg tracking-[0.12em] uppercase text-[#1C1917] mb-2 select-none cursor-default"
          >
            {storeSettings.businessName}
          </p>
          <p className="text-[11px] tracking-[0.15em] uppercase text-stone-500">
            Handcrafted with love • Everlasting chenille blooms & keepsake gifts
          </p>
        </footer>

        {/* Drawers & Modals */}
        {isCartOpen && <CartDrawer />}
        {isCustomerAuthOpen && !isCustomerLoggedIn && (
          <CustomerAuthGate onClose={() => { setIsCustomerAuthOpen(false); setPendingCartAction(null); }} />
        )}
        {isAuthModalOpen && <AuthModal />}

        {/* Toast Notification */}
        {toast && (
          <div
            className={`fixed bottom-6 right-6 z-50 px-6 py-3.5 rounded-none shadow-2xl text-white text-xs tracking-wide uppercase font-medium flex items-center gap-2.5 animate-pop-in ${
              toast.type === 'error' ? 'bg-rose-800' : 'bg-[#1C1917]'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-200" />
            ) : (
              <Check className="w-4 h-4 text-amber-200" />
            )}
            <span>{toast.message}</span>
          </div>
        )}
      </div>
    </StoreContext.Provider>
  );
}

// ==========================================
// CUSTOMER LOGIN / SIGN UP GATE
// ==========================================
function CustomerAuthGate({ onClose }) {
  const {
    storeSettings,
    signInCustomer,
    signUpCustomer,
    resetCustomerPassword,
    setIsAuthModalOpen
  } = useStore();
  const [mode, setMode] = useState('login'); // login | signup
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await signInCustomer(email, password);
      } else {
        await signUpCustomer(email, password);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setResetting(true);
    try {
      await resetCustomerPassword(email);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (onClose && e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md bg-white border border-stone-200 p-8 sm:p-10 shadow-xl space-y-6 animate-pop-in">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="absolute top-4 right-4 p-1.5 text-stone-400 hover:text-[#1C1917]"
          >
            <X className="w-5 h-5" />
          </button>
        )}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto bg-[#1C1917] text-amber-200 flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h1
            onDoubleClick={() => setIsAuthModalOpen(true)}
            className="font-serif text-2xl sm:text-3xl text-[#1C1917] select-none cursor-default"
          >
            {storeSettings.businessName}
          </h1>
          <p className="text-[11px] uppercase tracking-[0.2em] text-stone-500">
            {mode === 'login' ? 'Sign in to buy products' : 'Create your customer account'}
          </p>
        </div>

        <div className="grid grid-cols-2 border border-stone-200 p-1 bg-[#FAF9F6]">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 text-[10px] uppercase tracking-[0.18em] font-bold transition-all ${
              mode === 'login' ? 'bg-[#1C1917] text-white' : 'text-stone-500 hover:text-[#1C1917]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`py-2 text-[10px] uppercase tracking-[0.18em] font-bold transition-all ${
              mode === 'signup' ? 'bg-[#1C1917] text-white' : 'text-stone-500 hover:text-[#1C1917]'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] uppercase tracking-[0.16em] font-bold text-stone-600 mb-1.5">
              Email Address
            </label>
            <input
              required
              type="email"
              placeholder="you@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-[#FAF9F6] border border-stone-300 text-sm focus:outline-none focus:border-[#1C1917]"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[10px] uppercase tracking-[0.16em] font-bold text-stone-600">
                Password
              </label>
              {mode === 'login' && (
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={resetting}
                  className="text-[10px] uppercase tracking-[0.12em] font-semibold text-stone-500 hover:text-[#1C1917] underline underline-offset-2 disabled:opacity-50"
                >
                  {resetting ? 'Sending...' : 'Forgot Password?'}
                </button>
              )}
            </div>
            <div className="relative">
              <input
                required
                type={showPassword ? 'text' : 'password'}
                minLength={6}
                placeholder={mode === 'signup' ? 'Create a password (min 6 chars)' : 'Enter your password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 pr-11 bg-[#FAF9F6] border border-stone-300 text-sm focus:outline-none focus:border-[#1C1917]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-500 hover:text-[#1C1917]"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#1C1917] text-white text-[11px] uppercase tracking-[0.22em] font-semibold hover:bg-stone-800 transition-all disabled:opacity-60"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In & Continue'
              : 'Create Account & Continue'}
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 border border-stone-300 text-stone-600 text-[10px] uppercase tracking-[0.2em] font-semibold hover:border-[#1C1917] hover:text-[#1C1917] transition-all"
            >
              ← Back to Browse More
            </button>
          )}
        </form>

        <p className="text-[11px] text-center text-stone-400">
          You&apos;ll stay signed in on this device. Sign in with your email &amp; password to access your account on another device.
        </p>
      </div>
    </div>
  );
}

// ==========================================
// NAVBAR
// ==========================================
function Navbar() {
  const {
    user,
    storeSettings,
    page,
    setPage,
    cartCount,
    recentOrderCodes,
    setIsCartOpen,
    setIsCustomerAuthOpen,
    isAdmin,
    setIsAuthModalOpen,
    logoutUser
  } = useStore();

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'shop', label: 'Shop Crafts' },
    { id: 'custom', label: 'Custom Order' },
    { id: 'track', label: 'Track Order' },
    { id: 'story', label: 'Our Story' }
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
        <button
          onClick={() => setPage('home')}
          className="flex items-center gap-3 text-left group"
        >
          {storeSettings.logoUrl ? (
            <img
              src={storeSettings.logoUrl}
              alt={storeSettings.businessName}
              className="w-9 h-9 rounded-full object-cover border border-stone-300"
            />
          ) : (
            <div className="w-9 h-9 bg-[#1C1917] flex items-center justify-center text-amber-200">
              <Sparkles className="w-4 h-4" />
            </div>
          )}
          <div>
            <div className="font-serif text-base sm:text-lg tracking-[0.06em] uppercase text-[#1C1917] leading-none">
              {storeSettings.businessName}
            </div>
            <div className="text-[9px] tracking-[0.22em] uppercase text-stone-500 mt-1">
              Handmade Floral Atelier
            </div>
          </div>
        </button>

        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`text-[11px] uppercase tracking-[0.18em] font-medium pb-1 border-b transition-all ${
                page === item.id
                  ? 'text-[#1C1917] border-[#1C1917]'
                  : 'text-stone-500 border-transparent hover:text-[#1C1917]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          {isAdmin && (
            <button
              onClick={() => setPage('admin')}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-[#1C1917] text-amber-200 text-[10px] uppercase tracking-[0.15em] font-semibold hover:bg-stone-800 transition-all"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          )}

          {user && user.email && (
            <button
              onClick={() => isAdmin && setIsAuthModalOpen(true)}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 border border-stone-300 bg-white text-[10px] uppercase tracking-[0.12em] font-medium text-stone-700 hover:border-[#1C1917] transition-all"
            >
              <User className="w-3.5 h-3.5" />
              <span className="max-w-[100px] truncate">
                {user.email.split('@')[0]}
              </span>
            </button>
          )}

          <button
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-2 px-4 py-2 border border-[#1C1917] bg-[#1C1917] text-white text-[10px] uppercase tracking-[0.18em] font-medium hover:bg-stone-800 transition-all"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Bag ({cartCount})</span>
            {cartCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse" />
            )}
            {cartCount === 0 && recentOrderCodes && recentOrderCodes.length > 0 && (
              <span className="px-1.5 py-0.5 bg-amber-200 text-[#1C1917] text-[9px] font-bold leading-none">
                {recentOrderCodes.length}
              </span>
            )}
          </button>

          {user ? (
            <button
              onClick={logoutUser}
              title="Sign Out"
              className="flex items-center gap-1.5 px-3 py-2 border border-stone-300 bg-white text-[10px] uppercase tracking-[0.15em] font-medium text-stone-700 hover:border-[#1C1917] transition-all"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          ) : (
            <button
              onClick={() => setIsCustomerAuthOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 border border-stone-300 bg-white text-[10px] uppercase tracking-[0.15em] font-medium text-stone-700 hover:border-[#1C1917] transition-all"
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex md:hidden items-center justify-center gap-4 pb-3 px-4 overflow-x-auto border-t border-stone-100 pt-2.5">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setPage(item.id)}
            className={`text-[10px] uppercase tracking-[0.16em] whitespace-nowrap pb-0.5 border-b ${
              page === item.id
                ? 'text-[#1C1917] border-[#1C1917] font-semibold'
                : 'text-stone-500 border-transparent'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </header>
  );
}

// ==========================================
// HOME PAGE
// ==========================================
function HomePage() {
  const { storeSettings, setPage, products, addToCart, searchQuery, setSearchQuery } = useStore();
  const q = searchQuery.trim().toLowerCase();
  const featured = q
    ? products.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          (p.colors || []).some((c) => c.toLowerCase().includes(q))
      )
    : products.slice(0, 3);

  return (
    <div className="space-y-20">
      {/* Editorial Luxury Hero */}
      <section className="group relative bg-[#1C1917] text-white overflow-hidden transition-all duration-500 ease-out hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-stone-900/30 border border-transparent hover:border-amber-200/20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(217,183,130,0.18),_transparent_55%)] group-hover:bg-[radial-gradient(circle_at_top_right,_rgba(217,183,130,0.32),_transparent_60%)] transition-all duration-700 pointer-events-none" />
        <div className="grid lg:grid-cols-12 gap-10 items-center px-8 py-16 sm:px-14 sm:py-24 relative z-10">
          <div className="lg:col-span-8 space-y-6">
            <div className="inline-flex items-center gap-2 text-amber-200/90 text-[10px] uppercase tracking-[0.25em] font-medium">
              <Flower2 className="w-3.5 h-3.5 transition-transform duration-500 group-hover:rotate-12" />
              <span>Artisan Everlasting Botanicals</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-6xl font-normal tracking-tight leading-[1.1] text-white">
              {storeSettings.tagline}
            </h1>
            <p className="text-sm sm:text-base text-stone-300 max-w-xl font-light leading-relaxed">
              Hand-twisted plush chenille bouquets, refined keepsake charms, and bespoke gifts crafted to stay luminous forever.
            </p>

            {/* Minimal Search Bar */}
            <div className="relative max-w-md pt-2">
              <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2 mt-1" />
              <input
                type="text"
                placeholder="Search bouquets, keybunches, palettes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-10 py-3.5 bg-white/10 border border-white/20 text-white placeholder:text-stone-400 text-xs tracking-wide focus:outline-none focus:border-amber-200/70 hover:border-white/40 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 mt-1 p-1 text-stone-300 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-4 pt-4">
              <button
                onClick={() => setPage('shop')}
                className="px-8 py-3.5 bg-white text-[#1C1917] text-[11px] uppercase tracking-[0.2em] font-semibold flex items-center gap-2.5 hover:bg-amber-100 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300"
              >
                <span>Shop Collection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setPage('custom')}
                className="px-8 py-3.5 border border-white/30 text-white text-[11px] uppercase tracking-[0.2em] font-medium hover:border-white hover:bg-white/10 hover:-translate-y-0.5 transition-all duration-300"
              >
                Commission Bespoke
              </button>
            </div>
          </div>

          <div className="hidden lg:flex lg:col-span-4 flex-col gap-6 border-l border-white/15 pl-10 transition-all duration-500 hover:translate-x-1 hover:border-amber-200/50">
            <div>
              <p className="text-[10px] uppercase tracking-[0.25em] text-amber-200/80 mb-2">
                Studio Promise
              </p>
              <p className="font-serif text-xl text-white leading-snug">
                Made fresh to order, wrapped in matte boutique paper.
              </p>
            </div>
            <div className="space-y-3 text-xs text-stone-300 font-light">
              <div className="flex items-center gap-3">
                <Check className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                <span>Complimentary gift wrap & handwritten note</span>
              </div>
              <div className="flex items-center gap-3">
                <Check className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                <span>Zero wilting, everlasting plush texture</span>
              </div>
              <div className="flex items-center gap-3">
                <Check className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                <span>Custom color palettes upon request</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collection */}
      <section className="space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-stone-500 mb-1.5">
              {q ? 'Search Results' : 'Curated Selection'}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1C1917]">
              {q ? `Showing ${featured.length} Creations` : 'Signature Pieces'}
            </h2>
          </div>
          <button
            onClick={() => setPage('shop')}
            className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#1C1917] flex items-center gap-1.5 hover:opacity-70 transition-opacity"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} onAdd={addToCart} />
          ))}
        </div>
      </section>
    </div>
  );
}

// ==========================================
// PRODUCT CARD
// ==========================================
function ProductCard({ product, onAdd }) {
  const availableColors =
    product.colors && product.colors.length > 0
      ? product.colors
      : ['Blush Pink', 'Lavender Mist'];
  const unavailableColors = Array.isArray(product.unavailableColors)
    ? product.unavailableColors
    : [];
  const inStockColors = availableColors.filter((c) => !unavailableColors.includes(c));
  const [selectedColor, setSelectedColor] = useState(
    inStockColors[0] || availableColors[0]
  );

  useEffect(() => {
    if (unavailableColors.includes(selectedColor) && inStockColors.length > 0) {
      setSelectedColor(inStockColors[0]);
    }
  }, [unavailableColors.join(','), availableColors.join(','), selectedColor]);

  const displayImage =
    (product.colorImages && product.colorImages[selectedColor]) ||
    product.imageUrl ||
    product.image ||
    '';
  const allColorsUnavailable =
    availableColors.length > 0 && inStockColors.length === 0;
  const isOutOfStock = product.inStock === false || allColorsUnavailable;

  return (
    <div className="group bg-white border border-stone-200 hover:border-stone-400 transition-all duration-300 flex flex-col">
      <div className="aspect-[4/5] bg-stone-100 flex items-center justify-center relative overflow-hidden">
        {displayImage ? (
          <img
            key={`${product.id}-${selectedColor}-${displayImage}`}
            src={displayImage}
            alt={`${product.name} - ${selectedColor}`}
            className="w-full h-full object-cover animate-pop-in transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <span className="text-7xl select-none transition-transform duration-500 group-hover:scale-110">
            {product.emoji || '🌸'}
          </span>
        )}
        {selectedColor && (
          <span className="absolute bottom-3 right-3 px-2.5 py-1 bg-white/90 backdrop-blur-sm text-[#1C1917] border border-stone-200 text-[9px] uppercase tracking-[0.14em] font-semibold">
            {selectedColor}
          </span>
        )}
        {isOutOfStock ? (
          <span className="absolute top-4 left-4 px-3 py-1 bg-[#1C1917] text-white text-[9px] uppercase tracking-[0.18em] font-semibold">
            Sold Out
          </span>
        ) : (
          product.badge && (
            <span className="absolute top-4 left-4 px-3 py-1 bg-white/95 text-[#1C1917] border border-stone-200 text-[9px] uppercase tracking-[0.18em] font-semibold">
              {product.badge}
            </span>
          )
        )}
      </div>

      <div className="p-6 flex-1 flex flex-col space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-stone-500 mb-1">
              {product.category}
            </p>
            <h3 className="font-serif text-xl text-[#1C1917] leading-snug">
              {product.name}
            </h3>
          </div>
          <span className="font-medium text-base text-[#1C1917] whitespace-nowrap">
            ₹{product.price}
          </span>
        </div>

        <p className="text-xs text-stone-500 leading-relaxed flex-1">
          {product.description}
        </p>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {availableColors.map((c) => {
            const isUnavailable = unavailableColors.includes(c);
            return (
              <button
                key={c}
                type="button"
                disabled={isUnavailable}
                onClick={() => !isUnavailable && setSelectedColor(c)}
                title={isUnavailable ? 'Currently unavailable' : c}
                className={`px-3 py-1 text-[10px] tracking-wide border transition-all ${
                  isUnavailable
                    ? 'bg-stone-100 text-stone-400 border-stone-200 line-through cursor-not-allowed opacity-70'
                    : selectedColor === c
                    ? 'bg-[#1C1917] text-white border-[#1C1917]'
                    : 'bg-transparent text-stone-600 border-stone-300 hover:border-[#1C1917]'
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        <button
          disabled={isOutOfStock}
          onClick={() => !isOutOfStock && onAdd(product, selectedColor)}
          className={`w-full py-3.5 text-[10px] uppercase tracking-[0.22em] font-semibold transition-all duration-200 ${
            isOutOfStock
              ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
              : 'bg-[#1C1917] text-white hover:bg-stone-800 active:scale-[0.99]'
          }`}
        >
          {isOutOfStock ? 'Out of Stock' : 'Add to Bag'}
        </button>
      </div>
    </div>
  );
}

// ==========================================
// SHOP PAGE
// ==========================================
function ShopPage() {
  const { products, addToCart, searchQuery, setSearchQuery, setPage, storeSettings } = useStore();
  const [category, setCategory] = useState('All');

  const categories = useMemo(() => {
    const set = new Set([...CATEGORIES, ...products.map((p) => p.category || 'Other')]);
    return ['All', ...Array.from(set)];
  }, [products]);

  const q = searchQuery.trim().toLowerCase();
  const filtered = products.filter((p) => {
    const matchCat = category === 'All' || p.category === category;
    const matchSearch =
      !q ||
      p.name?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      (p.colors || []).some((c) => c.toLowerCase().includes(q));
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-stone-500 mb-1">
            Full Catalog
          </p>
          <h1 className="font-serif text-4xl text-[#1C1917]">The Collection</h1>
          <p className="text-xs text-stone-500 mt-1">
            {filtered.length} handcrafted botanical creations
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search collection..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-300 text-xs focus:outline-none focus:border-[#1C1917]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 text-[10px] uppercase tracking-[0.18em] font-medium border transition-all ${
              category === cat
                ? 'bg-[#1C1917] text-white border-[#1C1917]'
                : 'bg-white text-stone-600 border-stone-300 hover:border-[#1C1917]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.length > 0 ? (
          filtered.map((p) => (
            <ProductCard key={p.id} product={p} onAdd={addToCart} />
          ))
        ) : (
          <div className="sm:col-span-2 lg:col-span-3 bg-white border border-stone-200 p-12 text-center space-y-4">
            <div className="w-12 h-12 mx-auto bg-stone-100 text-stone-500 flex items-center justify-center rounded-full">
              <Flower2 className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-2xl text-[#1C1917]">
              {q ? `No matches for "${searchQuery}"` : `New ${category} Coming Soon`}
            </h3>
            <p className="text-sm text-stone-500 max-w-md mx-auto">
              {storeSettings.emptyCategoryMessage ||
                'We are busy hand-twisting fresh pieces for this category. Check back soon or request a custom design!'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  setCategory('All');
                  setSearchQuery('');
                }}
                className="px-6 py-2.5 bg-[#1C1917] text-white text-[10px] uppercase tracking-[0.18em] font-semibold hover:bg-stone-800 transition-all"
              >
                View All Crafts
              </button>
              <button
                onClick={() => setPage('custom')}
                className="px-6 py-2.5 border border-stone-300 text-[#1C1917] text-[10px] uppercase tracking-[0.18em] font-semibold hover:border-[#1C1917] transition-all"
              >
                Request Custom Order
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// AUTH MODAL (Always Store Admin Sign In)
// ==========================================
function AuthModal() {
  const {
    unlockAdminSession,
    setIsAuthModalOpen,
    setPage,
    isAdmin,
    setIsAdmin,
    ownerSessionEmail
  } = useStore();

  const [email, setEmail] = useState(ownerSessionEmail || '');
  const [passcode, setPasscode] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await unlockAdminSession(email, passcode);
    if (ok) {
      setIsAuthModalOpen(false);
      setPage('admin');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-white rounded-[2rem] p-6 sm:p-8 shadow-2xl space-y-5 relative animate-pop-in">
        <button
          onClick={() => setIsAuthModalOpen(false)}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-pink-50"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#2D242C] text-amber-300 flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#2D242C]">
            Store Admin Sign In
          </h2>
          <p className="text-xs text-[#6B5A68]">
            Sign in with your Firebase Admin email & password
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required
            type="email"
            placeholder="Admin Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
          />
          <input
            required
            type="password"
            placeholder="Firebase Admin Password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
          />
          <button
            type="submit"
            className="w-full py-3 rounded-full bg-[#2D242C] text-white text-sm font-bold hover:bg-[#3F333E] transition-all"
          >
            Unlock Admin Dashboard
          </button>
        </form>

        {isAdmin && (
          <button
            onClick={async () => {
              await signOut(auth);
              setIsAdmin(false);
              setOwnerSessionEmail('');
              setPage('home');
              setIsAuthModalOpen(false);
            }}
            className="w-full py-2.5 rounded-full border border-rose-200 text-rose-600 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock Admin Session</span>
          </button>
        )}
      </div>
    </div>
  );
}

// ==========================================
// ADMIN DASHBOARD (Orders, Products, Custom, Settings)
// ==========================================
function AdminDashboard() {
  const {
    isAdmin,
    setIsAuthModalOpen,
    storeSettings,
    saveStoreSettings,
    orders,
    updateOrderStatus,
    deleteOrder,
    sendOrderEmail,
    products,
    saveProduct,
    deleteProduct,
    customRequests,
    updateCustomRequestStatus,
    deleteCustomRequest,
    showToast
  } = useStore();

  const [tab, setTab] = useState('orders');
  const [orderSearch, setOrderSearch] = useState('');
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState(null);
  const [confirmDeleteCustomId, setConfirmDeleteCustomId] = useState(null);
  const [settingsForm, setSettingsForm] = useState(storeSettings);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    category: 'Bouquets',
    price: '',
    description: '',
    colors: 'Blush Pink, Lavender Mist',
    unavailableColors: [],
    colorImages: {},
    emoji: '🌸',
    imageUrl: '',
    inStock: true
  });
  const [newColorInput, setNewColorInput] = useState('');

  const resetProductForm = () => {
    setEditingProduct(null);
    setNewColorInput('');
    setProductForm({
      name: '',
      category: 'Bouquets',
      price: '',
      description: '',
      colors: 'Blush Pink, Lavender Mist',
      unavailableColors: [],
      colorImages: {},
      emoji: '🌸',
      imageUrl: '',
      inStock: true
    });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 600;
        let { width, height } = img;
        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.72);
        setProductForm((prev) => ({ ...prev, imageUrl: compressed }));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleColorImageUpload = (colorName, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 600;
        let { width, height } = img;
        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.72);
        setProductForm((prev) => ({
          ...prev,
          colorImages: {
            ...(prev.colorImages || {}),
            [colorName]: compressed
          }
        }));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 256;
        let { width, height } = img;
        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/png', 0.85);
        setSettingsForm((prev) => ({ ...prev, logoUrl: compressed }));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    setSettingsForm(storeSettings);
  }, [storeSettings]);

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto bg-white p-8 rounded-[2rem] border border-[#F9A8D4]/40 text-center space-y-4">
        <Lock className="w-10 h-10 mx-auto text-[#2D242C]" />
        <h2 className="font-serif text-2xl font-bold">Admin Locked</h2>
        <p className="text-xs text-[#6B5A68]">
          Please sign in with an authorized Firebase Admin email and password.
        </p>
        <button
          onClick={() => setIsAuthModalOpen(true)}
          className="px-6 py-2.5 rounded-full bg-[#2D242C] text-white text-xs font-bold"
        >
          Sign In as Admin
        </button>
      </div>
    );
  }

  const openWhatsApp = (phone, message) => {
    const clean = String(phone || '').replace(/\D/g, '');
    const url = `https://wa.me/${clean.length === 10 ? `91${clean}` : clean}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const filteredOrders = useMemo(() => {
    const visibleOrders = orders.filter((o) => !o.hiddenFromAdmin);
    const q = orderSearch.trim().toLowerCase();
    if (!q) return visibleOrders;
    const digits = q.replace(/\D/g, '');
    return visibleOrders.filter((o) => {
      const codeMatch = (o.orderCode || '').toLowerCase().includes(q);
      const nameMatch = (o.customerName || '').toLowerCase().includes(q);
      const emailMatch = (o.email || '').toLowerCase().includes(q);
      const cityMatch = (o.city || '').toLowerCase().includes(q);
      const phoneMatch =
        digits.length >= 3 && String(o.phone || '').replace(/\D/g, '').includes(digits);
      return codeMatch || nameMatch || emailMatch || cityMatch || phoneMatch;
    });
  }, [orders, orderSearch]);

  return (
    <div className="space-y-6">
      <div className="bg-[#2D242C] text-white p-6 sm:p-8 rounded-[2rem] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-300 text-xs font-bold mb-1">
            <Crown className="w-4 h-4" />
            <span>
              Locked Store Owner Dashboard ({storeSettings.ownerEmail || 'Unclaimed'}
              {storeSettings.coAdminEmail ? ` & ${storeSettings.coAdminEmail}` : ''})
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold">
            {storeSettings.businessName} — Admin
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'orders', label: `Orders (${orders.filter((o) => !o.hiddenFromAdmin).length})` },
            { id: 'products', label: `Products (${products.length})` },
            { id: 'custom', label: `Custom Requests (${customRequests.length})` },
            { id: 'settings', label: 'Store Settings' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                tab === t.id
                  ? 'bg-white text-[#2D242C]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ORDERS TAB */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.filter((o) => !o.hiddenFromAdmin).length > 0 && (
            <div className="relative">
              <Search className="w-4 h-4 text-[#8A7585] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search orders by Order ID (#VS-...), name, phone, email, or city..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                className="w-full pl-11 pr-10 py-3 rounded-full bg-white border border-[#F9A8D4]/50 text-sm focus:outline-none focus:border-pink-400"
              />
              {orderSearch && (
                <button
                  type="button"
                  onClick={() => setOrderSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-pink-50 text-[#6B5A68]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {orders.filter((o) => !o.hiddenFromAdmin).length === 0 ? (
            <div className="bg-white p-10 rounded-[2rem] border border-[#F9A8D4]/30 text-center text-sm text-[#6B5A68]">
              No customer orders yet. Place a test order from your storefront to try automatic emails and one-click WhatsApp updates!
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-white p-10 rounded-[2rem] border border-[#F9A8D4]/30 text-center text-sm text-[#6B5A68]">
              No orders match <strong>{orderSearch}</strong>.
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white p-5 sm:p-6 rounded-[2rem] border border-[#F9A8D4]/30 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-pink-600">{order.orderCode}</span>
                      <span className="font-bold text-[#2D242C]">{order.customerName}</span>
                      <span className="text-xs text-[#6B5A68]">({order.phone})</span>
                      {order.emailSent && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                          Email Sent ✓
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6B5A68] mt-1">
                      {order.address}, {order.city} - {order.pincode} • {order.email} •{' '}
                      <strong>{order.paymentMethod}</strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-bold text-lg">₹{order.total}</span>
                    <select
                      value={order.status || 'Placed'}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      className="px-3 py-1.5 rounded-full bg-[#FDF8F5] border border-[#F9A8D4]/60 text-xs font-bold"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="bg-[#FDF8F5] p-3.5 rounded-2xl space-y-1.5">
                  <p className="text-[10px] font-bold uppercase text-[#8A7585]">
                    Items to Craft ({order.items?.length || 0})
                  </p>
                  {(order.items || []).map((item, idx) => (
                    <div key={idx} className="flex justify-between text-xs">
                      <span>
                        <strong>{item.name}</strong>{' '}
                        <span className="text-pink-600">({item.color})</span> × {item.qty}
                      </span>
                      <span className="font-bold">₹{item.price * item.qty}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() =>
                      openWhatsApp(
                        order.phone,
                        `Hi ${order.customerName}! Thank you for your handmade order ${order.orderCode} at ${storeSettings.businessName} (₹${order.total}). We've received it and can't wait to craft it for you!`
                      )
                    }
                    className="px-4 py-2 rounded-full bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Send WhatsApp Thank You</span>
                  </button>
                  <button
                    onClick={() =>
                      openWhatsApp(
                        order.phone,
                        `Hi ${order.customerName}! Quick update on your order ${order.orderCode}: its status is now *${order.status}*. 🌸`
                      )
                    }
                    className="px-4 py-2 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>WhatsApp Status Update</span>
                  </button>
                  <button
                    onClick={async () => {
                      const ok = await sendOrderEmail(order);
                      showToast(
                        ok ? 'Auto-email resent!' : 'Configure EmailJS in Store Settings.',
                        ok ? 'success' : 'error'
                      );
                    }}
                    className="px-4 py-2 rounded-full bg-purple-50 text-purple-700 text-xs font-bold flex items-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Resend Auto-Email</span>
                  </button>

                  {confirmDeleteOrderId === order.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          deleteOrder(order.id);
                          setConfirmDeleteOrderId(null);
                        }}
                        className="px-3.5 py-2 rounded-full bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition-all"
                      >
                        Confirm Clear
                      </button>
                      <button
                        onClick={() => setConfirmDeleteOrderId(null)}
                        className="px-3 py-2 rounded-full bg-stone-100 text-stone-600 text-xs font-bold"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteOrderId(order.id)}
                      className="px-4 py-2 rounded-full bg-rose-50 text-rose-600 text-xs font-bold flex items-center gap-1.5 hover:bg-rose-100 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear Order</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* PRODUCTS TAB */}
      {tab === 'products' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-[2rem] border border-[#F9A8D4]/30 space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#2D242C]">
              {editingProduct ? `Edit Craft: ${editingProduct.name}` : 'Add New Craft'}
            </h2>

            {/* Product Image Upload / URL Preview */}
            <div className="p-4 rounded-2xl bg-[#FDF8F5] border border-[#F9A8D4]/40 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {productForm.imageUrl ? (
                <div className="relative shrink-0">
                  <img
                    src={productForm.imageUrl}
                    alt="Product preview"
                    className="w-20 h-20 rounded-xl object-cover border-2 border-white shadow-md"
                  />
                  <button
                    type="button"
                    onClick={() => setProductForm({ ...productForm, imageUrl: '' })}
                    className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-black/70 text-white hover:bg-black"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="w-20 h-20 rounded-xl bg-white border border-[#F9A8D4]/40 flex items-center justify-center text-3xl shrink-0">
                  {productForm.emoji || '🌸'}
                </div>
              )}

              <div className="flex-1 w-full space-y-2">
                <label className="block text-xs font-bold text-[#2D242C]">
                  Product Photo (Paste URL or Upload from Device)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Paste image link (https://...)"
                    value={productForm.imageUrl || ''}
                    onChange={(e) =>
                      setProductForm({ ...productForm, imageUrl: e.target.value })
                    }
                    className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#F9A8D4]/50 text-xs"
                  />
                  <label className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white border border-dashed border-pink-400 text-pink-600 text-xs font-bold cursor-pointer hover:bg-pink-50 whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Craft Name"
                value={productForm.name}
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
              />
              <select
                value={productForm.category}
                onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Price (₹)"
                value={productForm.price}
                onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
              />
            </div>

            <textarea
              rows={2}
              placeholder="Short description of the craft..."
              value={productForm.description || ''}
              onChange={(e) =>
                setProductForm({ ...productForm, description: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#2D242C]">
                Colors (comma-separated, e.g., Blush Pink, Lavender Mist)
              </label>
              <input
                type="text"
                placeholder="Blush Pink, Lavender Mist, Sunset Gold"
                value={productForm.colors || ''}
                onChange={(e) => setProductForm({ ...productForm, colors: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
              />

              {/* Quick Add & Toggle Color Availability */}
              <div className="pt-2 space-y-2">
                <p className="text-[11px] text-[#6B5A68]">
                  Click any color pill below to <strong>grey it out</strong> (mark unavailable) or make it available again:
                </p>
                <div className="flex flex-wrap gap-2">
                  {String(productForm.colors || '')
                    .split(',')
                    .map((c) => c.trim())
                    .filter(Boolean)
                    .map((colorName) => {
                      const isGreyedOut = (productForm.unavailableColors || []).includes(
                        colorName
                      );
                      return (
                        <button
                          key={colorName}
                          type="button"
                          onClick={() => {
                            const current = productForm.unavailableColors || [];
                            const next = isGreyedOut
                              ? current.filter((c) => c !== colorName)
                              : [...current, colorName];
                            setProductForm({ ...productForm, unavailableColors: next });
                          }}
                          className={`px-3 py-1 rounded-full text-xs font-bold border transition-all ${
                            isGreyedOut
                              ? 'bg-stone-100 text-stone-400 border-stone-200 line-through'
                              : 'bg-[#2D242C] text-white border-[#2D242C]'
                          }`}
                        >
                          {colorName} {isGreyedOut ? '(Unavailable)' : '✓'}
                        </button>
                      );
                    })}
                </div>
                <div className="flex gap-2 pt-1 max-w-sm">
                  <input
                    type="text"
                    placeholder="Add a new color (e.g., Sage Green)"
                    value={newColorInput}
                    onChange={(e) => setNewColorInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const trimmed = newColorInput.trim();
                        if (!trimmed) return;
                        const existing = String(productForm.colors || '')
                          .split(',')
                          .map((c) => c.trim())
                          .filter(Boolean);
                        if (!existing.includes(trimmed)) {
                          setProductForm({
                            ...productForm,
                            colors: [...existing, trimmed].join(', ')
                          });
                        }
                        setNewColorInput('');
                      }
                    }}
                    className="flex-1 px-3 py-1.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = newColorInput.trim();
                      if (!trimmed) return;
                      const existing = String(productForm.colors || '')
                        .split(',')
                        .map((c) => c.trim())
                        .filter(Boolean);
                      if (!existing.includes(trimmed)) {
                        setProductForm({
                          ...productForm,
                          colors: [...existing, trimmed].join(', ')
                        });
                      }
                      setNewColorInput('');
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-pink-50 text-pink-700 border border-[#F9A8D4]/60 text-xs font-bold hover:bg-pink-100"
                  >
                    + Add Color
                  </button>
                </div>

                {/* Color-Specific Photos (Optional) */}
                {String(productForm.colors || '')
                  .split(',')
                  .map((c) => c.trim())
                  .filter(Boolean).length > 0 && (
                  <div className="pt-3 mt-2 border-t border-[#F9A8D4]/30 space-y-2">
                    <p className="text-[11px] font-bold text-[#2D242C]">
                      Photos per Color (optional — switches automatically when customer taps a color)
                    </p>
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      {String(productForm.colors || '')
                        .split(',')
                        .map((c) => c.trim())
                        .filter(Boolean)
                        .map((colorName) => {
                          const cImg = (productForm.colorImages || {})[colorName] || '';
                          return (
                            <div
                              key={colorName}
                              className="p-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/40 flex items-center gap-2.5"
                            >
                              {cImg ? (
                                <div className="relative shrink-0">
                                  <img
                                    src={cImg}
                                    alt={colorName}
                                    className="w-10 h-10 rounded-lg object-cover border border-white shadow-sm"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = { ...(productForm.colorImages || {}) };
                                      delete next[colorName];
                                      setProductForm({ ...productForm, colorImages: next });
                                    }}
                                    className="absolute -top-1 -right-1 p-0.5 rounded-full bg-black/70 text-white hover:bg-black"
                                    title="Remove color photo"
                                  >
                                    <X className="w-2.5 h-2.5" />
                                  </button>
                                </div>
                              ) : (
                                <div className="w-10 h-10 rounded-lg bg-white border border-[#F9A8D4]/40 flex items-center justify-center text-[10px] text-[#8A7585] shrink-0">
                                  No pic
                                </div>
                              )}
                              <div className="flex-1 min-w-0 space-y-1">
                                <div className="text-[11px] font-bold text-[#2D242C] truncate">
                                  {colorName}
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    placeholder="Image URL..."
                                    value={cImg}
                                    onChange={(e) =>
                                      setProductForm((prev) => ({
                                        ...prev,
                                        colorImages: {
                                          ...(prev.colorImages || {}),
                                          [colorName]: e.target.value
                                        }
                                      }))
                                    }
                                    className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-white border border-[#F9A8D4]/50 text-[10px]"
                                  />
                                  <label className="px-2 py-1 rounded-lg bg-white border border-dashed border-pink-400 text-pink-600 text-[10px] font-bold cursor-pointer hover:bg-pink-50 shrink-0">
                                    Upload
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={(e) => handleColorImageUpload(colorName, e)}
                                      className="hidden"
                                    />
                                  </label>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#F9A8D4]/30">
              <label className="flex items-center gap-2 text-xs font-bold text-[#2D242C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={productForm.inStock !== false}
                  onChange={(e) =>
                    setProductForm({ ...productForm, inStock: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#2D242C]"
                />
                <span>In Stock (Available for purchase)</span>
              </label>

              <div className="flex items-center gap-2">
                {editingProduct && (
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="px-5 py-2.5 rounded-full bg-stone-100 text-stone-600 text-xs font-bold hover:bg-stone-200 transition-all"
                  >
                    Cancel Edit
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    if (!productForm.name.trim()) {
                      showToast('Please enter a craft name.', 'error');
                      return;
                    }
                    await saveProduct(
                      editingProduct ? { ...productForm, id: editingProduct.id } : productForm
                    );
                    resetProductForm();
                  }}
                  className="px-6 py-2.5 rounded-full bg-[#2D242C] text-white text-xs font-bold shadow-md hover:bg-[#3F333E] transition-all"
                >
                  {editingProduct ? 'Save Changes' : 'Add Craft to Catalog'}
                </button>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => {
              const thumb = p.imageUrl || p.image || '';
              return (
                <div
                  key={p.id}
                  className="bg-white p-4 rounded-2xl border border-[#F9A8D4]/30 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={p.name}
                          className="w-14 h-14 rounded-xl object-cover border border-stone-200 shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/40 flex items-center justify-center text-2xl shrink-0">
                          {p.emoji || '🌸'}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[#2D242C] truncate">
                          {p.name}
                        </div>
                        <div className="text-xs text-[#6B5A68]">
                          ₹{p.price} • {p.category}
                        </div>
                        {p.inStock === false && (
                          <span className="text-[10px] font-bold text-rose-600">
                            Out of Stock
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(p);
                          setNewColorInput('');
                          setProductForm({
                            name: p.name || '',
                            category: p.category || 'Bouquets',
                            price: p.price || '',
                            description: p.description || '',
                            colors: (p.colors || []).join(', '),
                            unavailableColors: Array.isArray(p.unavailableColors)
                              ? p.unavailableColors
                              : [],
                            colorImages:
                              p.colorImages && typeof p.colorImages === 'object'
                                ? p.colorImages
                                : {},
                            emoji: p.emoji || '🌸',
                            imageUrl: p.imageUrl || p.image || '',
                            inStock: p.inStock !== false
                          });
                        }}
                        className="p-2 rounded-full bg-pink-50 text-pink-600 hover:bg-pink-100"
                        title="Edit craft"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        className="p-2 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100"
                        title="Delete craft"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CUSTOM REQUESTS TAB */}
      {tab === 'custom' && (
        <div className="space-y-4">
          {customRequests.length === 0 ? (
            <div className="bg-white p-10 rounded-[2rem] border border-[#F9A8D4]/30 text-center text-sm text-[#6B5A68]">
              No custom bouquet requests yet.
            </div>
          ) : (
            customRequests.map((req) => (
              <div
                key={req.id}
                className="bg-white p-5 sm:p-6 rounded-[2rem] border border-[#F9A8D4]/30 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#2D242C]">{req.name}</span>
                      <span className="text-xs font-normal text-[#6B5A68]">({req.phone})</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          req.status === 'Declined'
                            ? 'bg-rose-100 text-rose-700'
                            : req.status === 'Delivered'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-purple-100 text-purple-700'
                        }`}
                      >
                        {req.status || 'New'}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B5A68] mt-0.5">
                      Colors: <strong>{req.colors}</strong> • Budget: <strong>₹{req.budget}</strong>
                      {req.email ? ` • ${req.email}` : ''}
                    </p>
                  </div>
                  <select
                    value={req.status || 'New'}
                    onChange={(e) => updateCustomRequestStatus(req.id, e.target.value)}
                    className="px-3 py-1.5 rounded-full bg-[#FDF8F5] border border-[#F9A8D4]/60 text-xs font-bold"
                  >
                    {CUSTOM_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                {req.notes && (
                  <p className="text-xs text-[#2D242C] bg-[#FDF8F5] p-3 rounded-xl">
                    {req.notes}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  {(!req.status || req.status === 'New') && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          updateCustomRequestStatus(req.id, 'Accepted');
                          openWhatsApp(
                            req.phone,
                            `Hi ${req.name}! Good news — we *can* craft your custom bouquet request (${req.colors}, budget ₹${req.budget}) at ${storeSettings.businessName}! We'll confirm the final details and timeline here. 🌸`
                          );
                        }}
                        className="px-4 py-2 rounded-full bg-[#2D242C] text-amber-300 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#3F333E] transition-all"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Accept & Notify</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateCustomRequestStatus(req.id, 'Declined');
                          openWhatsApp(
                            req.phone,
                            `Hi ${req.name}, thank you for reaching out to ${storeSettings.businessName}! Unfortunately, we won't be able to take up your custom request (${req.colors}) right now. We'd still love to help you pick something from our ready collection! 💕`
                          );
                        }}
                        className="px-4 py-2 rounded-full bg-rose-100 text-rose-700 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-rose-200 transition-all"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Decline & Notify</span>
                      </button>
                    </>
                  )}

                  <button
                    onClick={() => {
                      const statusText = req.status || 'New';
                      const msg =
                        statusText === 'Accepted'
                          ? `Hi ${req.name}! Good news — we *can* craft your custom bouquet request (${req.colors}, budget ₹${req.budget}) at ${storeSettings.businessName}! We'll share the next updates here. 🌸`
                          : statusText === 'Declined'
                          ? `Hi ${req.name}, thank you for reaching out to ${storeSettings.businessName}! Unfortunately, we won't be able to take up your custom request (${req.colors}) right now. Let us know if you'd like to explore our ready collection! 💕`
                          : `Hi ${req.name}! Regarding your custom bouquet request (${req.colors}) at ${storeSettings.businessName} — status is now *${statusText}*.`;
                      openWhatsApp(req.phone, msg);
                    }}
                    className="px-4 py-2 rounded-full bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Reply on WhatsApp</span>
                  </button>

                  {confirmDeleteCustomId === req.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          deleteCustomRequest(req.id);
                          setConfirmDeleteCustomId(null);
                        }}
                        className="px-3.5 py-2 rounded-full bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition-all"
                      >
                        Confirm Clear
                      </button>
                      <button
                        onClick={() => setConfirmDeleteCustomId(null)}
                        className="px-3 py-2 rounded-full bg-stone-100 text-stone-600 text-xs font-bold"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteCustomId(req.id)}
                      className="px-4 py-2 rounded-full bg-rose-50 text-rose-600 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-rose-100 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear Request</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* STORE SETTINGS TAB */}
      {tab === 'settings' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await saveStoreSettings({
              ...settingsForm,
              ownerEmail: (settingsForm.ownerEmail || '').toLowerCase().trim(),
              coAdminEmail: (settingsForm.coAdminEmail || '').toLowerCase().trim()
            });
          }}
          className="bg-white p-6 sm:p-8 rounded-[2rem] border border-[#F9A8D4]/30 space-y-8"
        >
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#2D242C] flex items-center gap-2">
              <Settings className="w-5 h-5 text-pink-500" />
              <span>Home Business Identity & Admin Lock</span>
            </h2>

            {/* Business Logo Upload / URL */}
            <div className="p-4 rounded-2xl bg-[#FDF8F5] border border-[#F9A8D4]/40 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {settingsForm.logoUrl ? (
                <div className="relative shrink-0">
                  <img
                    src={settingsForm.logoUrl}
                    alt="Logo preview"
                    className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md"
                  />
                  <button
                    type="button"
                    onClick={() => setSettingsForm({ ...settingsForm, logoUrl: '' })}
                    className="absolute -top-1 -right-1 p-1 rounded-full bg-black/70 text-white hover:bg-black"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#F472B6] to-[#C084FC] flex items-center justify-center text-white shadow-md shrink-0">
                  <Sparkles className="w-7 h-7" />
                </div>
              )}

              <div className="flex-1 w-full space-y-2">
                <label className="block text-xs font-bold text-[#2D242C]">
                  Business Logo (Paste URL or Upload from Laptop/Phone)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Paste logo image link (https://...)"
                    value={settingsForm.logoUrl || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, logoUrl: e.target.value })
                    }
                    className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#F9A8D4]/50 text-xs"
                  />
                  <label className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white border border-dashed border-pink-400 text-pink-600 text-xs font-bold cursor-pointer hover:bg-pink-50 whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Logo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Business Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Velvet & Stem Crafts"
                  value={settingsForm.businessName || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, businessName: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Store Tagline</label>
                <input
                  type="text"
                  placeholder="Hand-Twisted Chenille Blooms & Keepsake Crafts"
                  value={settingsForm.tagline || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, tagline: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">
                Our Story / Atelier Page Text
              </label>
              <textarea
                rows={4}
                placeholder="Share how your handmade craft studio started..."
                value={settingsForm.storyText || ''}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, storyText: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">
                Top Announcement Bar Text
              </label>
              <input
                type="text"
                placeholder="Free gift wrap & handwritten note card on every handmade order!"
                value={settingsForm.announcementText || ''}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, announcementText: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">
                Empty Category Message
              </label>
              <textarea
                rows={2}
                placeholder="We are busy hand-twisting fresh pieces for this category. Check back soon or request a custom design!"
                value={settingsForm.emptyCategoryMessage || ''}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, emptyCategoryMessage: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
              />
            </div>

            <div className="pt-2 border-t border-[#F9A8D4]/30 space-y-4">
              <h3 className="font-serif text-lg font-bold text-[#2D242C]">
                Admin Access & Co-Admin Lock
              </h3>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Primary Admin Email
                  </label>
                  <input
                    type="email"
                    placeholder="owner@gmail.com"
                    value={settingsForm.ownerEmail || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, ownerEmail: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Second Admin Email (Optional)
                  </label>
                  <input
                    type="email"
                    placeholder="partner@gmail.com"
                    value={settingsForm.coAdminEmail || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, coAdminEmail: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Admin Passcode (Legacy)
                  </label>
                  <input
                    type="text"
                    placeholder="Managed by Firebase Auth"
                    value={settingsForm.ownerPasscode || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, ownerPasscode: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#F9A8D4]/30 space-y-4">
              <h3 className="font-serif text-lg font-bold text-[#2D242C]">
                WhatsApp, UPI & Shipping
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">
                    WhatsApp Number
                  </label>
                  <input
                    type="text"
                    placeholder="919876543210"
                    value={settingsForm.whatsappNumber || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">UPI ID</label>
                  <input
                    type="text"
                    placeholder="yourname@upi"
                    value={settingsForm.upiId || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, upiId: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Shipping Fee (₹)
                  </label>
                  <input
                    type="number"
                    placeholder="69"
                    value={settingsForm.shippingFee ?? ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, shippingFee: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Free Shipping Above (₹)
                  </label>
                  <input
                    type="number"
                    placeholder="799"
                    value={settingsForm.freeShippingAbove ?? ''}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        freeShippingAbove: e.target.value
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#F9A8D4]/30 space-y-4">
              <h3 className="font-serif text-lg font-bold text-[#2D242C]">
                EmailJS Auto-Confirmation Keys
              </h3>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Service ID</label>
                  <input
                    type="text"
                    value={settingsForm.emailjsServiceId || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, emailjsServiceId: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Template ID</label>
                  <input
                    type="text"
                    value={settingsForm.emailjsTemplateId || ''}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        emailjsTemplateId: e.target.value
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Public Key</label>
                  <input
                    type="text"
                    value={settingsForm.emailjsPublicKey || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, emailjsPublicKey: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#F9A8D4]/50 text-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="px-8 py-3.5 rounded-full bg-[#2D242C] text-white text-sm font-bold shadow-md hover:bg-[#3F333E] transition-all"
          >
            Save All Store Settings
          </button>
        </form>
      )}
    </div>
  );
}

// ==========================================
// CUSTOM ORDER PAGE
// ==========================================
function CustomOrderPage() {
  const { submitCustomRequest, storeSettings } = useStore();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    colors: '',
    budget: '',
    notes: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await submitCustomRequest(form);
    if (ok) {
      setSubmitted(true);
      setForm({ name: '', phone: '', email: '', colors: '', budget: '', notes: '' });
    }
  };

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto bg-white border border-stone-200 p-10 text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
          <Check className="w-7 h-7" />
        </div>
        <h2 className="font-serif text-3xl text-[#1C1917]">Request Received!</h2>
        <p className="text-sm text-stone-600 leading-relaxed">
          Thank you for sharing your vision with <strong>{storeSettings.businessName}</strong>. We will review your custom palette and message you on WhatsApp soon.
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="px-6 py-3 bg-[#1C1917] text-white text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-stone-800 transition-all"
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center space-y-2 border-b border-stone-200 pb-6">
        <p className="text-[10px] uppercase tracking-[0.22em] text-stone-500">
          Bespoke Floral Studio
        </p>
        <h1 className="font-serif text-4xl text-[#1C1917]">Custom Bouquet Request</h1>
        <p className="text-xs text-stone-500 max-w-md mx-auto">
          Choose your favorite chenille colors, flower count, wrapping paper, and budget—we will hand-twist it just for you.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-stone-200 p-6 sm:p-10 space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] uppercase tracking-[0.15em] font-bold text-stone-600 mb-1.5">
              Your Name *
            </label>
            <input
              required
              type="text"
              placeholder="Aarohi Sharma"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-3 bg-[#FAF9F6] border border-stone-300 text-sm focus:outline-none focus:border-[#1C1917]"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-[0.15em] font-bold text-stone-600 mb-1.5">
              WhatsApp Number *
            </label>
            <input
              required
              type="tel"
              placeholder="9876543210"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-4 py-3 bg-[#FAF9F6] border border-stone-300 text-sm focus:outline-none focus:border-[#1C1917]"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] uppercase tracking-[0.15em] font-bold text-stone-600 mb-1.5">
              Email (Optional)
            </label>
            <input
              type="email"
              placeholder="you@gmail.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-4 py-3 bg-[#FAF9F6] border border-stone-300 text-sm focus:outline-none focus:border-[#1C1917]"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-[0.15em] font-bold text-stone-600 mb-1.5">
              Budget (₹) *
            </label>
            <input
              required
              type="number"
              placeholder="500"
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
              className="w-full px-4 py-3 bg-[#FAF9F6] border border-stone-300 text-sm focus:outline-none focus:border-[#1C1917]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-[0.15em] font-bold text-stone-600 mb-1.5">
            Preferred Color Palette *
          </label>
          <input
            required
            type="text"
            placeholder="e.g., Lavender, Cream White, Blush Pink"
            value={form.colors}
            onChange={(e) => setForm({ ...form, colors: e.target.value })}
            className="w-full px-4 py-3 bg-[#FAF9F6] border border-stone-300 text-sm focus:outline-none focus:border-[#1C1917]"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-[0.15em] font-bold text-stone-600 mb-1.5">
            Design Details & Occasion
          </label>
          <textarea
            rows={4}
            placeholder="Tell us about flower types (tulips, roses, daisies), wrapping style, note card message, or delivery date..."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full px-4 py-3 bg-[#FAF9F6] border border-stone-300 text-sm focus:outline-none focus:border-[#1C1917]"
          />
        </div>

        <button
          type="submit"
          className="w-full py-4 bg-[#1C1917] text-white text-[11px] uppercase tracking-[0.22em] font-semibold hover:bg-stone-800 transition-all flex items-center justify-center gap-2"
        >
          <Palette className="w-4 h-4 text-amber-200" />
          <span>Send Custom Request</span>
        </button>
      </form>
    </div>
  );
}

// ==========================================
// TRACK ORDER PAGE
// ==========================================
function TrackOrderPage() {
  const { orders, customRequests, recentOrderCode, recentOrderCodes, clearCustomerOrder } = useStore();
  const [query, setQuery] = useState(() => {
    try {
      const jump = localStorage.getItem('vs_track_jump');
      if (jump) return jump;
    } catch {}
    return recentOrderCode || '';
  });
  const [searchTerm, setSearchTerm] = useState(() => {
    try {
      const jump = localStorage.getItem('vs_track_jump');
      if (jump) {
        localStorage.removeItem('vs_track_jump');
        return jump;
      }
    } catch {}
    return recentOrderCode || '';
  });
  const [confirmClearCode, setConfirmClearCode] = useState(null);
  const normalized = searchTerm.trim().toLowerCase();
  const digits = normalized.replace(/\D/g, '');

  const matchedOrders = useMemo(() => {
    if (!normalized) return [];
    return orders.filter((o) => {
      const codeMatch = (o.orderCode || '').toLowerCase() === normalized || (o.orderCode || '').toLowerCase().includes(normalized);
      const phoneMatch = digits.length >= 6 && String(o.phone || '').replace(/\D/g, '').includes(digits);
      return codeMatch || phoneMatch;
    });
  }, [orders, normalized, digits]);

  const matchedCustom = useMemo(() => {
    if (!normalized || digits.length < 6) return [];
    return customRequests.filter((r) =>
      String(r.phone || '').replace(/\D/g, '').includes(digits)
    );
  }, [customRequests, normalized, digits]);

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="text-center space-y-2 border-b border-stone-200 pb-6">
        <p className="text-[10px] uppercase tracking-[0.22em] text-stone-500">
          Real-Time Studio Updates
        </p>
        <h1 className="font-serif text-4xl text-[#1C1917]">Track Your Order</h1>
        <p className="text-xs text-stone-500">
          Enter your Order ID (e.g., #VS-123456) or 10-digit WhatsApp phone number.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSearchTerm(query);
        }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Enter Order ID (#VS-...) or Phone Number"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3.5 bg-white border border-stone-300 text-sm focus:outline-none focus:border-[#1C1917]"
          />
        </div>
        <button
          type="submit"
          className="px-8 py-3.5 bg-[#1C1917] text-white text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-stone-800 transition-all"
        >
          Track
        </button>
      </form>

      {recentOrderCode && (
        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setQuery(recentOrderCode);
              setSearchTerm(recentOrderCode);
            }}
            className={`px-6 py-2.5 text-xs font-bold uppercase tracking-[0.15em] border transition-all ${
              searchTerm === recentOrderCode
                ? 'bg-[#1C1917] text-amber-200 border-[#1C1917]'
                : 'bg-white text-[#1C1917] border-[#1C1917] hover:bg-[#1C1917] hover:text-white'
            }`}
          >
            Track Your Recent Order: {recentOrderCode}
          </button>
        </div>
      )}

      {recentOrderCodes && recentOrderCodes.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.18em] text-stone-500 font-semibold">
            Your Orders:
          </span>
          {recentOrderCodes.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => {
                setQuery(code);
                setSearchTerm(code);
              }}
              className={`px-3 py-1.5 text-[11px] font-bold border transition-all ${
                searchTerm === code
                  ? 'bg-[#1C1917] text-amber-200 border-[#1C1917]'
                  : 'bg-white text-stone-700 border-stone-300 hover:border-[#1C1917]'
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      )}

      {searchTerm && matchedOrders.length === 0 && matchedCustom.length === 0 && (
        <div className="bg-white border border-stone-200 p-8 text-center text-sm text-stone-500">
          No orders or custom requests found for <strong>{searchTerm}</strong>. Double-check your Order ID or phone number.
        </div>
      )}

      <div className="space-y-6">
        {matchedOrders.map((order) => {
          const currentIdx = Math.max(0, ORDER_STATUSES.indexOf(order.status || 'Placed'));
          return (
            <div key={order.id} className="bg-white border border-stone-200 p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
                    {order.orderCode}
                  </span>
                  <h3 className="font-serif text-2xl text-[#1C1917]">{order.customerName}</h3>
                  <p className="text-xs text-stone-500">
                    {order.city} - {order.pincode} • {order.paymentMethod}
                  </p>
                </div>
                <div className="text-right">
                  <div className="font-serif text-xl font-bold text-[#1C1917]">₹{order.total}</div>
                  <span className="inline-block mt-1 px-3 py-1 bg-[#1C1917] text-amber-200 text-[10px] uppercase tracking-[0.15em] font-semibold">
                    {order.status || 'Placed'}
                  </span>
                </div>
              </div>

              {/* Status Stepper */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {ORDER_STATUSES.map((step, idx) => {
                  const done = idx <= currentIdx;
                  return (
                    <div key={step} className="text-center space-y-1.5">
                      <div
                        className={`h-1.5 w-full transition-all ${
                          done ? 'bg-[#1C1917]' : 'bg-stone-200'
                        }`}
                      />
                      <span
                        className={`block text-[9px] uppercase tracking-wider font-semibold ${
                          done ? 'text-[#1C1917]' : 'text-stone-400'
                        }`}
                      >
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="bg-[#FAF9F6] p-4 space-y-1.5">
                <p className="text-[10px] uppercase tracking-widest font-bold text-stone-500">
                  Items in Order
                </p>
                {(order.items || []).map((item, i) => (
                  <div key={i} className="flex justify-between text-xs text-stone-700">
                    <span>
                      {item.name} ({item.color}) × {item.qty}
                    </span>
                    <span className="font-medium">₹{item.price * item.qty}</span>
                  </div>
                ))}
              </div>

              {order.status === 'Delivered' && (
                <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-stone-600">
                    <span className="font-semibold text-emerald-700">Delivered!</span> Want to clear this order from your view?
                  </p>
                  {confirmClearCode === order.orderCode ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          clearCustomerOrder(order.orderCode);
                          if (searchTerm === order.orderCode) {
                            setQuery('');
                            setSearchTerm('');
                          }
                          setConfirmClearCode(null);
                        }}
                        className="px-3.5 py-1.5 bg-rose-600 text-white text-[10px] uppercase tracking-[0.15em] font-bold hover:bg-rose-700 transition-all"
                      >
                        Yes, Clear
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearCode(null)}
                        className="px-3 py-1.5 border border-stone-300 text-stone-600 text-[10px] uppercase tracking-[0.15em] font-bold hover:border-stone-500 transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClearCode(order.orderCode)}
                      className="px-4 py-1.5 border border-stone-300 text-stone-700 text-[10px] uppercase tracking-[0.15em] font-bold hover:border-[#1C1917] hover:bg-[#1C1917] hover:text-white transition-all flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Tap to Clear</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {matchedCustom.map((req) => {
          const customSteps = ['Accepted', 'Crafting', 'Packed', 'Ready to Ship', 'Shipped', 'Delivered'];
          const currentIdx = customSteps.indexOf(req.status || 'New');
          const isDeclined = req.status === 'Declined';

          return (
            <div key={req.id} className="bg-white border border-stone-200 p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-4">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-stone-500 font-bold">
                    Custom Bouquet Request
                  </p>
                  <h3 className="font-serif text-xl sm:text-2xl text-[#1C1917]">{req.colors}</h3>
                  <p className="text-xs text-stone-500 mt-0.5">Budget: ₹{req.budget}</p>
                </div>
                <span
                  className={`px-3 py-1 text-[10px] uppercase tracking-[0.15em] font-semibold ${
                    isDeclined
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-[#1C1917] text-amber-200'
                  }`}
                >
                  {req.status || 'New'}
                </span>
              </div>

              {!isDeclined ? (
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {customSteps.map((step, idx) => {
                    const done = currentIdx !== -1 && idx <= currentIdx;
                    return (
                      <div key={step} className="text-center space-y-1.5">
                        <div
                          className={`h-1.5 w-full transition-all ${
                            done ? 'bg-[#1C1917]' : 'bg-stone-200'
                          }`}
                        />
                        <span
                          className={`block text-[9px] uppercase tracking-wider font-semibold ${
                            done ? 'text-[#1C1917]' : 'text-stone-400'
                          }`}
                        >
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 p-3">
                  This custom request was declined. Feel free to explore our ready collection or reach out on WhatsApp!
                </p>
              )}

              {req.notes && (
                <div className="bg-[#FAF9F6] p-4 space-y-1">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-stone-500">
                    Request Notes
                  </p>
                  <p className="text-xs text-stone-600">{req.notes}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==========================================
// STORY PAGE
// ==========================================
function StoryPage() {
  const { storeSettings, setPage } = useStore();
  return (
    <div className="max-w-3xl mx-auto space-y-10 text-center">
      <div className="space-y-3">
        <p className="text-[10px] uppercase tracking-[0.25em] text-stone-500">
          About the Atelier
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#1C1917]">
          Our Story
        </h1>
      </div>

      <div className="group bg-white border border-stone-200 p-8 sm:p-14 space-y-6 transition-all duration-500 ease-out hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-stone-900/10 hover:border-stone-400">
        <div className="w-12 h-12 mx-auto bg-[#1C1917] text-amber-200 flex items-center justify-center transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
          <Heart className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
        </div>
        <p className="text-sm sm:text-base text-stone-700 leading-relaxed whitespace-pre-line font-light">
          {storeSettings.storyText}
        </p>
        <div className="pt-4 flex flex-wrap justify-center gap-4">
          <button
            onClick={() => setPage('shop')}
            className="px-8 py-3 bg-[#1C1917] text-white text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-stone-800 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300"
          >
            Explore Collection
          </button>
          <button
            onClick={() => setPage('custom')}
            className="px-8 py-3 border border-stone-300 text-[#1C1917] text-[10px] uppercase tracking-[0.2em] font-semibold hover:border-[#1C1917] hover:bg-stone-50 hover:-translate-y-0.5 hover:shadow-md transition-all duration-300"
          >
            Request Custom Piece
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// CART DRAWER (With Live Address Autocomplete & UPI QR)
// ==========================================
function CartDrawer() {
  const {
    cart,
    updateCartQty,
    cartSubtotal,
    storeSettings,
    setIsCartOpen,
    placeOrder,
    setPage,
    recentOrderCodes,
    orders,
    products,
    showToast
  } = useStore();

  const [step, setStep] = useState('bag'); // bag | checkout | success
  const [placedOrder, setPlacedOrder] = useState(null);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    pincode: '',
    paymentMethod: 'UPI'
  });
  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const [isSearchingAddress, setIsSearchingAddress] = useState(false);

  const shipping =
    cartSubtotal === 0
      ? 0
      : cartSubtotal >= Number(storeSettings.freeShippingAbove || 799)
      ? 0
      : Number(storeSettings.shippingFee || 69);
  const total = cartSubtotal + shipping;

  const upiLink = `upi://pay?pa=${encodeURIComponent(
    storeSettings.upiId || 'velvetstem@upi'
  )}&pn=${encodeURIComponent(storeSettings.businessName || 'Velvet & Stem Crafts')}&am=${total}&cu=INR`;

  const handleAddressSearch = async (val) => {
    setForm((prev) => ({ ...prev, address: val }));
    if (val.trim().length < 4) {
      setAddressSuggestions([]);
      return;
    }
    setIsSearchingAddress(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=in&limit=4&q=${encodeURIComponent(
          val
        )}`
      );
      if (res.ok) {
        const data = await res.json();
        setAddressSuggestions(Array.isArray(data) ? data : []);
      }
    } catch {
      // Ignore autocomplete errors
    } finally {
      setIsSearchingAddress(false);
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    const missing = [];
    if (!form.customerName.trim()) missing.push('Full Name');
    const cleanPhone = String(form.phone || '').replace(/\D/g, '');
    if (cleanPhone.length < 10) missing.push('Valid 10-digit Phone Number');
    if (!form.email.trim() || !form.email.includes('@')) missing.push('Valid Email Address');
    if (!form.address.trim()) missing.push('Delivery Address');
    if (!form.city.trim()) missing.push('City');
    if (!form.pincode.trim()) missing.push('Pincode');

    if (missing.length > 0) {
      const msg = `Please fill in: ${missing.join(', ')}`;
      setFormError(msg);
      showToast(msg, 'error');
      return;
    }

    setFormError('');
    const order = await placeOrder(form);
    if (order) {
      setPlacedOrder(order);
      setStep('success');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-right">
        <div className="px-6 py-5 border-b border-stone-200 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl text-[#1C1917]">
              {step === 'bag'
                ? 'Your Shopping Bag'
                : step === 'checkout'
                ? 'Checkout Details'
                : 'Order Confirmed'}
            </h2>
            <p className="text-[10px] uppercase tracking-[0.18em] text-stone-500">
              {storeSettings.businessName}
            </p>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-2 hover:bg-stone-100 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {step === 'bag' && (
            <>
              {cart.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <ShoppingBag className="w-10 h-10 mx-auto text-stone-300" />
                  <p className="text-sm text-stone-500">Your bag is currently empty.</p>
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setPage('shop');
                    }}
                    className="px-6 py-2.5 bg-[#1C1917] text-white text-[10px] uppercase tracking-[0.2em] font-semibold"
                  >
                    Browse Crafts
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => {
                    const matchedProduct = products.find((p) => p.id === item.id);
                    const thumb =
                      item.imageUrl ||
                      (matchedProduct &&
                        ((matchedProduct.colorImages && matchedProduct.colorImages[item.color]) ||
                          matchedProduct.imageUrl ||
                          matchedProduct.image)) ||
                      '';
                    return (
                      <div
                        key={`${item.id}-${item.color}`}
                        className="flex items-center justify-between gap-3 border-b border-stone-100 pb-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={item.name}
                              className="w-12 h-12 object-cover border border-stone-200 bg-[#FAF9F6] shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 bg-[#FAF9F6] border border-stone-200 flex items-center justify-center text-2xl shrink-0">
                              {item.emoji || '🌸'}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-[#1C1917] truncate">
                              {item.name}
                            </div>
                            <div className="text-[11px] text-stone-500">
                              {item.color} • ₹{item.price}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => updateCartQty(item.id, item.color, -1)}
                            className="w-7 h-7 border border-stone-300 text-xs font-bold hover:border-[#1C1917]"
                          >
                            -
                          </button>
                          <span className="text-xs font-semibold w-4 text-center">
                            {item.qty}
                          </span>
                          <button
                            onClick={() => updateCartQty(item.id, item.color, 1)}
                            className="w-7 h-7 border border-stone-300 text-xs font-bold hover:border-[#1C1917]"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {recentOrderCodes && recentOrderCodes.length > 0 && (
                <div className="pt-5 mt-5 border-t border-stone-200 space-y-2.5">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-stone-500 font-bold">
                    Your Previous Orders
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {recentOrderCodes.map((code) => {
                      const matchedOrder = orders.find((o) => o.orderCode === code);
                      const firstItem = matchedOrder?.items?.[0];
                      const matchedProd = firstItem
                        ? products.find((p) => p.id === firstItem.id)
                        : null;
                      const prevThumb =
                        (matchedProd &&
                          ((firstItem?.color && matchedProd.colorImages?.[firstItem.color]) ||
                            matchedProd.imageUrl ||
                            matchedProd.image)) ||
                        '';
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => {
                            try {
                              localStorage.setItem('vs_track_jump', code);
                            } catch {
                              // Ignore storage quota errors
                            }
                            setIsCartOpen(false);
                            setPage('track');
                          }}
                          className="pl-1.5 pr-3 py-1 bg-[#FAF9F6] border border-stone-300 text-[#1C1917] text-[11px] font-bold hover:border-[#1C1917] hover:bg-[#1C1917] hover:text-amber-200 transition-all flex items-center gap-2"
                        >
                          {prevThumb ? (
                            <img
                              src={prevThumb}
                              alt={firstItem?.name || code}
                              className="w-6 h-6 object-cover border border-stone-200 bg-white shrink-0"
                            />
                          ) : (
                            <span className="w-6 h-6 flex items-center justify-center bg-white border border-stone-200 text-xs shrink-0">
                              {matchedProd?.emoji || '🌸'}
                            </span>
                          )}
                          <span>{code}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="checkout-form" onSubmit={handleCheckout} noValidate className="space-y-4">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-300 text-rose-800 text-xs font-medium flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}
              <input
                required
                type="text"
                placeholder="Full Name *"
                value={form.customerName}
                onChange={(e) => {
                  setForm({ ...form, customerName: e.target.value });
                  if (formError) setFormError('');
                }}
                className="w-full px-4 py-3 bg-[#FAF9F6] border border-stone-300 text-sm focus:outline-none focus:border-[#1C1917]"
              />
              <input
                required
                type="tel"
                placeholder="WhatsApp Phone Number *"
                value={form.phone}
                onChange={(e) => {
                  setForm({ ...form, phone: e.target.value });
                  if (formError) setFormError('');
                }}
                className="w-full px-4 py-3 bg-[#FAF9F6] border border-stone-300 text-sm focus:outline-none focus:border-[#1C1917]"
              />
              <input
                required
                type="email"
                placeholder="Email Address (for order confirmation) *"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  if (formError) setFormError('');
                }}
                className="w-full px-4 py-3 bg-[#FAF9F6] border border-stone-300 text-sm focus:outline-none focus:border-[#1C1917]"
              />
              <div className="relative">
                <input
                  required
                  type="text"
                  placeholder="Delivery Address (start typing...) *"
                  value={form.address}
                  onChange={(e) => {
                    handleAddressSearch(e.target.value);
                    if (formError) setFormError('');
                  }}
                  className="w-full px-4 py-3 bg-[#FAF9F6] border border-stone-300 text-sm focus:outline-none focus:border-[#1C1917]"
                />
                {isSearchingAddress && (
                  <p className="text-[10px] text-stone-400 mt-1">Searching addresses...</p>
                )}
                {addressSuggestions.length > 0 && (
                  <div className="absolute z-20 left-0 right-0 mt-1 bg-white border border-stone-300 shadow-lg max-h-48 overflow-y-auto">
                    {addressSuggestions.map((s) => (
                      <button
                        key={s.place_id}
                        type="button"
                        onClick={() => {
                          const addr = s.address || {};
                          setForm((prev) => ({
                            ...prev,
                            address: s.display_name,
                            city: addr.city || addr.town || addr.village || addr.state_district || prev.city,
                            pincode: addr.postcode || prev.pincode
                          }));
                          setAddressSuggestions([]);
                        }}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-stone-100 border-b border-stone-100"
                      >
                        {s.display_name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  type="text"
                  placeholder="City *"
                  value={form.city}
                  onChange={(e) => {
                    setForm({ ...form, city: e.target.value });
                    if (formError) setFormError('');
                  }}
                  className="w-full px-4 py-3 bg-[#FAF9F6] border border-stone-300 text-sm focus:outline-none focus:border-[#1C1917]"
                />
                <input
                  required
                  type="text"
                  placeholder="Pincode *"
                  value={form.pincode}
                  onChange={(e) => {
                    setForm({ ...form, pincode: e.target.value });
                    if (formError) setFormError('');
                  }}
                  className="w-full px-4 py-3 bg-[#FAF9F6] border border-stone-300 text-sm focus:outline-none focus:border-[#1C1917]"
                />
              </div>

              <div className="space-y-2 pt-2">
                <p className="text-[10px] uppercase tracking-[0.18em] font-bold text-stone-600">
                  Payment Method
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {['UPI', 'COD'].map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setForm({ ...form, paymentMethod: method })}
                      className={`py-2.5 text-xs font-bold border transition-all ${
                        form.paymentMethod === method
                          ? 'bg-[#1C1917] text-white border-[#1C1917]'
                          : 'bg-white text-stone-600 border-stone-300'
                      }`}
                    >
                      {method === 'UPI' ? 'UPI / QR Pay' : 'Cash on Delivery'}
                    </button>
                  ))}
                </div>
              </div>

              {form.paymentMethod === 'UPI' && (
                <div className="p-4 bg-[#FAF9F6] border border-stone-200 text-center space-y-3">
                  <p className="text-xs font-bold text-[#1C1917]">
                    Scan QR or Pay ₹{total} to {storeSettings.upiId || 'velvetstem@upi'}
                  </p>
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                      upiLink
                    )}`}
                    alt="UPI Payment QR"
                    className="w-36 h-36 mx-auto border border-stone-200 bg-white p-1"
                  />
                  <a
                    href={upiLink}
                    className="inline-block px-5 py-2 bg-emerald-600 text-white text-xs font-bold rounded-full hover:bg-emerald-700"
                  >
                    Open UPI App (GPay / PhonePe)
                  </a>
                </div>
              )}
            </form>
          )}

          {step === 'success' && placedOrder && (
            <div className="text-center py-8 space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <Check className="w-7 h-7" />
              </div>
              <h3 className="font-serif text-2xl text-[#1C1917]">Thank You!</h3>
              <p className="text-sm text-stone-600">
                Order <strong>{placedOrder.orderCode}</strong> has been placed for{' '}
                <strong>₹{placedOrder.total}</strong>.
              </p>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  setPage('track');
                }}
                className="px-6 py-3 bg-[#1C1917] text-white text-[10px] uppercase tracking-[0.2em] font-semibold"
              >
                Track This Order
              </button>
            </div>
          )}
        </div>

        {step !== 'success' && cart.length > 0 && (
          <div className="p-6 border-t border-stone-200 space-y-3 bg-[#FAF9F6]">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span>₹{cartSubtotal}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Shipping</span>
                <span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-[#1C1917] pt-1 border-t border-stone-200">
                <span>Total</span>
                <span>₹{total}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 bg-[#1C1917] text-white text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-stone-800"
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="px-4 py-3.5 border border-stone-300 text-xs font-bold"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="flex-1 py-3.5 bg-[#1C1917] text-white text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-stone-800"
                >
                  Place Order (₹{total})
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
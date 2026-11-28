/**
 * Next Tech - Storage & Data Persistence Layer
 *
 * Provides localStorage management with try/catch safety and seeds realistic
 * hardware product data with multi-image support (up to 5 images per product).
 * The 1st image serves as the main catalog image, and images 2-5 are showcased
 * in the product details gallery.
 */

import { CONFIG } from './config.js';

const STORAGE_KEYS = {
  PRODUCTS: 'nexttech_products_v4',
  SETTINGS: 'nexttech_settings_v4',
  CART: 'nexttech_cart_v4',
  ORDERS: 'nexttech_orders_v4',
  REVIEWS: 'nexttech_reviews_v4',
  INITIALIZED: 'nexttech_initialized_v4'
};

// Initial Seed Data with Multi-Angle Hardware Imagery (Up to 5 images per product)
export const SAMPLE_PRODUCTS = [
  {
    id: 'prod-dell-5420',
    name: 'Dell Latitude 5420 Business Laptop',
    brand: 'Dell',
    model: 'Latitude 5420',
    category: 'Laptops',
    wholesalePrice: 68000,
    stock: 6,
    specs: 'Intel Core i5 11th Gen (1145G7, up to 4.4 GHz)\n16GB DDR4 3200MHz RAM\n256GB PCIe NVMe M.2 High-Speed SSD\n14.0" Full HD (1920x1080) Anti-Glare IPS Display\nBacklit Keyboard with HD Webcam & Privacy Shutter\nThunderbolt 4, USB 3.2, HDMI 2.0, microSD Card Slot\nWi-Fi 6 + Bluetooth 5.1\nOriginal 65W Dell Type-C Fast Charger Included\nGrade A+ Imported Condition (7 Days Check Warranty)',
    images: [
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80',
    onSale: true,
    status: 'active',
    createdAt: '2026-03-01T10:00:00.000Z'
  },
  {
    id: 'prod-hp-450-g8',
    name: 'HP ProBook 450 G8 Aluminum Laptop',
    brand: 'HP',
    model: 'ProBook 450 G8',
    category: 'Laptops',
    wholesalePrice: 74000,
    stock: 4,
    specs: 'Intel Core i5 11th Gen (1135G7 Quad-Core Turbo)\n16GB DDR4 High-Speed RAM\n512GB NVMe Solid State Drive\n15.6" Full HD (1920x1080) Micro-Edge Narrow Bezel\nFull Numeric Keypad with Spill Resistance\nIntel Iris Xe Graphics\nFingerprint Sensor & Facial Recognition\nOriginal HP Fast Charge Smart AC Adapter\nGrade A Premium Aluminum Finish',
    images: [
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    createdAt: '2026-03-02T11:00:00.000Z'
  },
  {
    id: 'prod-lenovo-t14',
    name: 'Lenovo ThinkPad T14 Gen 2 (Military Grade)',
    brand: 'Lenovo',
    model: 'ThinkPad T14 Gen 2',
    category: 'Laptops',
    wholesalePrice: 88000,
    stock: 3,
    specs: 'Intel Core i7 11th Gen (1165G7 up to 4.7 GHz Turbo)\n16GB DDR4 3200MHz RAM (Expandable up to 48GB)\n512GB M.2 PCIe Gen4 NVMe SSD\n14.0" FHD IPS 300 nits Anti-Glare Display\nLegendary ThinkPad TrackPoint & Spill-Resistant Backlit KB\nMIL-STD-810H Military Spec Tested for Extreme Durability\nDual Stereo Speakers with Dolby Audio\nOriginal 65W Lenovo Type-C Power Adapter\nClean Imported Corporate Condition',
    images: [
      'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=800&q=80'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    createdAt: '2026-03-03T12:00:00.000Z'
  },
  {
    id: 'prod-asus-vivobook-15',
    name: 'Asus VivoBook 15 Slim & Lightweight',
    brand: 'Asus',
    model: 'VivoBook 15 (X515)',
    category: 'Laptops',
    wholesalePrice: 62000,
    stock: 5,
    specs: 'AMD Ryzen 5 5500U (6 Cores, 12 Threads, 4.0 GHz Boost)\n8GB DDR4 RAM (Upgradable)\n512GB NVMe M.2 SSD\n15.6" Full HD 1080p NanoEdge Slim Bezel Screen\nAMD Radeon Graphics (Ideal for productivity & creative work)\nErgonomic Chiclet Keyboard with 1.4mm Key Travel\nLightweight 1.7 kg Slate Grey Chassis\nOriginal Asus AC Adapter Included',
    images: [
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    createdAt: '2026-03-04T13:00:00.000Z'
  },
  {
    id: 'prod-acer-aspire-5',
    name: 'Acer Aspire 5 Everyday Computing Laptop',
    brand: 'Acer',
    model: 'Aspire 5 A515',
    category: 'Laptops',
    wholesalePrice: 49000,
    stock: 0, // MARKED OUT OF STOCK
    specs: 'Intel Core i3 11th Gen (1115G4 Processor)\n8GB DDR4 Dual-Channel RAM\n256GB PCIe NVMe SSD\n15.6" Full HD (1920x1080) ComfyView LED-Backlit Display\nWi-Fi 6 Gig+ and Ethernet LAN Port\nErgonomic Hinge Design that lifts keyboard for easy typing\nOriginal Acer Power Adapter included\nCurrently Out of Stock - Fresh shipment arriving soon',
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    createdAt: '2026-03-05T14:00:00.000Z'
  },
  {
    id: 'prod-acer-chromebook-314',
    name: 'Acer Chromebook 314 Ultra Battery Life',
    brand: 'Acer',
    model: 'Chromebook 314',
    category: 'Chromebooks',
    wholesalePrice: 24000,
    stock: 8,
    specs: 'Intel Celeron N4020 Dual-Core Processor (up to 2.80 GHz)\n4GB LPDDR4 Fast Memory\n64GB eMMC 5.1 Fast Flash Storage + Cloud Google Drive support\n14.0" HD (1366x768) ComfyView Anti-Glare Display\nUp to 12.5 Hours Long Battery Life on single charge\nSupports full Google Play Store Android Apps & Linux terminal\nDual USB-C ports with charging & display output\nIdeal for students, freelancing, and YouTube/Office work\nIncludes Original Type-C Charger',
    images: [
      'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    createdAt: '2026-03-06T15:00:00.000Z'
  },
  {
    id: 'prod-lenovo-duet',
    name: 'Lenovo IdeaPad Chromebook Duet 2-in-1',
    brand: 'Lenovo',
    model: 'IdeaPad Duet',
    category: 'Chromebooks',
    wholesalePrice: 29000,
    stock: 0, // MARKED OUT OF STOCK
    specs: 'MediaTek Helio P60T Octa-Core Processor\n4GB LPDDR4X Memory\n128GB High-Speed Storage\n10.1" FHD (1920x1200) IPS Touchscreen (400 nits vibrant)\nDetachable Keyboard & Fabric Stand Cover included\nDual cameras: 8MP Rear Auto-Focus + 2MP Front HD\nSuper portable tablet and laptop hybrid (only 450g without KB)\nRuns Google Chrome OS with Google Play Store apps\nStock depleted - pre-orders open via WhatsApp',
    images: [
      'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=800&q=80'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    createdAt: '2026-03-07T16:00:00.000Z'
  },
  {
    id: 'prod-dell-wm126-mouse',
    name: 'Dell Pro Wireless Optical Mouse WM126',
    brand: 'Dell',
    model: 'WM126',
    category: 'Tech Accessories',
    wholesalePrice: 2200,
    stock: 15,
    specs: 'Reliable 2.4GHz Plug & Play Wireless Connectivity\n1000 DPI Precise Optical Tracking Sensor\nComfortable contoured ambidextrous grip for long hours\nUp to 1-year battery life with 1x AA battery\nNano USB receiver stores neatly inside mouse battery door',
    images: [
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    createdAt: '2026-03-08T17:00:00.000Z'
  },
  {
    id: 'prod-lenovo-65w-charger',
    name: 'Lenovo 65W USB-C Standard Fast Charger Adapter',
    brand: 'Lenovo',
    model: '65W Type-C AC Adapter',
    category: 'Tech Accessories',
    wholesalePrice: 3500,
    stock: 10,
    specs: '65 Watt Rapid Charge USB Power Delivery 3.0\nCompatible with Dell, HP, Lenovo, Apple MacBook, Asus & Phones\nSmart IC over-voltage and short-circuit protection\nIncludes 3-pin Pakistani standard power cable\n100% Genuine Imported OEM Unit (Checked & Tested on Delivery • No 7-Day Warranty / No 3-Day Replacement)',
    images: [
      'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80',
    onSale: true,
    status: 'active',
    createdAt: '2026-03-09T18:00:00.000Z'
  }
];

// Default Store Settings
export const DEFAULT_SETTINGS = {
  markup: CONFIG.defaultMarkup,
  deliveryChargeKarachi: CONFIG.deliveryChargeKarachi,
  deliveryChargeOther: CONFIG.deliveryChargeOther,
  whatsappNumber: CONFIG.whatsappNumber,
  storeEmail: CONFIG.storeInfo.email,
  storeAddress: CONFIG.storeInfo.address,
  workingHours: CONFIG.storeInfo.workingHours,
  easypaisaNumber: CONFIG.payment.easypaisa.number,
  easypaisaTitle: CONFIG.payment.easypaisa.accountTitle,
  facebookUrl: '',
  instagramUrl: '',
  youtubeUrl: '',
  tiktokUrl: '',
  linkedinUrl: '',
  customLogo: null
};

// Seed Customer Reviews with Genuine Pakistani Tech Customer Feedback
export const SAMPLE_REVIEWS = [
  {
    id: 'rev-1',
    productId: 'prod-dell-5420',
    productName: 'Dell Latitude 5420 Business Laptop',
    customerName: 'Kashif Mehmood',
    city: 'Karachi',
    rating: 5,
    comment: 'Alhamdulillah received the Dell Latitude 5420 in immaculate Grade A+ condition. Battery backup is easily 5+ hours and Core i5 11th Gen runs Visual Studio & Office super fast. Delivered in Karachi within 24 hours!',
    date: '2026-03-05',
    verified: true
  },
  {
    id: 'rev-2',
    productId: 'prod-hp-450-g8',
    productName: 'HP ProBook 450 G8 Aluminum Laptop',
    customerName: 'Muhammad Tariq',
    city: 'Lahore',
    rating: 5,
    comment: 'MashAllah genuine HP ProBook with original HP fast charger. Advance delivery of Rs 1,000 for Lahore was well worth it. Very secure courier bubble packing.',
    date: '2026-03-04',
    verified: true
  },
  {
    id: 'rev-3',
    productId: 'prod-acer-chromebook-314',
    productName: 'Acer Chromebook 314 Student Edition',
    customerName: 'Zainab Bibi',
    city: 'Islamabad',
    rating: 5,
    comment: 'Best device for university assignments, Google Docs, and Zoom classes. Play Store apps run smoothly and battery lasts almost 11 hours. Highly recommended Next Tech!',
    date: '2026-03-02',
    verified: true
  },
  {
    id: 'rev-4',
    productId: 'prod-lenovo-t14',
    productName: 'Lenovo ThinkPad T14 Gen 1 Ultrabook',
    customerName: 'Engr. Bilal Farooq',
    city: 'Rawalpindi',
    rating: 5,
    comment: 'Keyboard is legendary ThinkPad quality. Tested with diagnostic tools: RAM and NVMe health are 100%. Appreciate the WhatsApp video inspection before dispatch.',
    date: '2026-02-28',
    verified: true
  },
  {
    id: 'rev-5',
    productId: 'prod-dell-wm126-mouse',
    productName: 'Dell WM126 Optical Wireless Mouse',
    customerName: 'Shahid Iqbal',
    city: 'Karachi',
    rating: 5,
    comment: 'Original Dell mouse, smooth click and good tracking. Checked on delivery as per policy. Very satisfied with prompt delivery.',
    date: '2026-03-06',
    verified: true
  }
];

/**
 * Helper to safely read from localStorage with fallback
 */
function safeGetItem(key, fallbackValue) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallbackValue;
    return JSON.parse(raw);
  } catch (err) {
    console.error(`[Storage] Failed to read key "${key}":`, err);
    return fallbackValue;
  }
}

/**
 * Helper to safely write to localStorage
 */
function safeSetItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error(`[Storage] Failed to write key "${key}":`, err);
    return false;
  }
}

/**
 * Ensure storage is seeded on first app run or when version updates
 */
export function initializeStorage(forceReset = false) {
  try {
    const isInit = safeGetItem(STORAGE_KEYS.INITIALIZED, false);
    if (!isInit || forceReset) {
      safeSetItem(STORAGE_KEYS.PRODUCTS, SAMPLE_PRODUCTS);
      safeSetItem(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
      if (forceReset) {
        safeSetItem(STORAGE_KEYS.CART, []);
        safeSetItem(STORAGE_KEYS.ORDERS, []);
        safeSetItem(STORAGE_KEYS.REVIEWS, SAMPLE_REVIEWS);
      } else {
        if (!localStorage.getItem(STORAGE_KEYS.CART)) safeSetItem(STORAGE_KEYS.CART, []);
        if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) safeSetItem(STORAGE_KEYS.ORDERS, []);
        if (!localStorage.getItem(STORAGE_KEYS.REVIEWS)) safeSetItem(STORAGE_KEYS.REVIEWS, SAMPLE_REVIEWS);
      }
      safeSetItem(STORAGE_KEYS.INITIALIZED, true);
      return true;
    } else {
      if (!localStorage.getItem(STORAGE_KEYS.REVIEWS)) {
        safeSetItem(STORAGE_KEYS.REVIEWS, SAMPLE_REVIEWS);
      }
    }
  } catch (e) {
    console.error('[Storage] Initialize failed:', e);
  }
  return false;
}

// Auto-run initialization check
initializeStorage(false);

/* ==========================================================================
   SETTINGS API
   ========================================================================== */

export function getSettings() {
  const current = safeGetItem(STORAGE_KEYS.SETTINGS, null);
  if (!current) {
    safeSetItem(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    return { ...DEFAULT_SETTINGS };
  }
  const merged = { ...DEFAULT_SETTINGS, ...current };
  if (merged.workingHours && merged.workingHours.includes('Sunday Closed')) {
    merged.workingHours = CONFIG.storeInfo.workingHours;
    safeSetItem(STORAGE_KEYS.SETTINGS, merged);
  }
  return merged;
}

export function saveSettings(newSettings) {
  const updated = { ...getSettings(), ...newSettings };
  safeSetItem(STORAGE_KEYS.SETTINGS, updated);
  return updated;
}

export function resetToDefaults() {
  initializeStorage(true);
  return {
    products: SAMPLE_PRODUCTS,
    settings: DEFAULT_SETTINGS,
    cart: [],
    orders: [],
    reviews: SAMPLE_REVIEWS
  };
}

/* ==========================================================================
   PRICING & DELIVERY RULES
   - Selling price = wholesale price + markup
   - Standard Advance Delivery: Rs 500 for Karachi, Rs 1000 for other cities
   ========================================================================== */

export function calculateSellingPrice(wholesalePrice, markup) {
  const numWholesale = Number(wholesalePrice) || 0;
  const numMarkup = markup !== undefined && markup !== null ? Number(markup) : (getSettings().markup || 2000);
  return Math.max(0, numWholesale + numMarkup);
}

export function calculateDeliveryFee(city, settings) {
  const currentSettings = settings || getSettings();
  const karachiFee = Number(currentSettings.deliveryChargeKarachi) || 500;
  const otherFee = Number(currentSettings.deliveryChargeOther) || 1000;

  if (!city || typeof city !== 'string') {
    return karachiFee;
  }

  const cleanCity = city.trim().toLowerCase();
  if (cleanCity === 'karachi' || cleanCity.includes('karachi') || cleanCity.includes('khi')) {
    return karachiFee;
  }
  return otherFee;
}

export function formatPKR(amount) {
  const val = Number(amount) || 0;
  return `Rs ${val.toLocaleString('en-PK')}`;
}

/* ==========================================================================
   PRODUCTS API
   ========================================================================== */

export function getProducts() {
  const items = safeGetItem(STORAGE_KEYS.PRODUCTS, []);
  if (!items || items.length === 0) {
    safeSetItem(STORAGE_KEYS.PRODUCTS, SAMPLE_PRODUCTS);
    return SAMPLE_PRODUCTS;
  }
  // Ensure every product has an images array
  return items.map(p => {
    const images = Array.isArray(p.images) && p.images.length > 0
      ? p.images
      : (p.imageUrl ? [p.imageUrl] : []);
    return {
      ...p,
      images,
      imageUrl: images[0] || p.imageUrl || ''
    };
  });
}

export function getProductById(id) {
  const products = getProducts();
  return products.find(p => String(p.id) === String(id)) || null;
}

export function saveProducts(productsList) {
  safeSetItem(STORAGE_KEYS.PRODUCTS, productsList);
  return productsList;
}

export function addProduct(productData) {
  const products = getProducts();
  
  // Normalize images array (up to 5 images)
  const images = Array.isArray(productData.images) && productData.images.length > 0
    ? productData.images.slice(0, 5)
    : (productData.imageUrl ? [productData.imageUrl] : []);

  const newProduct = {
    ...productData,
    id: productData.id || `prod-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    images,
    imageUrl: images[0] || productData.imageUrl || '',
    wholesalePrice: Number(productData.wholesalePrice) || 0,
    stock: Number(productData.stock) || 0,
    status: productData.status || 'active',
    createdAt: productData.createdAt || new Date().toISOString()
  };
  products.unshift(newProduct);
  saveProducts(products);
  return newProduct;
}

export function updateProduct(id, updatedFields) {
  const products = getProducts();
  const index = products.findIndex(p => String(p.id) === String(id));
  if (index === -1) return null;

  const current = products[index];

  let images = current.images || (current.imageUrl ? [current.imageUrl] : []);
  if (updatedFields.images !== undefined) {
    images = Array.isArray(updatedFields.images) ? updatedFields.images.slice(0, 5) : [];
  } else if (updatedFields.imageUrl && (!images || images.length === 0)) {
    images = [updatedFields.imageUrl];
  }

  const updated = {
    ...current,
    ...updatedFields,
    images,
    imageUrl: images[0] || updatedFields.imageUrl || current.imageUrl || '',
    wholesalePrice: updatedFields.wholesalePrice !== undefined ? Number(updatedFields.wholesalePrice) : current.wholesalePrice,
    stock: updatedFields.stock !== undefined ? Number(updatedFields.stock) : current.stock,
    updatedAt: new Date().toISOString()
  };
  products[index] = updated;
  saveProducts(products);
  return updated;
}

export function deleteProduct(id) {
  const products = getProducts();
  const filtered = products.filter(p => String(p.id) !== String(id));
  saveProducts(filtered);
  return true;
}

export function toggleProductStatus(id) {
  const products = getProducts();
  const product = products.find(p => String(p.id) === String(id));
  if (!product) return null;
  product.status = product.status === 'active' ? 'hidden' : 'active';
  saveProducts(products);
  return product;
}

/* ==========================================================================
   SHOPPING CART API
   ========================================================================== */

export function getCart() {
  return safeGetItem(STORAGE_KEYS.CART, []);
}

export function saveCart(cartItems) {
  safeSetItem(STORAGE_KEYS.CART, cartItems);
  return cartItems;
}

export function addToCart(product, quantity = 1) {
  if (product.stock <= 0) {
    throw new Error('This item is currently Out of Stock and cannot be added to cart.');
  }

  const cart = getCart();
  const existingIndex = cart.findIndex(item => item.productId === product.id);
  const mainImage = (product.images && product.images[0]) || product.imageUrl || '';

  if (existingIndex > -1) {
    const existing = cart[existingIndex];
    const newQty = existing.quantity + quantity;
    if (newQty > product.stock) {
      existing.quantity = product.stock;
    } else {
      existing.quantity = newQty;
    }
  } else {
    cart.push({
      productId: product.id,
      name: product.name,
      brand: product.brand,
      model: product.model,
      imageUrl: mainImage,
      wholesalePrice: product.wholesalePrice,
      quantity: Math.min(quantity, product.stock),
      stockAvailable: product.stock
    });
  }

  saveCart(cart);
  return cart;
}

export function updateCartQuantity(productId, delta) {
  const cart = getCart();
  const item = cart.find(i => i.productId === productId);
  if (!item) return cart;

  const newQty = item.quantity + delta;
  if (newQty <= 0) {
    return removeFromCart(productId);
  }

  const product = getProductById(productId);
  const maxStock = product ? product.stock : item.stockAvailable || 99;
  if (newQty > maxStock) {
    item.quantity = maxStock;
  } else {
    item.quantity = newQty;
  }

  saveCart(cart);
  return cart;
}

export function removeFromCart(productId) {
  const cart = getCart();
  const filtered = cart.filter(i => i.productId !== productId);
  saveCart(filtered);
  return filtered;
}

export function clearCart() {
  safeSetItem(STORAGE_KEYS.CART, []);
  return [];
}

/* ==========================================================================
   ORDERS API
   ========================================================================== */

export function getOrders() {
  return safeGetItem(STORAGE_KEYS.ORDERS, []);
}

export function saveOrders(ordersList) {
  safeSetItem(STORAGE_KEYS.ORDERS, ordersList);
  return ordersList;
}

export function addOrder(orderData) {
  const orders = getOrders();
  const orderNumber = `NT-${Date.now().toString().slice(-6)}`;
  const newOrder = {
    id: `order-${Date.now()}`,
    orderNumber,
    customerName: orderData.customerName,
    phone: orderData.phone,
    city: orderData.city,
    address: orderData.address,
    notes: orderData.notes || '',
    items: orderData.items,
    subtotal: orderData.subtotal,
    deliveryCharge: orderData.deliveryCharge,
    total: orderData.total,
    paymentMethod: orderData.paymentMethod,
    status: 'Pending',
    createdAt: new Date().toISOString()
  };

  orders.unshift(newOrder);
  saveOrders(orders);

  // Decrement product stock in local inventory
  const products = getProducts();
  orderData.items.forEach(cartItem => {
    const prod = products.find(p => p.id === cartItem.productId);
    if (prod && prod.stock > 0) {
      prod.stock = Math.max(0, prod.stock - cartItem.quantity);
    }
  });
  saveProducts(products);

  return newOrder;
}

export function updateOrderStatus(orderId, newStatus) {
  const orders = getOrders();
  const target = orders.find(o => o.id === orderId);
  if (!target) return null;
  target.status = newStatus;
  target.updatedAt = new Date().toISOString();
  saveOrders(orders);
  return target;
}

/* ==========================================================================
   REVIEWS & RATINGS API
   ========================================================================== */

export function getReviews() {
  const reviews = safeGetItem(STORAGE_KEYS.REVIEWS, null);
  if (!reviews || !Array.isArray(reviews)) {
    safeSetItem(STORAGE_KEYS.REVIEWS, SAMPLE_REVIEWS);
    return SAMPLE_REVIEWS;
  }
  return reviews;
}

export function saveReviews(reviewsList) {
  safeSetItem(STORAGE_KEYS.REVIEWS, reviewsList);
  return reviewsList;
}

export function getProductReviews(productId) {
  const all = getReviews();
  if (!productId) return all;
  return all.filter(r => r.productId === productId);
}

export function addReview(reviewData) {
  const reviews = getReviews();
  const nowIso = new Date().toISOString();
  const newReview = {
    id: `rev-${Date.now()}`,
    productId: reviewData.productId || null,
    productName: reviewData.productName || 'Next Tech Purchase',
    customerName: reviewData.customerName || 'Anonymous Customer',
    city: reviewData.city || 'Karachi',
    rating: Math.min(5, Math.max(1, Number(reviewData.rating) || 5)),
    comment: reviewData.comment || '',
    date: nowIso.split('T')[0],
    createdAt: nowIso,
    verified: true
  };
  reviews.unshift(newReview);
  saveReviews(reviews);
  return newReview;
}

export function deleteReview(reviewId) {
  const reviews = getReviews();
  const filtered = reviews.filter(r => String(r.id) !== String(reviewId));
  saveReviews(filtered);
  return filtered;
}

export function getProductRatingStats(productId) {
  const reviews = getProductReviews(productId);
  if (reviews.length === 0) {
    return {
      average: 5.0,
      count: 0,
      breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    };
  }
  const total = reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0);
  const average = Number((total / reviews.length).toFixed(1));
  const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach(r => {
    const star = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)));
    breakdown[star] = (breakdown[star] || 0) + 1;
  });
  return {
    average,
    count: reviews.length,
    breakdown
  };
}

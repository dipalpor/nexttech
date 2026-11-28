/**
 * Next Tech - Firebase Firestore Live Real-time Sync Service
 * Real-time listeners (onSnapshot) for instant live updates across devices and tabs.
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  getDocFromServer
} from 'firebase/firestore';
import { db, auth } from './firebase.js';
import { CONFIG } from './config.js';
import { SAMPLE_PRODUCTS, DEFAULT_SETTINGS, SAMPLE_REVIEWS } from './storage.js';

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

/**
 * Mandatory Error Handler conforming to FirestoreErrorInfo spec
 */
export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Validate Connection to Firestore on startup
 */
export async function validateFirestoreConnection() {
  try {
    await getDocFromServer(doc(db, 'settings', 'store'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn("Firestore client is offline, using local cache / fallback.");
    }
    return false;
  }
}

/**
 * Seed initial sample products to Firestore if collection is empty
 */
async function seedInitialProductsIfEmpty() {
  try {
    const productsCol = collection(db, 'products');
    const snapshot = await getDocs(productsCol);
    if (snapshot.empty) {
      console.log('Seeding initial products to Firestore...');
      for (const prod of SAMPLE_PRODUCTS) {
        await setDoc(doc(db, 'products', prod.id), prod);
      }
    }
  } catch (err) {
    console.warn('Notice during initial product check (will use fallback):', err);
  }
}

/**
 * Seed initial settings to Firestore if doc is empty
 */
async function seedInitialSettingsIfEmpty() {
  try {
    const settingsDocRef = doc(db, 'settings', 'store');
    const docSnap = await getDoc(settingsDocRef);
    if (!docSnap.exists()) {
      console.log('Seeding initial store settings to Firestore...');
      await setDoc(settingsDocRef, DEFAULT_SETTINGS);
    }
  } catch (err) {
    console.warn('Notice during initial settings check:', err);
  }
}

let hasLoadedInitialReviews = false;

/**
 * Seed initial reviews to Firestore if collection is empty
 */
async function seedInitialReviewsIfEmpty() {
  try {
    const reviewsCol = collection(db, 'reviews');
    const snapshot = await getDocs(reviewsCol);
    if (snapshot.empty) {
      console.log('Seeding initial reviews to Firestore...');
      for (const rev of SAMPLE_REVIEWS) {
        await setDoc(doc(db, 'reviews', rev.id), rev);
      }
    }
    hasLoadedInitialReviews = true;
  } catch (err) {
    hasLoadedInitialReviews = true;
    console.warn('Notice during initial reviews check:', err);
  }
}

// Kick off automatic initial seeding once
seedInitialProductsIfEmpty();
seedInitialSettingsIfEmpty();
seedInitialReviewsIfEmpty();

/**
 * Subscribe to real-time live product updates
 * Invokes callback whenever any product is added, updated, or deleted in Firestore
 */
export function subscribeToProducts(onProductsUpdate) {
  const productsCol = collection(db, 'products');
  return onSnapshot(
    productsCol,
    (snapshot) => {
      if (snapshot.empty) {
        // Fallback to SAMPLE_PRODUCTS if newly initialized
        onProductsUpdate(SAMPLE_PRODUCTS);
        return;
      }
      const list = [];
      snapshot.forEach((d) => {
        list.push({ id: d.id, ...d.data() });
      });
      // Sort active products first, then by createdAt desc
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      onProductsUpdate(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'products');
    }
  );
}

/**
 * Subscribe to real-time live settings updates
 */
export function subscribeToSettings(onSettingsUpdate) {
  const settingsDocRef = doc(db, 'settings', 'store');
  return onSnapshot(
    settingsDocRef,
    (docSnap) => {
      if (docSnap.exists()) {
        onSettingsUpdate({ ...DEFAULT_SETTINGS, ...docSnap.data() });
      } else {
        onSettingsUpdate(DEFAULT_SETTINGS);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, 'settings/store');
    }
  );
}

/**
 * Subscribe to real-time live customer reviews
 */
export function subscribeToReviews(onReviewsUpdate) {
  const reviewsCol = collection(db, 'reviews');
  return onSnapshot(
    reviewsCol,
    (snapshot) => {
      if (snapshot.empty) {
        onReviewsUpdate(hasLoadedInitialReviews ? [] : SAMPLE_REVIEWS);
        return;
      }
      hasLoadedInitialReviews = true;
      const list = [];
      snapshot.forEach((d) => {
        list.push({ id: d.id, ...d.data() });
      });
      list.sort(
        (a, b) =>
          new Date(b.createdAt || b.date || 0).getTime() -
          new Date(a.createdAt || a.date || 0).getTime()
      );
      onReviewsUpdate(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'reviews');
    }
  );
}

/**
 * Subscribe to real-time live customer orders
 */
export function subscribeToOrders(onOrdersUpdate) {
  const ordersCol = collection(db, 'orders');
  return onSnapshot(
    ordersCol,
    (snapshot) => {
      const list = [];
      snapshot.forEach((d) => {
        const data = d.data();
        list.push({
          ...data,
          id: d.id,
          phone: data.phone || data.customerPhone || '',
          city: data.city || data.customerCity || '',
          address: data.address || data.customerAddress || '',
          deliveryCharge: data.deliveryCharge ?? data.deliveryFee ?? 0
        });
      });
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      onOrdersUpdate(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'orders');
    }
  );
}

/**
 * Firestore Mutations for Real-time Store Admin & Customers
 */
export async function addProductToFirestore(productData) {
  const id = productData.id || `prod-${Date.now()}`;
  const payload = {
    ...productData,
    id,
    createdAt: productData.createdAt || new Date().toISOString()
  };
  try {
    await setDoc(doc(db, 'products', id), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `products/${id}`);
  }
}

export async function updateProductInFirestore(productId, updates) {
  try {
    await updateDoc(doc(db, 'products', productId), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `products/${productId}`);
  }
}

export async function deleteProductFromFirestore(productId) {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function saveSettingsToFirestore(newSettings) {
  try {
    await setDoc(doc(db, 'settings', 'store'), newSettings, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/store');
  }
}

export async function addReviewToFirestore(reviewData) {
  const id = reviewData.id || `rev-${Date.now()}`;
  const nowIso = new Date().toISOString();
  const payload = {
    ...reviewData,
    id,
    date: reviewData.date || nowIso.split('T')[0],
    createdAt: reviewData.createdAt || nowIso,
    verified: true
  };
  try {
    await setDoc(doc(db, 'reviews', id), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${id}`);
  }
}

export async function deleteReviewFromFirestore(reviewId) {
  try {
    await deleteDoc(doc(db, 'reviews', reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
  }
}

export async function createOrderInFirestore(orderData) {
  const id = orderData.id || `ord-${Date.now()}`;
  const orderNumber = orderData.orderNumber || `NT-${Math.floor(100000 + Math.random() * 900000)}`;
  const customerPhone = orderData.customerPhone || orderData.phone || '';
  const customerCity = orderData.customerCity || orderData.city || '';
  const customerAddress = orderData.customerAddress || orderData.address || '';
  const deliveryFee = Number(orderData.deliveryFee ?? orderData.deliveryCharge ?? 0);
  const payload = {
    ...orderData,
    id,
    orderNumber,
    customerPhone,
    phone: customerPhone,
    customerCity,
    city: customerCity,
    customerAddress,
    address: customerAddress,
    deliveryFee,
    deliveryCharge: deliveryFee,
    total: Number(orderData.total) || 0,
    status: orderData.status || 'Pending',
    createdAt: orderData.createdAt || new Date().toISOString()
  };
  try {
    await setDoc(doc(db, 'orders', id), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${id}`);
  }
}

export async function updateOrderStatusInFirestore(orderId, newStatus) {
  try {
    await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

import React, { useState, useEffect, useMemo } from 'react';
import { CONFIG } from './config.js';
import heroLaptopsImg from './assets/images/hero_laptops_desk_1795071475185.jpg';
import {
  downloadInvoicePdf,
  downloadWarrantyCardPdf,
  downloadCombinedInvoiceAndWarrantyPdf
} from './pdfGenerator.js';
import { applyDynamicSeo } from './seo.js';
import {
  getProducts,
  getProductById,
  saveProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  toggleProductStatus,
  getSettings,
  saveSettings,
  resetToDefaults,
  calculateSellingPrice,
  calculateDeliveryFee,
  formatPKR,
  getCart,
  addToCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  getOrders,
  addOrder,
  updateOrderStatus,
  getReviews,
  saveReviews,
  addReview,
  deleteReview,
  getProductReviews,
  getProductRatingStats
} from './storage.js';
import {
  subscribeToProducts,
  subscribeToSettings,
  subscribeToReviews,
  subscribeToOrders,
  addProductToFirestore,
  updateProductInFirestore,
  deleteProductFromFirestore,
  saveSettingsToFirestore,
  addReviewToFirestore,
  deleteReviewFromFirestore,
  createOrderInFirestore,
  updateOrderStatusInFirestore,
  validateFirestoreConnection
} from './firebaseSync.js';

// --- INLINE SVG ICONS (Clean, lightweight, zero dependencies) ---
const Icons = {
  Laptop: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  ),
  Cart: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  ),
  Search: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  WhatsApp: () => (
    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
      <path d="M17.472 14.382c-.301-.15-1.78-.878-2.056-.978-.276-.1-.477-.15-.678.15-.201.3-.777.978-.953 1.18-.176.2-.351.226-.652.075-.301-.15-1.272-.469-2.423-1.496-.896-.799-1.501-1.787-1.677-2.088-.176-.3-.019-.462.132-.612.136-.135.301-.35.452-.525.15-.175.201-.3.301-.5.1-.2.05-.375-.025-.525-.075-.15-.678-1.634-.929-2.239-.244-.589-.493-.509-.678-.519-.176-.01-.377-.01-.578-.01-.201 0-.527.075-.803.375-.276.3-1.054 1.03-1.054 2.513 0 1.482 1.08 2.912 1.23 3.113.15.2 2.125 3.245 5.148 4.551.719.311 1.28.497 1.718.636.722.229 1.378.197 1.898.12.579-.087 1.78-.727 2.031-1.428.251-.702.251-1.303.176-1.428-.075-.125-.276-.2-.577-.35zM12.04 2C6.51 2 2.02 6.49 2.02 12.02c0 1.98.58 3.82 1.58 5.37L2 22l4.78-1.55c1.49.89 3.24 1.4 5.26 1.4 5.53 0 10.02-4.49 10.02-10.02C22.06 6.49 17.57 2 12.04 2zm0 18.28c-1.74 0-3.36-.5-4.73-1.38l-.34-.21-2.84.92.94-2.77-.23-.37a8.218 8.218 0 0 1-1.28-4.45c0-4.57 3.72-8.29 8.29-8.29 4.57 0 8.29 3.72 8.29 8.29 0 4.58-3.72 8.28-8.33 8.28z" />
    </svg>
  ),
  Check: () => (
    <svg className="w-5 h-5 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Shield: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  Truck: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="3" width="15" height="13" />
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </svg>
  ),
  Trash: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  ),
  Menu: () => (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  ),
  Close: () => (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  ArrowRight: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  ArrowLeft: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  ),
  Settings: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
  FileText: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  ),
  Package: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  ),
  Upload: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  ),
  Camera: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  ),
  Star: () => (
    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  MapPin: () => (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  ),
  Mail: () => (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  ),
  Phone: () => (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  ),
  Headset: () => (
    <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
      <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
    </svg>
  ),
  Tag: () => (
    <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <line x1="7" y1="7" x2="7.01" y2="7" />
    </svg>
  ),
  ShieldCheck: () => (
    <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  ),
  Wrench: () => (
    <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  ),
  Bolt: () => (
    <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  Award: () => (
    <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="7" />
      <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
    </svg>
  ),
  Smile: () => (
    <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 14s1.5 2 4 2 4-2 4-2" />
      <line x1="9" y1="9" x2="9.01" y2="9" />
      <line x1="15" y1="9" x2="15.01" y2="9" />
    </svg>
  ),
  ChevronDown: () => (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  ),
  Facebook: () => (
    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.593 1.323-1.325V1.325C24 .593 23.407 0 22.675 0z" />
    </svg>
  ),
  Instagram: () => (
    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  ),
  YouTube: () => (
    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  ),
  TikTok: () => (
    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  ),
  LinkedIn: () => (
    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
};

// --- HELPER: CLIENT-SIDE IMAGE COMPRESSION (Safe for localStorage) ---
function compressImageFile(file, maxWidth = 800, maxHeight = 800, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
}

// --- ROBUST CSV PARSER ---
function parseCSV(text) {
  const lines = [];
  let row = [''];
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        row[row.length - 1] += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      row.push('');
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      if (row.length > 1 || row[0].trim() !== '') {
        lines.push(row.map(cell => cell.trim()));
      }
      row = [''];
    } else {
      row[row.length - 1] += char;
    }
  }

  if (row.length > 1 || row[0].trim() !== '') {
    lines.push(row.map(cell => cell.trim()));
  }

  return lines;
}

export default function App() {
  // Navigation Route State (Hash-based)
  const [currentHash, setCurrentHash] = useState(window.location.hash || '#/');
  const [cart, setCart] = useState(getCart());
  const [settings, setSettingsState] = useState(getSettings());
  const [products, setProductsState] = useState(getProducts());
  const [orders, setOrdersState] = useState(getOrders());
  const [reviews, setReviewsState] = useState(getReviews());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerSearchOpen, setHeaderSearchOpen] = useState(false);
  const [laptopsMenuOpen, setLaptopsMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Confirmation Modal
  const [modalConfig, setModalConfig] = useState(null);

  useEffect(() => {
    const syncSearchFromUrl = (hashValue) => {
      const queryPart = (hashValue || '').split('?')[1] || window.location.search.replace(/^\?/, '');
      if (queryPart) {
        const params = new URLSearchParams(queryPart);
        const q = params.get('q');
        if (q !== null) setSearchQuery(q);
      }
    };

    syncSearchFromUrl(window.location.hash);

    const handleHashChange = () => {
      const nextHash = window.location.hash || '#/';
      setCurrentHash(nextHash);
      syncSearchFromUrl(nextHash);
      setMobileMenuOpen(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Real-time Firestore Live Listeners
  useEffect(() => {
    validateFirestoreConnection();

    const unsubProd = subscribeToProducts((liveProds) => {
      setProductsState(liveProds);
      saveProducts(liveProds);
    });

    const unsubSet = subscribeToSettings((liveSet) => {
      setSettingsState(liveSet);
      saveSettings(liveSet);
    });

    const unsubRev = subscribeToReviews((liveRev) => {
      setReviewsState(liveRev);
      saveReviews(liveRev);
    });

    const unsubOrd = subscribeToOrders((liveOrd) => {
      setOrdersState(liveOrd);
    });

    return () => {
      unsubProd();
      unsubSet();
      unsubRev();
      unsubOrd();
    };
  }, []);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleAddReview = async (newReviewData) => {
    try {
      const saved = addReview(newReviewData);
      setReviewsState(getReviews());
      await addReviewToFirestore(saved);
      triggerToast('Thank you! Review & star rating posted live on Firebase.');
    } catch (err) {
      console.warn('Review sync:', err);
      triggerToast('Review saved successfully!');
    }
  };

  const navigate = (hash) => {
    window.location.hash = hash;
  };

  const cartCount = useMemo(() => {
    return cart.reduce((acc, item) => acc + (item.quantity || 0), 0);
  }, [cart]);

  const getProductPrice = (product) => {
    return calculateSellingPrice(product.wholesalePrice, settings.markup);
  };

  // Cart operations
  const handleAddToCart = (product, qty = 1) => {
    try {
      const updated = addToCart(product, qty);
      setCart([...updated]);
      triggerToast(`"${product.name}" added to cart!`);
    } catch (err) {
      triggerToast(err.message || 'Error adding to cart');
    }
  };

  const handleUpdateQty = (productId, delta) => {
    const updated = updateCartQuantity(productId, delta);
    setCart([...updated]);
  };

  const handleRemoveFromCart = (productId) => {
    const updated = removeFromCart(productId);
    setCart([...updated]);
    triggerToast('Item removed from cart.');
  };

  const handleClearCart = () => {
    clearCart();
    setCart([]);
  };

  const { route, param } = useMemo(() => {
    const rawHash = currentHash.split('?')[0];
    const cleanHash = rawHash.replace(/^#\/?/, '');
    const cleanPath =
      typeof window !== 'undefined' && (!currentHash || currentHash === '#/')
        ? window.location.pathname.replace(/^\/+/, '')
        : '';
    const effective = cleanHash || cleanPath;
    const parts = effective.split('/').filter(Boolean);
    const main = parts[0] ? `/${parts[0]}` : '/';
    const sub = parts[1] || null;
    return { route: main, param: sub };
  }, [currentHash]);

  // Dynamic per-page & per-product SEO metadata, canonical URL, and JSON-LD
  useEffect(() => {
    applyDynamicSeo({
      route,
      param,
      products,
      reviews,
      settings,
      selectedCategory,
      searchQuery
    });
  }, [route, param, products, reviews, settings, selectedCategory, searchQuery]);

  const createWhatsAppLink = (message) => {
    const cleanNumber = (settings.whatsappNumber || CONFIG.whatsappNumber).replace(/[^0-9]/g, '');
    return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
  };

  const normalizeSocialUrl = (rawUrl) => {
    const trimmed = (rawUrl || '').trim();
    if (!trimmed) return '';
    if (/^(javascript|data|vbscript):/i.test(trimmed)) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  };

  const socialItems = useMemo(() => [
    {
      key: 'facebook',
      label: 'Facebook',
      url: normalizeSocialUrl(settings.facebookUrl),
      bgClass: 'bg-[#1877F2] hover:bg-[#1464D0]',
      icon: <Icons.Facebook />
    },
    {
      key: 'instagram',
      label: 'Instagram',
      url: normalizeSocialUrl(settings.instagramUrl),
      bgClass: 'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] hover:opacity-90',
      icon: <Icons.Instagram />
    },
    {
      key: 'youtube',
      label: 'YouTube',
      url: normalizeSocialUrl(settings.youtubeUrl),
      bgClass: 'bg-[#FF0000] hover:bg-[#CC0000]',
      icon: <Icons.YouTube />
    },
    {
      key: 'tiktok',
      label: 'TikTok',
      url: normalizeSocialUrl(settings.tiktokUrl),
      bgClass: 'bg-slate-900 hover:bg-black border border-white/20',
      icon: <Icons.TikTok />
    },
    {
      key: 'linkedin',
      label: 'LinkedIn',
      url: normalizeSocialUrl(settings.linkedinUrl),
      bgClass: 'bg-[#0A66C2] hover:bg-[#08529E]',
      icon: <Icons.LinkedIn />
    }
  ], [settings.facebookUrl, settings.instagramUrl, settings.youtubeUrl, settings.tiktokUrl, settings.linkedinUrl]);

  const renderSocialIcons = (sizeClass = 'w-6 h-6') => (
    <div className="flex items-center gap-1.5 sm:gap-2">
      {socialItems.map((soc) =>
        soc.url ? (
          <a
            key={soc.key}
            href={soc.url}
            target="_blank"
            rel="noreferrer"
            title={`Next Tech on ${soc.label}`}
            aria-label={`Next Tech ${soc.label}`}
            className={`${sizeClass} rounded-full ${soc.bgClass} text-white flex items-center justify-center shadow-xs transition transform hover:scale-110`}
          >
            {soc.icon}
          </a>
        ) : (
          <span
            key={soc.key}
            title={soc.label}
            aria-label={soc.label}
            className={`${sizeClass} rounded-full ${soc.bgClass} text-white flex items-center justify-center shadow-xs opacity-90`}
          >
            {soc.icon}
          </span>
        )
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-[#032B5E] text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-orange-400">
          <span className="text-orange-400 font-black">✓</span>
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Confirmation Modal */}
      {modalConfig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-2">{modalConfig.title || 'Are you sure?'}</h3>
            <p className="text-sm text-slate-600 mb-6">{modalConfig.message}</p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalConfig(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 text-slate-700 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  modalConfig.onConfirm();
                  setModalConfig(null);
                }}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 hover:bg-red-700 text-white"
              >
                {modalConfig.confirmText || 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Deep Navy Utility Bar (#032B5E matching corporate mockup) */}
      <div className="bg-[#032B5E] text-white text-xs py-2 px-4 border-b border-[#04397B]">
        <div className="max-w-[1440px] mx-auto flex flex-wrap justify-between items-center gap-2 sm:gap-4">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-slate-100">
            <span className="inline-flex items-center gap-1.5">
              <span className="text-orange-400"><Icons.MapPin /></span>
              <span className="truncate max-w-[260px] sm:max-w-none">{settings.storeAddress || CONFIG.storeInfo.address}</span>
            </span>
            <a
              href={`mailto:${settings.storeEmail || CONFIG.storeInfo.email}`}
              className="hidden sm:inline-flex items-center gap-1.5 hover:text-orange-300 transition"
            >
              <span className="text-orange-400"><Icons.Mail /></span>
              <span>{settings.storeEmail || CONFIG.storeInfo.email}</span>
            </a>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 ml-auto">
            <a
              href={createWhatsAppLink("Hello Next Tech! I want to check laptop availability and prices.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-white hover:text-orange-300 font-semibold transition"
            >
              <span className="text-emerald-400"><Icons.WhatsApp /></span>
              <span>+{settings.whatsappNumber || CONFIG.whatsappNumber}</span>
            </a>
            <span className="hidden xl:inline text-slate-300 border-l border-white/20 pl-4">
              {settings.workingHours || CONFIG.storeInfo.workingHours}
            </span>
            <div className="border-l border-white/20 pl-3">
              {renderSocialIcons('w-6 h-6')}
            </div>
          </div>
        </div>
      </div>

      {/* Main Sticky Header (Clean White + Prominent Logo + Single-Line Navigation + Search & Cart) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm shadow-sm border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-20 sm:h-[86px] flex items-center justify-between gap-4">
          {/* Prominent Brand Logo */}
          <a href="#/" className="flex items-center shrink-0 group">
            <div className="h-14 sm:h-16 md:h-[72px] flex items-center justify-start max-w-[230px] sm:max-w-[290px]">
              <img
                src={settings.customLogo || CONFIG.logoUrl || '/assets/nexttech_brand_logo.svg'}
                alt={CONFIG.storeName}
                className="h-14 sm:h-16 md:h-[72px] w-auto max-w-full object-contain filter drop-shadow-xs group-hover:scale-[1.02] transition"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/assets/nexttech_brand_logo.svg';
                }}
              />
            </div>
          </a>

          {/* Single-Line Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2 whitespace-nowrap shrink-0" aria-label="Main Navigation">
            <a
              href="#/"
              onClick={() => { setSelectedCategory('All'); setSelectedBrand('All'); }}
              className={`px-4 py-2 rounded-full text-sm font-bold transition whitespace-nowrap shrink-0 ${
                route === '/'
                  ? 'bg-[#F97316] text-white shadow-sm'
                  : 'text-[#032B5E] hover:text-[#F97316] hover:bg-orange-50'
              }`}
            >
              Home
            </a>

            {/* Laptops with Brand Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setLaptopsMenuOpen(true)}
              onMouseLeave={() => setLaptopsMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('Laptops');
                  setSelectedBrand('All');
                  setLaptopsMenuOpen(false);
                  navigate('#/shop');
                }}
                className={`px-3.5 py-2 rounded-full text-sm font-bold transition inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                  route === '/shop' && selectedCategory === 'Laptops'
                    ? 'bg-[#F97316] text-white shadow-sm'
                    : 'text-[#032B5E] hover:text-[#F97316] hover:bg-orange-50'
                }`}
              >
                <span>Laptops</span>
                <Icons.ChevronDown />
              </button>

              {laptopsMenuOpen && (
                <div className="absolute left-0 top-full pt-2 w-52 z-50">
                  <div className="bg-white rounded-xl shadow-xl border border-slate-200 py-2 text-xs font-semibold text-[#032B5E]">
                    <button
                      type="button"
                      onClick={() => { setSelectedCategory('Laptops'); setSelectedBrand('All'); setLaptopsMenuOpen(false); navigate('#/shop'); }}
                      className="w-full text-left px-4 py-2 hover:bg-orange-50 hover:text-[#F97316]"
                    >
                      All Business Laptops
                    </button>
                    {['HP', 'Dell', 'Lenovo', 'Asus', 'Acer', 'Apple'].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => { setSelectedCategory('Laptops'); setSelectedBrand(b); setLaptopsMenuOpen(false); navigate('#/shop'); }}
                        className="w-full text-left px-4 py-2 hover:bg-orange-50 hover:text-[#F97316]"
                      >
                        {b} Laptops
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => { setSelectedCategory('Chromebooks'); setSelectedBrand('All'); navigate('#/shop'); }}
              className={`px-3.5 py-2 rounded-full text-sm font-bold transition whitespace-nowrap shrink-0 ${
                route === '/shop' && selectedCategory === 'Chromebooks'
                  ? 'bg-[#F97316] text-white shadow-sm'
                  : 'text-[#032B5E] hover:text-[#F97316] hover:bg-orange-50'
              }`}
            >
              Chromebooks
            </button>

            <button
              type="button"
              onClick={() => { setSelectedCategory('Tech Accessories'); setSelectedBrand('All'); navigate('#/shop'); }}
              className={`px-3.5 py-2 rounded-full text-sm font-bold transition whitespace-nowrap shrink-0 ${
                route === '/shop' && selectedCategory === 'Tech Accessories'
                  ? 'bg-[#F97316] text-white shadow-sm'
                  : 'text-[#032B5E] hover:text-[#F97316] hover:bg-orange-50'
              }`}
            >
              Accessories
            </button>

            <a
              href="#/warranty"
              className={`px-3.5 py-2 rounded-full text-sm font-bold transition whitespace-nowrap shrink-0 ${
                route === '/warranty'
                  ? 'bg-[#F97316] text-white shadow-sm'
                  : 'text-[#032B5E] hover:text-[#F97316] hover:bg-orange-50'
              }`}
            >
              Warranty
            </a>

            <a
              href="#/about"
              className={`px-3.5 py-2 rounded-full text-sm font-bold transition whitespace-nowrap shrink-0 ${
                route === '/about'
                  ? 'bg-[#F97316] text-white shadow-sm'
                  : 'text-[#032B5E] hover:text-[#F97316] hover:bg-orange-50'
              }`}
            >
              About Us
            </a>

            <a
              href="#/contact"
              className={`px-3.5 py-2 rounded-full text-sm font-bold transition whitespace-nowrap shrink-0 ${
                route === '/contact'
                  ? 'bg-[#F97316] text-white shadow-sm'
                  : 'text-[#032B5E] hover:text-[#F97316] hover:bg-orange-50'
              }`}
            >
              Contact Us
            </a>
          </nav>

          {/* Right Action Controls: Search Trigger, Cart Badge, Mobile Drawer Toggle */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setHeaderSearchOpen((prev) => !prev)}
              aria-label="Search Inventory"
              title="Search Laptops, Chromebooks & Accessories"
              className={`p-2.5 rounded-full border transition ${
                headerSearchOpen
                  ? 'bg-[#032B5E] text-white border-[#032B5E]'
                  : 'bg-slate-50 text-[#032B5E] border-slate-200 hover:border-[#F97316] hover:text-[#F97316]'
              }`}
            >
              <Icons.Search />
            </button>

            <a
              href="#/cart"
              className="relative flex items-center gap-2 bg-[#032B5E] hover:bg-[#021E43] text-white px-3.5 sm:px-4 py-2 rounded-full font-bold text-xs shadow-xs transition whitespace-nowrap shrink-0"
            >
              <div className="relative">
                <Icons.Cart />
                <span className="absolute -top-2.5 -right-2.5 bg-[#F97316] text-white text-[10px] min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center font-black shadow">
                  {cartCount}
                </span>
              </div>
              <span className="hidden sm:inline">Cart</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 text-[#032B5E] hover:bg-slate-200 border border-slate-200"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <Icons.Close /> : <Icons.Menu />}
            </button>
          </div>
        </div>

        {/* Expandable Inline Search Bar */}
        {headerSearchOpen && (
          <div className="bg-slate-50 border-t border-slate-200 py-3 px-4 sm:px-6 lg:px-8">
            <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="flex-1 flex items-center bg-white border-2 border-[#032B5E] rounded-full overflow-hidden shadow-xs">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-slate-50 text-xs font-bold text-[#032B5E] px-3.5 py-2.5 border-r border-slate-200 outline-none cursor-pointer"
                >
                  <option value="All">All Categories</option>
                  {CONFIG.categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  type="text"
                  autoFocus
                  placeholder="Search Dell, HP, Lenovo ThinkPad, Chromebooks, 65W chargers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setHeaderSearchOpen(false);
                      navigate('#/shop');
                    }
                  }}
                  className="flex-1 px-4 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => {
                    setHeaderSearchOpen(false);
                    navigate('#/shop');
                  }}
                  className="bg-[#F97316] hover:bg-[#EA580C] text-white px-5 py-2.5 text-xs font-bold transition flex items-center gap-1.5 shrink-0"
                >
                  <Icons.Search />
                  <span>Search</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setHeaderSearchOpen(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-3 py-2"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#032B5E] border-t border-[#04397B] px-4 pt-3 pb-6 space-y-3">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <a href="#/" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg bg-[#F97316] text-white font-bold">Home</a>
              <a href="#/shop" onClick={() => { setSelectedCategory('All'); setSelectedBrand('All'); }} className="px-3 py-2 rounded-lg bg-[#04397B] text-white font-medium">All Stock</a>
              <button
                type="button"
                onClick={() => { setSelectedCategory('Laptops'); setSelectedBrand('All'); navigate('#/shop'); }}
                className="text-left px-3 py-2 rounded-lg bg-[#04397B] text-white font-medium"
              >
                Laptops
              </button>
              <button
                type="button"
                onClick={() => { setSelectedCategory('Chromebooks'); setSelectedBrand('All'); navigate('#/shop'); }}
                className="text-left px-3 py-2 rounded-lg bg-[#04397B] text-white font-medium"
              >
                Chromebooks
              </button>
              <button
                type="button"
                onClick={() => { setSelectedCategory('Tech Accessories'); setSelectedBrand('All'); navigate('#/shop'); }}
                className="text-left px-3 py-2 rounded-lg bg-[#04397B] text-white font-medium"
              >
                Accessories
              </button>
              <a href="#/warranty" className="px-3 py-2 rounded-lg bg-[#04397B] text-white font-medium">7-Day Warranty</a>
              <a href="#/about" className="px-3 py-2 rounded-lg bg-[#04397B] text-white font-medium">About Us</a>
              <a href="#/contact" className="px-3 py-2 rounded-lg bg-[#04397B] text-white font-medium">Contact Us</a>
            </div>

            <a
              href={createWhatsAppLink("Hello Next Tech, I want to inquire about a laptop model.")}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow"
            >
              <Icons.WhatsApp />
              <span>WhatsApp Direct Help</span>
            </a>
          </div>
        )}
      </header>

      {/* Main Content View */}
      <main className="flex-1">
        {route === '/' && (
          <HomePage
            products={products}
            settings={settings}
            getProductPrice={getProductPrice}
            navigate={navigate}
            setSelectedCategory={setSelectedCategory}
            setSelectedBrand={setSelectedBrand}
            handleAddToCart={handleAddToCart}
            createWhatsAppLink={createWhatsAppLink}
            reviews={reviews}
            onAddReview={handleAddReview}
            triggerToast={triggerToast}
          />
        )}

        {route === '/shop' && (
          <ShopPage
            products={products}
            settings={settings}
            getProductPrice={getProductPrice}
            navigate={navigate}
            handleAddToCart={handleAddToCart}
            createWhatsAppLink={createWhatsAppLink}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            selectedBrand={selectedBrand}
            setSelectedBrand={setSelectedBrand}
            sortBy={sortBy}
            setSortBy={setSortBy}
          />
        )}

        {route === '/product' && param && (
          <ProductDetailPage
            productId={param}
            products={products}
            settings={settings}
            getProductPrice={getProductPrice}
            navigate={navigate}
            handleAddToCart={handleAddToCart}
            createWhatsAppLink={createWhatsAppLink}
            reviews={reviews}
            onAddReview={handleAddReview}
            triggerToast={triggerToast}
          />
        )}

        {route === '/cart' && (
          <CartPage
            cart={cart}
            settings={settings}
            navigate={navigate}
            handleUpdateQty={handleUpdateQty}
            handleRemoveFromCart={handleRemoveFromCart}
            handleClearCart={handleClearCart}
            createWhatsAppLink={createWhatsAppLink}
          />
        )}

        {route === '/checkout' && (
          <CheckoutPage
            cart={cart}
            settings={settings}
            navigate={navigate}
            clearCart={handleClearCart}
            onOrderPlaced={() => {
              setOrdersState(getOrders());
              setProductsState(getProducts());
            }}
            createWhatsAppLink={createWhatsAppLink}
          />
        )}

        {route === '/about' && <AboutPage settings={settings} />}
        {route === '/contact' && <ContactPage settings={settings} createWhatsAppLink={createWhatsAppLink} />}
        {route === '/warranty' && <WarrantyPage settings={settings} createWhatsAppLink={createWhatsAppLink} />}
        {route === '/returns' && <ReturnsPage settings={settings} createWhatsAppLink={createWhatsAppLink} />}

        {route === '/admin' && (
          <AdminPanel
            settings={settings}
            setSettingsState={setSettingsState}
            products={products}
            setProductsState={setProductsState}
            orders={orders}
            setOrdersState={setOrdersState}
            reviews={reviews}
            setReviewsState={setReviewsState}
            setModalConfig={setModalConfig}
            triggerToast={triggerToast}
          />
        )}
      </main>

      {/* Floating WhatsApp Contact Button */}
      <aside aria-label="Customer Support">
        <a
          href={createWhatsAppLink("Hello Next Tech! I would like to inquire about your laptops and Chromebooks inventory.")}
          target="_blank"
          rel="noreferrer"
          title="Chat on WhatsApp"
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white px-4 py-3 rounded-full shadow-2xl transition transform hover:scale-105"
        >
          <Icons.WhatsApp />
          <span className="font-bold text-sm hidden sm:inline">WhatsApp Order</span>
        </a>
      </aside>

      {/* Deep Navy Corporate Footer (#032B5E matching design mockup) */}
      <footer className="bg-[#032B5E] text-slate-100 pt-14 text-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-12">
          {/* Column 1: Prominent Logo & Brand Info */}
          <div className="space-y-4">
            <a href="#/" className="inline-block bg-white px-4 py-2.5 rounded-xl shadow-sm">
              <img
                src={settings.customLogo || CONFIG.logoUrl || '/assets/nexttech_brand_logo.svg'}
                alt={CONFIG.storeName}
                className="h-14 sm:h-16 w-auto max-w-[260px] object-contain"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/assets/nexttech_brand_logo.svg';
                }}
              />
            </a>
            <p className="text-slate-300 text-xs leading-relaxed">
              Direct container-imported Grade A+ business laptops, Chromebooks, and genuine accessories at Wholesale &amp; Retail prices across Pakistan.
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-extrabold text-orange-400">
              <span>★</span>
              <span>Quality Never Compromise</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="font-extrabold text-white text-base mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-xs text-slate-200">
              <li>
                <a href="#/" className="hover:text-orange-400 transition flex items-center gap-2">
                  <span className="text-orange-400">›</span>
                  <span>Home</span>
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { setSelectedCategory('Laptops'); setSelectedBrand('All'); navigate('#/shop'); }}
                  className="hover:text-orange-400 transition flex items-center gap-2 text-left"
                >
                  <span className="text-orange-400">›</span>
                  <span>Laptops</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { setSelectedCategory('Chromebooks'); setSelectedBrand('All'); navigate('#/shop'); }}
                  className="hover:text-orange-400 transition flex items-center gap-2 text-left"
                >
                  <span className="text-orange-400">›</span>
                  <span>Chromebooks</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { setSelectedCategory('Tech Accessories'); setSelectedBrand('All'); navigate('#/shop'); }}
                  className="hover:text-orange-400 transition flex items-center gap-2 text-left"
                >
                  <span className="text-orange-400">›</span>
                  <span>Accessories</span>
                </button>
              </li>
              <li>
                <a href="#/warranty" className="hover:text-orange-400 transition flex items-center gap-2">
                  <span className="text-orange-400">›</span>
                  <span>7 Days Warranty Policy</span>
                </a>
              </li>
              <li>
                <a href="#/returns" className="hover:text-orange-400 transition flex items-center gap-2">
                  <span className="text-orange-400">›</span>
                  <span>3 Days Replacement Policy</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact Us */}
          <div>
            <h4 className="font-extrabold text-white text-base mb-4">Contact Us</h4>
            <ul className="space-y-3 text-xs text-slate-200">
              <li className="flex items-start gap-2.5">
                <span className="text-orange-400 mt-0.5"><Icons.MapPin /></span>
                <span>{settings.storeAddress || CONFIG.storeInfo.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-orange-400"><Icons.Mail /></span>
                <a href={`mailto:${settings.storeEmail || CONFIG.storeInfo.email}`} className="hover:text-orange-300 transition">
                  {settings.storeEmail || CONFIG.storeInfo.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-orange-400"><Icons.Phone /></span>
                <a
                  href={createWhatsAppLink("Hello Next Tech, I want to inquire about laptops.")}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-orange-300 font-bold transition"
                >
                  +{settings.whatsappNumber || CONFIG.whatsappNumber}
                </a>
              </li>
              <li className="text-[11px] text-slate-300 pl-6">
                {settings.workingHours || CONFIG.storeInfo.workingHours}
              </li>
            </ul>
          </div>

          {/* Column 4: Delivery, Payments & Admin Portal */}
          <div>
            <h4 className="font-extrabold text-white text-base mb-4">Delivery &amp; Orders</h4>
            <p className="text-xs text-slate-200 mb-3 leading-relaxed">
              Karachi: <strong className="text-white">Rs {settings.deliveryKarachi || CONFIG.deliveryChargeKarachi}</strong> advance delivery<br />
              Other Cities: <strong className="text-white">Rs {settings.deliveryOther || CONFIG.deliveryChargeOther}</strong> advance delivery
            </p>
            <div className="flex flex-wrap gap-2 text-[11px] font-semibold mb-4">
              <span className="bg-[#04397B] text-white px-2.5 py-1 rounded-md border border-white/15">Cash on Delivery</span>
              <span className="bg-emerald-600 text-white px-2.5 py-1 rounded-md">
                Easypaisa ({settings.easypaisaTitle || CONFIG.payment.easypaisa.accountTitle})
              </span>
            </div>
            <div className="pt-3 border-t border-white/10 space-y-3">
              <div>
                <div className="text-xs font-extrabold text-white mb-2">Follow Us</div>
                {renderSocialIcons('w-8 h-8')}
              </div>
              <a
                href="#/admin"
                className="inline-flex items-center gap-2 text-xs font-bold text-orange-400 hover:text-orange-300 transition pt-1"
              >
                <Icons.Settings />
                <span>Admin Management Portal</span>
              </a>
            </div>
          </div>
        </div>

        {/* Darker Navy Copyright Bottom Strip (#021E43 matching mockup) */}
        <div className="bg-[#021E43] border-t border-white/10 py-4 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row justify-between items-center text-xs text-slate-300 gap-2">
            <div>
              &copy; {new Date().getFullYear()} {CONFIG.storeName}. All Rights Reserved.
            </div>
            <div className="flex items-center gap-4">
              <span>Quality Never Compromise &bull; Karachi, Pakistan</span>
              <a href="#/admin" className="text-orange-400 hover:text-orange-300 font-bold transition flex items-center gap-1">
                <Icons.Settings />
                <span>Admin Portal</span>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ==========================================================================
   PAGE: HOME (Corporate Deep Navy & Vibrant Orange Landing + Live Inventory)
   ========================================================================== */
function HomePage({
  products,
  settings,
  getProductPrice,
  navigate,
  setSelectedCategory,
  setSelectedBrand,
  handleAddToCart,
  createWhatsAppLink,
  reviews,
  onAddReview,
  triggerToast
}) {
  const activeProducts = useMemo(() => products.filter(p => p.status === 'active'), [products]);
  const featuredProducts = useMemo(() => activeProducts.slice(0, 4), [activeProducts]);

  // Hero auto-sliding product carousel state
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);

  const heroSlides = useMemo(() => {
    if (activeProducts.length > 0) return activeProducts;
    return [
      {
        id: null,
        name: 'Next Tech Corporate Business Laptops & Chromebooks',
        brand: 'Next Tech',
        category: 'Wholesale & Retail',
        imageUrl: heroLaptopsImg,
        images: [heroLaptopsImg],
        onSale: false,
        wholesalePrice: null
      }
    ];
  }, [activeProducts]);

  useEffect(() => {
    if (heroSlideIndex >= heroSlides.length) {
      setHeroSlideIndex(0);
    }
  }, [heroSlides.length, heroSlideIndex]);

  useEffect(() => {
    if (isHeroPaused || heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setHeroSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [isHeroPaused, heroSlides.length]);

  // Pull first matching photo from real inventory for each brand card, falling back cleanly
  const getBrandShowcaseImage = (brandName, fallbackUrl) => {
    const match = activeProducts.find((p) => {
      const b = (p.brand || '').toLowerCase();
      const c = (p.category || '').toLowerCase();
      if (brandName === 'Chromebooks') return c.includes('chromebook');
      return b === brandName.toLowerCase();
    });
    if (match) {
      if (Array.isArray(match.images) && match.images[0]) return match.images[0];
      if (match.imageUrl) return match.imageUrl;
    }
    return fallbackUrl;
  };

  const brandCollections = useMemo(() => [
    {
      key: 'HP',
      title: 'HP Laptops',
      brandFilter: 'HP',
      categoryFilter: 'Laptops',
      badgeBg: 'bg-[#0284C7]',
      badgeText: 'hp',
      image: getBrandShowcaseImage('HP', heroLaptopsImg)
    },
    {
      key: 'Dell',
      title: 'Dell Laptops',
      brandFilter: 'Dell',
      categoryFilter: 'Laptops',
      badgeBg: 'bg-[#032B5E]',
      badgeText: 'DELL',
      image: getBrandShowcaseImage('Dell', heroLaptopsImg)
    },
    {
      key: 'Lenovo',
      title: 'Lenovo Laptops',
      brandFilter: 'Lenovo',
      categoryFilter: 'Laptops',
      badgeBg: 'bg-red-600',
      badgeText: 'Lenovo',
      image: getBrandShowcaseImage('Lenovo', heroLaptopsImg)
    },
    {
      key: 'Chromebooks',
      title: 'Chromebooks & ASUS',
      brandFilter: 'All',
      categoryFilter: 'Chromebooks',
      badgeBg: 'bg-[#032B5E]',
      badgeText: 'Chrome',
      image: getBrandShowcaseImage('Chromebooks', heroLaptopsImg)
    }
  ], [activeProducts]);

  const rawWaNumber = (settings.whatsappNumber || CONFIG.whatsappNumber).replace(/[^0-9]/g, '');
  const displayLocalPhone = rawWaNumber.startsWith('92') ? `0${rawWaNumber.slice(2)}` : rawWaNumber;

  return (
    <div className="bg-slate-50 pb-12">
      {/* 1. Light Airy Studio Hero with Curved Navy & Orange Bottom Ribbon */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-sky-50 pt-10 pb-16 sm:pt-14 sm:pb-24">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6 space-y-5 text-left">
            <div className="text-[#F97316] font-extrabold text-lg sm:text-xl tracking-tight">
              Welcome to Next Tech
            </div>
            <h1 className="text-4xl sm:text-5xl xl:text-[56px] font-black text-[#032B5E] leading-[1.06] tracking-tight">
              Your Trusted<br />Laptop Partner
            </h1>
            <p className="text-sm sm:text-base font-bold text-[#032B5E] tracking-wide">
              Buy &bull; Wholesale &amp; Retail &bull; Chromebooks &bull; Accessories
            </p>
            <p className="text-sm text-slate-600 max-w-xl leading-relaxed">
              Direct container-imported Grade A+ corporate laptops, student Chromebooks, and original accessories with 7-day check warranty and fast nationwide dispatch across Pakistan.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => { setSelectedCategory('All'); setSelectedBrand('All'); navigate('#/shop'); }}
                className="bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white font-extrabold text-sm px-7 py-3.5 rounded-full shadow-lg hover:shadow-orange-500/30 transition transform active:scale-95 inline-flex items-center gap-2"
              >
                <span>Explore Our Collection</span>
                <Icons.ArrowRight />
              </button>
              <a
                href={createWhatsAppLink("Hello Next Tech, please send me the latest stock and price list.")}
                target="_blank"
                rel="noreferrer"
                className="bg-white hover:bg-slate-100 text-[#032B5E] border-2 border-[#032B5E] font-bold text-sm px-6 py-3 rounded-full shadow-xs transition inline-flex items-center gap-2"
              >
                <span className="text-emerald-600"><Icons.WhatsApp /></span>
                <span>WhatsApp Direct</span>
              </a>
            </div>
          </div>

          {/* Right Auto-Sliding Listed Products Showcase + "100% Original Products" Seal */}
          <div
            className="lg:col-span-6 relative group"
            onMouseEnter={() => setIsHeroPaused(true)}
            onMouseLeave={() => setIsHeroPaused(false)}
          >
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-900">
              {/* Horizontal Sliding Track */}
              <div
                className="flex transition-transform duration-700 ease-out"
                style={{ transform: `translateX(-${(heroSlideIndex % heroSlides.length) * 100}%)` }}
              >
                {heroSlides.map((item, idx) => {
                  const slideImg =
                    (Array.isArray(item.images) && item.images[0]) ||
                    item.imageUrl ||
                    heroLaptopsImg;
                  const slidePrice = item.id ? getProductPrice(item) : null;

                  return (
                    <div
                      key={item.id || `fallback-${idx}`}
                      role="button"
                      tabIndex={0}
                      onClick={() => navigate(item.id ? `#/product/${item.id}` : '#/shop')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          navigate(item.id ? `#/product/${item.id}` : '#/shop');
                        }
                      }}
                      title={item.id ? `Click to view ${item.name}` : 'Browse Inventory'}
                      className="w-full shrink-0 relative h-[280px] sm:h-[360px] lg:h-[410px] cursor-pointer select-none overflow-hidden"
                    >
                      <img
                        src={slideImg}
                        alt={item.name}
                        className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = heroLaptopsImg;
                        }}
                      />

                      {/* Bottom Navy Readability Gradient */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#032B5E]/95 via-[#032B5E]/35 to-transparent" />

                      {/* Top Left Badges: Sale, Brand & Slide Counter */}
                      <div className="absolute top-3.5 left-3.5 z-10 flex flex-wrap items-center gap-2 pr-28">
                        {Boolean(item.onSale) && (
                          <span className="bg-red-600 text-white text-[11px] font-black px-2.5 py-1 rounded-full shadow uppercase tracking-wider">
                            🔥 SALE
                          </span>
                        )}
                        <span className="bg-[#032B5E]/90 backdrop-blur-xs text-white text-[11px] font-bold px-3 py-1 rounded-full border border-white/20 shadow">
                          {item.brand}
                        </span>
                        {heroSlides.length > 1 && (
                          <span className="bg-black/55 backdrop-blur-xs text-orange-300 text-[11px] font-mono font-bold px-2.5 py-1 rounded-full">
                            {idx + 1} / {heroSlides.length}
                          </span>
                        )}
                      </div>

                      {/* Bottom Interactive Product Info Overlay */}
                      <div className="absolute bottom-4 left-4 right-4 z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                        <div className="space-y-0.5 max-w-md">
                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-orange-400">
                            {item.category}
                          </div>
                          <h3 className="text-base sm:text-xl font-black text-white leading-snug line-clamp-1 drop-shadow">
                            {item.name}
                          </h3>
                          {slidePrice !== null && (
                            <div className="text-sm sm:text-base font-black text-amber-300">
                              {formatPKR(slidePrice)}
                              {item.stock > 0 ? (
                                <span className="ml-2 text-[11px] font-semibold text-emerald-300">
                                  &bull; In Stock ({item.stock})
                                </span>
                              ) : (
                                <span className="ml-2 text-[11px] font-semibold text-red-300">
                                  &bull; Out of Stock
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <span className="self-start sm:self-end shrink-0 bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-xs font-extrabold px-4 py-2 rounded-full shadow-lg inline-flex items-center gap-1.5">
                          <span>{item.id ? 'View Product' : 'Explore Stock'}</span>
                          <Icons.ArrowRight />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Prev / Next Slide Controls */}
              {heroSlides.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous product slide"
                    onClick={(e) => {
                      e.stopPropagation();
                      setHeroSlideIndex((prev) => (prev > 0 ? prev - 1 : heroSlides.length - 1));
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-[#032B5E]/75 hover:bg-[#F97316] text-white shadow-lg transition opacity-80 group-hover:opacity-100"
                  >
                    <Icons.ArrowLeft />
                  </button>
                  <button
                    type="button"
                    aria-label="Next product slide"
                    onClick={(e) => {
                      e.stopPropagation();
                      setHeroSlideIndex((prev) => (prev + 1) % heroSlides.length);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-[#032B5E]/75 hover:bg-[#F97316] text-white shadow-lg transition opacity-80 group-hover:opacity-100"
                  >
                    <Icons.ArrowRight />
                  </button>
                </>
              )}
            </div>

            {/* Bottom Dot Indicators */}
            {heroSlides.length > 1 && (
              <div className="flex items-center justify-center gap-1.5 mt-3">
                {heroSlides.map((s, idx) => (
                  <button
                    key={s.id || idx}
                    type="button"
                    aria-label={`Show ${s.name}`}
                    title={s.name}
                    onClick={() => setHeroSlideIndex(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      heroSlideIndex === idx
                        ? 'w-7 bg-[#F97316]'
                        : 'w-2 bg-slate-300 hover:bg-[#032B5E]/50'
                    }`}
                  />
                ))}
              </div>
            )}

            {/* "100% Original Products" Gold & Deep Navy Seal Badge */}
            <div className="pointer-events-none absolute -top-3 right-3 sm:top-3 sm:right-3 z-20 flex flex-col items-center">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#032B5E] border-[3px] border-amber-400 shadow-xl flex flex-col items-center justify-center text-center p-1.5">
                <span className="text-base sm:text-lg font-black text-amber-300 leading-none">100%</span>
                <span className="text-[10px] sm:text-[11px] font-extrabold text-white leading-tight mt-0.5">Original</span>
                <span className="text-[9px] sm:text-[10px] font-bold text-slate-200 leading-tight">Products</span>
                <span className="text-amber-400 text-[9px] mt-0.5 tracking-widest">★★★</span>
              </div>
            </div>
          </div>
        </div>

        {/* Signature Curved Deep Navy & Vibrant Orange Bottom Wave Divider */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden leading-none">
          <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className="w-full h-10 sm:h-16">
            <path
              d="M0,70 C480,95 1040,55 1440,8 L1440,90 L0,90 Z"
              fill="#F97316"
            />
            <path
              d="M0,78 C500,98 1060,62 1440,18 L1440,90 L0,90 Z"
              fill="#032B5E"
            />
          </svg>
        </div>
      </section>

      {/* 2. Clickable Brand Logos Strip */}
      <section className="bg-white border-y border-slate-200 shadow-2xs">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
          <div className="grid grid-cols-3 sm:grid-cols-6 divide-x divide-slate-200 items-center text-center">
            <button
              type="button"
              onClick={() => { setSelectedCategory('All'); setSelectedBrand('HP'); navigate('#/shop'); }}
              className="py-2 flex items-center justify-center hover:scale-105 transition"
              title="Browse HP Laptops"
            >
              <span className="w-10 h-10 rounded-full bg-[#0096D6] text-white font-black italic text-lg flex items-center justify-center shadow-xs">
                hp
              </span>
            </button>
            <button
              type="button"
              onClick={() => { setSelectedCategory('All'); setSelectedBrand('Dell'); navigate('#/shop'); }}
              className="py-2 flex items-center justify-center hover:scale-105 transition"
              title="Browse Dell Laptops"
            >
              <span className="w-10 h-10 rounded-full border-2 border-[#007DB8] text-[#007DB8] font-black text-[11px] tracking-tight flex items-center justify-center">
                DELL
              </span>
            </button>
            <button
              type="button"
              onClick={() => { setSelectedCategory('All'); setSelectedBrand('Lenovo'); navigate('#/shop'); }}
              className="py-2 flex items-center justify-center hover:scale-105 transition"
              title="Browse Lenovo ThinkPad"
            >
              <span className="bg-[#E2231A] text-white font-bold text-xs sm:text-sm px-3 py-1 rounded-xs tracking-wide shadow-2xs">
                Lenovo
              </span>
            </button>
            <button
              type="button"
              onClick={() => { setSelectedCategory('All'); setSelectedBrand('Asus'); navigate('#/shop'); }}
              className="py-2 flex items-center justify-center hover:scale-105 transition"
              title="Browse ASUS Laptops"
            >
              <span className="text-[#00539B] font-black italic text-base sm:text-lg tracking-wider">
                ASUS
              </span>
            </button>
            <button
              type="button"
              onClick={() => { setSelectedCategory('All'); setSelectedBrand('Acer'); navigate('#/shop'); }}
              className="py-2 flex items-center justify-center hover:scale-105 transition"
              title="Browse Acer Chromebooks & Laptops"
            >
              <span className="text-[#83B81A] font-black text-lg sm:text-xl tracking-tight">
                acer
              </span>
            </button>
            <button
              type="button"
              onClick={() => { setSelectedCategory('All'); setSelectedBrand('Apple'); navigate('#/shop'); }}
              className="py-2 flex items-center justify-center hover:scale-105 transition text-slate-900 font-bold text-sm gap-1"
              title="Browse Apple MacBooks"
            >
              <svg className="w-7 h-7 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      {/* 3. 4-Column Store Assurance Strip */}
      <section className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0 lg:divide-x divide-slate-200">
            <div className="flex items-center justify-center gap-3 px-4 py-2">
              <span className="text-[#032B5E]"><Icons.ShieldCheck /></span>
              <div className="text-left">
                <div className="text-xs sm:text-sm font-extrabold text-[#032B5E] leading-tight">100% Original Products</div>
                <div className="text-[11px] text-slate-500">Direct Grade A+ imports</div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 px-4 py-2">
              <span className="text-[#032B5E]"><Icons.Wrench /></span>
              <div className="text-left">
                <div className="text-xs sm:text-sm font-extrabold text-[#032B5E] leading-tight">7-Day Check Warranty</div>
                <div className="text-[11px] text-slate-500">Laptops &amp; Chromebooks</div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 px-4 py-2">
              <span className="text-[#032B5E]"><Icons.Headset /></span>
              <div className="text-left">
                <div className="text-xs sm:text-sm font-extrabold text-[#032B5E] leading-tight">Expert Support &amp; Advice</div>
                <div className="text-[11px] text-slate-500">Live WhatsApp video test</div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 px-4 py-2">
              <span className="text-[#032B5E]"><Icons.Tag /></span>
              <div className="text-left">
                <div className="text-xs sm:text-sm font-extrabold text-[#032B5E] leading-tight">Best Price Guarantee</div>
                <div className="text-[11px] text-slate-500">Wholesale &amp; Retail rates</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12 pt-10">
        {/* 4. Our Laptop Collection (4 Brand / Category Cards matching mockup) */}
        <section>
          <div className="flex items-center justify-center gap-4 mb-7">
            <span className="h-[2px] w-12 sm:w-20 bg-gradient-to-r from-transparent to-[#F97316]" />
            <h2 className="text-xl sm:text-2xl font-black text-[#032B5E] text-center">
              Our Laptop Collection
            </h2>
            <span className="h-[2px] w-12 sm:w-20 bg-gradient-to-l from-transparent to-[#F97316]" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {brandCollections.map((item) => (
              <div
                key={item.key}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-[#F97316]/50 transition p-5 flex flex-col items-center text-center group"
              >
                <div
                  onClick={() => {
                    setSelectedCategory(item.categoryFilter);
                    setSelectedBrand(item.brandFilter);
                    navigate('#/shop');
                  }}
                  className="relative w-full h-40 rounded-xl bg-slate-50 overflow-hidden mb-4 cursor-pointer flex items-center justify-center"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = heroLaptopsImg;
                    }}
                  />
                  <span className={`absolute top-2.5 left-2.5 ${item.badgeBg} text-white text-[11px] font-black px-2.5 py-0.5 rounded-md shadow`}>
                    {item.badgeText}
                  </span>
                </div>

                <h3 className="text-base font-extrabold text-[#032B5E] mb-3">{item.title}</h3>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory(item.categoryFilter);
                    setSelectedBrand(item.brandFilter);
                    navigate('#/shop');
                  }}
                  className="bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs font-bold px-5 py-2 rounded-full shadow-sm transition inline-flex items-center gap-1.5"
                >
                  <span>View Details</span>
                  <Icons.ArrowRight />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Our Services Dark Navy Rounded Banner */}
        <section className="bg-gradient-to-r from-[#032B5E] via-[#043470] to-[#032B5E] text-white rounded-3xl px-6 py-8 sm:px-10 sm:py-10 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 space-y-3 lg:border-r lg:border-orange-500/70 lg:pr-8">
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Our Services</h2>
              <p className="text-sm text-slate-200 leading-relaxed">
                Complete Laptop Solutions Under One Roof — Corporate Supply, Student Chromebooks &amp; Checked Hardware.
              </p>
              <div className="pt-1">
                <a
                  href="#/warranty"
                  className="bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs font-extrabold px-5 py-2.5 rounded-full shadow-md transition inline-flex items-center gap-1.5"
                >
                  <span>Learn More</span>
                  <Icons.ArrowRight />
                </a>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-6 sm:divide-x sm:divide-white/15 text-center">
              <button
                type="button"
                onClick={() => { setSelectedCategory('Laptops'); setSelectedBrand('All'); navigate('#/shop'); }}
                className="flex flex-col items-center gap-3 px-2 group"
              >
                <div className="w-16 h-16 rounded-full bg-white text-[#032B5E] flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                  <Icons.Laptop />
                </div>
                <span className="text-xs font-bold text-slate-100 group-hover:text-orange-300 transition leading-snug">
                  Laptops &amp;<br />Wholesale Supply
                </span>
              </button>

              <button
                type="button"
                onClick={() => { setSelectedCategory('Chromebooks'); setSelectedBrand('All'); navigate('#/shop'); }}
                className="flex flex-col items-center gap-3 px-2 group"
              >
                <div className="w-16 h-16 rounded-full bg-white text-[#032B5E] flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                  <Icons.Award />
                </div>
                <span className="text-xs font-bold text-slate-100 group-hover:text-orange-300 transition leading-snug">
                  Student &amp; Office<br />Chromebooks
                </span>
              </button>

              <a
                href="#/warranty"
                className="flex flex-col items-center gap-3 px-2 group"
              >
                <div className="w-16 h-16 rounded-full bg-white text-[#032B5E] flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                  <Icons.ShieldCheck />
                </div>
                <span className="text-xs font-bold text-slate-100 group-hover:text-orange-300 transition leading-snug">
                  7-Day Check<br />Warranty
                </span>
              </a>

              <button
                type="button"
                onClick={() => { setSelectedCategory('Tech Accessories'); setSelectedBrand('All'); navigate('#/shop'); }}
                className="flex flex-col items-center gap-3 px-2 group"
              >
                <div className="w-16 h-16 rounded-full bg-white text-[#032B5E] flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                  <Icons.Headset />
                </div>
                <span className="text-xs font-bold text-slate-100 group-hover:text-orange-300 transition leading-snug">
                  Original Tech<br />Accessories
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* 6. Featured Live Inventory Grid */}
        <section>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 gap-3">
            <div>
              <span className="text-xs uppercase font-extrabold text-[#F97316] tracking-wider">Top Sellers &bull; Live Inventory</span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#032B5E]">Featured Products</h2>
              <p className="text-sm text-slate-600 mt-0.5">Ready stock in Karachi with nationwide courier dispatch</p>
            </div>
            <button
              type="button"
              onClick={() => { setSelectedCategory('All'); setSelectedBrand('All'); navigate('#/shop'); }}
              className="text-sm font-extrabold text-[#F97316] hover:text-[#EA580C] inline-flex items-center gap-1.5 transition"
            >
              <span>View All Stock</span>
              <Icons.ArrowRight />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => {
              const price = getProductPrice(product);
              const isOutOfStock = product.stock <= 0;
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  price={price}
                  isOutOfStock={isOutOfStock}
                  navigate={navigate}
                  handleAddToCart={handleAddToCart}
                  createWhatsAppLink={createWhatsAppLink}
                />
              );
            })}
          </div>
        </section>

        {/* 7. Why Choose Next Tech? + Right Angled "Quality Never Compromise" Banner */}
        <section className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left 4 Features */}
            <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-center">
              <div className="flex items-center justify-center gap-4 mb-6">
                <span className="h-[2px] w-10 sm:w-16 bg-gradient-to-r from-transparent to-[#F97316]" />
                <h2 className="text-xl sm:text-2xl font-black text-[#032B5E] text-center">
                  Why Choose Next Tech?
                </h2>
                <span className="h-[2px] w-10 sm:w-16 bg-gradient-to-l from-transparent to-[#F97316]" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:divide-x divide-slate-200 text-center">
                <div className="flex flex-col items-center gap-2 px-2">
                  <span className="text-[#F97316]"><Icons.Award /></span>
                  <div className="text-xs font-extrabold text-[#032B5E] leading-snug">
                    Trusted<br />Across Pakistan
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2 px-2">
                  <span className="text-[#032B5E]"><Icons.Bolt /></span>
                  <div className="text-xs font-extrabold text-[#032B5E] leading-snug">
                    Fast &amp; Safe<br />Delivery Dispatch
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2 px-2">
                  <span className="text-[#032B5E]"><Icons.Truck /></span>
                  <div className="text-xs font-extrabold text-[#032B5E] leading-snug">
                    Competitive<br />Wholesale Prices
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2 px-2">
                  <span className="text-[#032B5E]"><Icons.Smile /></span>
                  <div className="text-xs font-extrabold text-[#032B5E] leading-snug">
                    Customer<br />Satisfaction
                  </div>
                </div>
              </div>
            </div>

            {/* Right Angled Deep Navy & Orange Banner */}
            <div className="lg:col-span-4 relative bg-[#032B5E] text-white flex items-center justify-center p-8 border-t-4 lg:border-t-0 lg:border-l-[6px] border-[#F97316]">
              <div className="text-center space-y-1">
                <div className="text-xl sm:text-2xl font-black italic tracking-tight text-white">
                  Quality Never
                </div>
                <div className="text-2xl sm:text-3xl font-black italic tracking-tight text-[#F97316]">
                  Compromise
                </div>
                <div className="text-[11px] text-slate-300 pt-2">
                  Karachi: Rs {settings.deliveryKarachi || CONFIG.deliveryChargeKarachi} &bull; Other Cities: Rs {settings.deliveryOther || CONFIG.deliveryChargeOther} Advance Delivery
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Bottom Proof & Direct Support Row: Customer Reviews (Left) + Contact Card (Right) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Verified Customer Reviews (Last 5 by default + View All + Write Review) */}
          <div className="lg:col-span-7">
            <CustomerReviewsSection
              product={null}
              reviews={reviews}
              onAddReview={onAddReview}
              triggerToast={triggerToast}
            />
          </div>

          {/* Right: Deep Navy Need Help? Contact Us Today! Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-gradient-to-br from-[#032B5E] to-[#021E43] text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-[#04397B] space-y-5">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 flex items-center justify-center shrink-0">
                  <Icons.Headset />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg sm:text-xl font-black text-white leading-tight">
                    Need Help? Contact Us Today!
                  </h3>
                  <p className="text-xs text-slate-300">
                    Request live hardware check videos, battery diagnostics &amp; current pricing.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
                <a
                  href={`tel:+${rawWaNumber}`}
                  className="text-2xl sm:text-3xl font-black tracking-tight text-white hover:text-orange-300 transition"
                >
                  {displayLocalPhone}
                </a>
                <a
                  href={createWhatsAppLink("Hello Next Tech! I need help choosing a laptop or Chromebook.")}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white font-extrabold text-xs px-5 py-3 rounded-full shadow-lg transition inline-flex items-center gap-2"
                >
                  <span>WhatsApp Now</span>
                  <Icons.ArrowRight />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px] text-slate-200 pt-2">
                <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <div className="font-bold text-orange-400 mb-0.5">Shop Location</div>
                  <div>{settings.storeAddress || CONFIG.storeInfo.address}</div>
                </div>
                <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <div className="font-bold text-orange-400 mb-0.5">Store Timings</div>
                  <div>{settings.workingHours || CONFIG.storeInfo.workingHours}</div>
                </div>
              </div>
            </div>

            {/* Store FAQ Quick Card */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-4">
              <div>
                <span className="text-[11px] uppercase tracking-wider font-extrabold text-[#F97316]">Quick Store Guide</span>
                <h2 className="text-lg font-black text-[#032B5E] mt-0.5">Frequently Asked Questions</h2>
              </div>
              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <h3 className="font-bold text-[#032B5E] mb-1">Where is Next Tech located and what are shop hours?</h3>
                  <p className="text-slate-600 leading-relaxed">
                    {settings.storeAddress || CONFIG.storeInfo.address} — {settings.workingHours || CONFIG.storeInfo.workingHours}.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <h3 className="font-bold text-[#032B5E] mb-1">What warranty covers Laptops &amp; Accessories?</h3>
                  <p className="text-slate-600 leading-relaxed">
                    7 Days Check Warranty &amp; 3 Days Replacement strictly apply to Laptops &amp; Chromebooks. Tech Accessories are tested on delivery.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <h3 className="font-bold text-[#032B5E] mb-1">What are advance delivery charges across Pakistan?</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Rs {settings.deliveryKarachi || CONFIG.deliveryChargeKarachi} in Karachi and Rs {settings.deliveryOther || CONFIG.deliveryChargeOther} for other cities nationwide (balance Cash on Delivery).
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}


/* ==========================================================================
   PAGE: SHOP
   ========================================================================== */
function ShopPage({
  products,
  settings,
  getProductPrice,
  navigate,
  handleAddToCart,
  createWhatsAppLink,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  selectedBrand,
  setSelectedBrand,
  sortBy,
  setSortBy
}) {
  const [pricePreset, setPricePreset] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [onlySaleDeals, setOnlySaleDeals] = useState(false);

  const activeProducts = useMemo(() => products.filter(p => p.status === 'active'), [products]);

  const filteredProducts = useMemo(() => {
    return activeProducts.filter(p => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedBrand !== 'All' && p.brand !== selectedBrand) return false;
      if (onlySaleDeals && !p.onSale) return false;

      // Price filter calculation
      const price = getProductPrice(p);
      if (pricePreset === 'under-30k' && price > 30000) return false;
      if (pricePreset === '30k-60k' && (price < 30000 || price > 60000)) return false;
      if (pricePreset === '60k-90k' && (price < 60000 || price > 90000)) return false;
      if (pricePreset === 'above-90k' && price < 90000) return false;
      if (minPrice && !isNaN(Number(minPrice)) && Number(minPrice) > 0 && price < Number(minPrice)) return false;
      if (maxPrice && !isNaN(Number(maxPrice)) && Number(maxPrice) > 0 && price > Number(maxPrice)) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesModel = p.model.toLowerCase().includes(q);
        const matchesBrand = p.brand.toLowerCase().includes(q);
        const matchesSpecs = p.specs.toLowerCase().includes(q);
        if (!matchesName && !matchesModel && !matchesBrand && !matchesSpecs) return false;
      }
      return true;
    }).sort((a, b) => {
      const priceA = getProductPrice(a);
      const priceB = getProductPrice(b);
      if (sortBy === 'price-low') return priceA - priceB;
      if (sortBy === 'price-high') return priceB - priceA;
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [activeProducts, selectedCategory, selectedBrand, searchQuery, sortBy, getProductPrice, pricePreset, minPrice, maxPrice, onlySaleDeals]);

  const handleResetAllFilters = () => {
    setSelectedCategory('All');
    setSelectedBrand('All');
    setSearchQuery('');
    setPricePreset('All');
    setMinPrice('');
    setMaxPrice('');
    setOnlySaleDeals(false);
  };

  const hasActiveFilters = selectedCategory !== 'All' || selectedBrand !== 'All' || searchQuery || pricePreset !== 'All' || minPrice || maxPrice || onlySaleDeals;

  return (
    <div className="max-w-[1540px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Search Products</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Model, specs, processor, brand..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-7 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <span className="absolute left-3 top-2.5 text-slate-400">
                <Icons.Search />
              </span>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-xs text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full py-2 px-3 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
            >
              <option value="All">All Categories</option>
              {CONFIG.categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Brand */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Brand</label>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full py-2 px-3 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
            >
              <option value="All">All Brands</option>
              {CONFIG.brands.map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          {/* Price Range Filter */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Price Range</label>
            <select
              value={pricePreset}
              onChange={(e) => {
                setPricePreset(e.target.value);
                if (e.target.value !== 'custom') {
                  setMinPrice('');
                  setMaxPrice('');
                }
              }}
              className="w-full py-2 px-3 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white font-medium text-slate-800"
            >
              <option value="All">All Prices</option>
              <option value="under-30k">Under Rs 30,000</option>
              <option value="30k-60k">Rs 30,000 – Rs 60,000</option>
              <option value="60k-90k">Rs 60,000 – Rs 90,000</option>
              <option value="above-90k">Above Rs 90,000</option>
              <option value="custom">Custom Range (Min/Max)</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full py-2 px-3 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Custom Min / Max Price Inputs */}
        {pricePreset === 'custom' && (
          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 bg-sky-50/50 p-3 rounded-lg">
            <span className="text-xs font-bold text-slate-700">Enter Price Range (PKR):</span>
            <div className="flex items-center gap-2">
              <div className="relative">
                <span className="absolute left-2.5 top-1.5 text-xs text-slate-400 font-semibold">Rs</span>
                <input
                  type="number"
                  placeholder="Min Price"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-28 pl-8 pr-2 py-1 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
                />
              </div>
              <span className="text-slate-400 text-xs font-medium">to</span>
              <div className="relative">
                <span className="absolute left-2.5 top-1.5 text-xs text-slate-400 font-semibold">Rs</span>
                <input
                  type="number"
                  placeholder="Max Price"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-28 pl-8 pr-2 py-1 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
                />
              </div>
              {(minPrice || maxPrice) && (
                <button
                  type="button"
                  onClick={() => { setMinPrice(''); setMaxPrice(''); }}
                  className="text-xs text-red-500 hover:text-red-700 font-semibold px-2 py-1"
                >
                  Clear Custom Range
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
          <button
            type="button"
            onClick={() => setOnlySaleDeals(!onlySaleDeals)}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 border ${
              onlySaleDeals
                ? 'bg-red-600 text-white border-red-600 shadow-xs'
                : 'bg-red-50 hover:bg-red-100 text-red-700 border-red-200'
            }`}
          >
            <span>🔥</span>
            <span>{onlySaleDeals ? 'Showing Sale Deals Only' : 'Filter Sale Deals'}</span>
          </button>

          <span className="text-slate-600 font-medium">
            Showing <strong className="text-sky-700">{filteredProducts.length}</strong> Products
          </span>
        </div>

        {/* Active Filter Pills */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
            <span className="text-slate-500 font-medium">Active Filters:</span>
            {onlySaleDeals && (
              <span className="bg-red-100 text-red-800 px-2.5 py-1 rounded-full flex items-center gap-1 font-bold">
                🔥 Only Sale Deals
                <button type="button" onClick={() => setOnlySaleDeals(false)} className="text-red-600 hover:text-black">✕</button>
              </span>
            )}
            {selectedCategory !== 'All' && (
              <span className="bg-sky-100 text-sky-800 px-2.5 py-1 rounded-full flex items-center gap-1">
                Category: {selectedCategory}
                <button type="button" onClick={() => setSelectedCategory('All')} className="text-sky-600 hover:text-black">✕</button>
              </span>
            )}
            {selectedBrand !== 'All' && (
              <span className="bg-sky-100 text-sky-800 px-2.5 py-1 rounded-full flex items-center gap-1">
                Brand: {selectedBrand}
                <button type="button" onClick={() => setSelectedBrand('All')} className="text-sky-600 hover:text-black">✕</button>
              </span>
            )}
            {pricePreset !== 'All' && (
              <span className="bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full flex items-center gap-1 font-semibold">
                Price: {
                  pricePreset === 'under-30k' ? 'Under Rs 30,000' :
                  pricePreset === '30k-60k' ? 'Rs 30,000 – Rs 60,000' :
                  pricePreset === '60k-90k' ? 'Rs 60,000 – Rs 90,000' :
                  pricePreset === 'above-90k' ? 'Above Rs 90,000' :
                  `Rs ${minPrice ? Number(minPrice).toLocaleString() : '0'} – ${maxPrice ? Number(maxPrice).toLocaleString() : 'Any'}`
                }
                <button
                  type="button"
                  onClick={() => { setPricePreset('All'); setMinPrice(''); setMaxPrice(''); }}
                  className="text-amber-800 hover:text-black font-bold ml-0.5"
                >
                  ✕
                </button>
              </span>
            )}
            {searchQuery && (
              <span className="bg-slate-100 text-slate-800 px-2.5 py-1 rounded-full flex items-center gap-1">
                Search: "{searchQuery}"
                <button type="button" onClick={() => setSearchQuery('')} className="text-slate-500 hover:text-black">✕</button>
              </span>
            )}
            <button
              type="button"
              onClick={handleResetAllFilters}
              className="text-sky-600 hover:underline font-bold ml-2"
            >
              Clear All Filters
            </button>
          </div>
        )}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm max-w-lg mx-auto">
          <div className="w-16 h-16 mx-auto mb-4 bg-sky-50 text-sky-400 rounded-full flex items-center justify-center">
            <Icons.Search />
          </div>
          <h3 className="text-lg font-bold text-slate-900">No products found!</h3>
          <p className="text-sm text-slate-600 mt-2 mb-6">
            No products match your search or price criteria. Please adjust your price range or contact us directly on WhatsApp.
          </p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={handleResetAllFilters}
              className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold"
            >
              Reset Filters
            </button>
            <a
              href={createWhatsAppLink("Hello Next Tech, I am looking for a specific laptop model.")}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Icons.WhatsApp />
              <span>Ask on WhatsApp</span>
            </a>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => {
            const price = getProductPrice(product);
            const isOutOfStock = product.stock <= 0;
            return (
              <ProductCard
                key={product.id}
                product={product}
                price={price}
                isOutOfStock={isOutOfStock}
                navigate={navigate}
                handleAddToCart={handleAddToCart}
                createWhatsAppLink={createWhatsAppLink}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   COMPONENT: REUSABLE PRODUCT CARD (WooCommerce Style with Red Sale Tag)
   ========================================================================== */
function ProductCard({
  product,
  price,
  isOutOfStock,
  navigate,
  handleAddToCart,
  createWhatsAppLink
}) {
  const shortSpecs = useMemo(() => {
    if (!product.specs) return '';
    const lines = product.specs.split('\n').filter(l => l.trim().length > 0);
    return lines.slice(0, 2).join(' • ');
  }, [product.specs]);

  const imagesList = useMemo(() => {
    if (Array.isArray(product.images) && product.images.length > 0) {
      return product.images;
    }
    return product.imageUrl ? [product.imageUrl] : [];
  }, [product]);

  // 1st image is ALWAYS the main catalog/thumbnail image
  const mainImage = imagesList[0] || 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80';

  const waMessage = `Hello Next Tech, I want to order:\nProduct: ${product.name}\nPrice: ${formatPKR(price)}\nQuantity: 1\nPlease confirm availability and delivery.`;

  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
      <div>
        {/* Product Image & Badges */}
        <div className="relative aspect-4/3 bg-slate-100 overflow-hidden cursor-pointer" onClick={() => navigate(`#/product/${product.id}`)}>
          <img
            src={mainImage}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = `https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80`;
            }}
          />
          {/* Top Left: Brand and Red SALE Tag */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 items-start">
            {Boolean(product.onSale) && (
              <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded shadow-md uppercase tracking-wider flex items-center gap-1">
                <span>🔥</span>
                <span>SALE</span>
              </span>
            )}
            <span className="bg-[#032B5E]/90 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-md backdrop-blur-xs">
              {product.brand}
            </span>
          </div>

          {/* Top Right: Stock and Multi-Image Count */}
          <div className="absolute top-2.5 right-2.5 flex flex-col items-end gap-1">
            {isOutOfStock ? (
              <span className="bg-red-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-md shadow">
                Out of Stock
              </span>
            ) : (
              <span className="bg-emerald-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-md shadow">
                In Stock ({product.stock})
              </span>
            )}
            {imagesList.length > 1 && (
              <span className="bg-[#032B5E]/85 backdrop-blur-xs text-orange-300 text-[10px] font-semibold px-2 py-0.5 rounded shadow flex items-center gap-1">
                <Icons.Camera />
                <span>{imagesList.length} Photos</span>
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-slate-500 uppercase tracking-wider">{product.category}</span>
            <span className="flex items-center gap-1 text-amber-500 font-bold" title="Customer Rating">
              <Icons.Star />
              <span>{getProductRatingStats(product.id).average}</span>
            </span>
          </div>
          <h3
            onClick={() => navigate(`#/product/${product.id}`)}
            className="font-bold text-sm text-[#032B5E] line-clamp-1 hover:text-[#F97316] cursor-pointer transition"
            title={product.name}
          >
            {product.name}
          </h3>
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed min-h-[34px]">
            {shortSpecs || (product.category === 'Tech Accessories' ? '100% Genuine original accessory. Tested on delivery.' : 'Grade A imported condition with original charger & 7 days warranty.')}
          </p>

          {/* Pricing Display */}
          <div className="pt-2 border-t border-slate-100 flex items-baseline justify-between">
            <div>
              <div className="text-lg font-black text-[#032B5E]">
                {formatPKR(price)}
              </div>
              <div className="text-[10px] text-slate-500 font-medium">
                Wholesale &amp; Retail
              </div>
            </div>
            {product.category === 'Tech Accessories' ? (
              <div className="text-[10px] text-slate-600 font-semibold bg-slate-100 px-2 py-0.5 rounded">
                Check on Delivery
              </div>
            ) : (
              <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                <Icons.Shield />
                <span>7D Warranty</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="p-4 pt-0 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => navigate(`#/product/${product.id}`)}
            className="w-full py-2 rounded-full text-xs font-bold border border-[#032B5E] text-[#032B5E] hover:bg-slate-100 transition"
          >
            Details
          </button>
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => handleAddToCart(product, 1)}
            className={`w-full py-2 rounded-full text-xs font-bold transition ${
              isOutOfStock
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white shadow-xs'
            }`}
          >
            {isOutOfStock ? 'Sold Out' : 'Add to Cart'}
          </button>
        </div>

        <a
          href={createWhatsAppLink(waMessage)}
          target="_blank"
          rel="noreferrer"
          className="w-full py-2 rounded-full text-xs font-bold bg-[#25D366] hover:bg-[#20ba59] text-white flex items-center justify-center gap-1.5 shadow-xs transition"
        >
          <Icons.WhatsApp />
          <span>Order on WhatsApp</span>
        </a>
      </div>
    </div>
  );
}


/* ==========================================================================
   COMPONENT: CUSTOMER REVIEWS & RATINGS (Write Review & Star Ratings)
   ========================================================================== */
function CustomerReviewsSection({ product, reviews, onAddReview, triggerToast }) {
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [city, setCity] = useState('Karachi');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setShowAllReviews(false);
  }, [product?.id]);

  // Relevant reviews sorted newest-first (last 5 shown by default)
  const relevantReviews = useMemo(() => {
    if (!reviews || !Array.isArray(reviews)) return [];
    const sorted = [...reviews].sort(
      (a, b) =>
        new Date(b.createdAt || b.date || 0).getTime() -
        new Date(a.createdAt || a.date || 0).getTime()
    );
    if (!product) return sorted;
    const direct = sorted.filter(r => r.productId === product.id);
    return direct.length > 0 ? direct : sorted;
  }, [reviews, product]);

  const displayedReviews = useMemo(() => {
    return showAllReviews ? relevantReviews : relevantReviews.slice(0, 5);
  }, [relevantReviews, showAllReviews]);

  const avgRating = useMemo(() => {
    if (relevantReviews.length === 0) return '5.0';
    const sum = relevantReviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
    return (sum / relevantReviews.length).toFixed(1);
  }, [relevantReviews]);

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!customerName.trim() || !comment.trim()) {
      triggerToast('Please provide your name and review comments.');
      return;
    }
    setSubmitting(true);
    onAddReview({
      productId: product ? product.id : null,
      productName: product ? product.name : 'Next Tech Store',
      customerName: customerName.trim(),
      city: city || 'Karachi',
      rating,
      comment: comment.trim()
    });
    setCustomerName('');
    setComment('');
    setRating(5);
    setShowReviewForm(false);
    setSubmitting(false);
  };

  const ratingLabels = {
    1: '1 Star - Poor',
    2: '2 Stars - Fair',
    3: '3 Stars - Good',
    4: '4 Stars - Very Good',
    5: '5 Stars - Excellent'
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
      {/* Header and Summary */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-[2px] w-7 bg-[#F97316]" />
            <span className="text-xs uppercase font-extrabold text-[#F97316] tracking-wider">
              Verified Feedback
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#032B5E] mt-1">
            What Our Customers Say
          </h2>
          <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-600">
            <div className="flex items-center text-amber-500 font-bold text-sm">
              <span className="text-base mr-1 text-[#032B5E]">{avgRating}</span>
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span key={star} className={star <= Math.round(Number(avgRating)) ? 'text-amber-400' : 'text-slate-300'}>
                    ★
                  </span>
                ))}
              </div>
            </div>
            <span>&bull;</span>
            <span className="font-semibold text-slate-700">{relevantReviews.length} Verified Customer Reviews</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowReviewForm(!showReviewForm)}
          className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs font-bold transition flex items-center gap-2 shadow-sm"
        >
          <span>✍️</span>
          <span>{showReviewForm ? 'Cancel Review' : 'Write a Review'}</span>
        </button>
      </div>

      {/* Review Submission Form */}
      {showReviewForm && (
        <form onSubmit={handleSubmitReview} className="bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-4">
          <div className="border-b border-slate-200 pb-2">
            <h3 className="font-bold text-sm text-slate-900">Share Your Review & Rating</h3>
            <p className="text-[11px] text-slate-500">
              Reviewing: <strong>{product ? product.name : 'Next Tech Store'}</strong>
            </p>
          </div>

          {/* Star Rating Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Your Rating (1 to 5 Stars) *
            </label>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => {
                  const active = (hoverRating || rating) >= s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onMouseEnter={() => setHoverRating(s)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(s)}
                      className="p-1 text-2xl transition transform hover:scale-125 focus:outline-none"
                    >
                      <span className={active ? 'text-amber-400' : 'text-slate-300'}>★</span>
                    </button>
                  );
                })}
              </div>
              <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                {ratingLabels[hoverRating || rating]}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Your Full Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Farhan Ahmed"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Your City *</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
              >
                <option value="Karachi">Karachi</option>
                <option value="Lahore">Lahore</option>
                <option value="Islamabad">Islamabad</option>
                <option value="Rawalpindi">Rawalpindi</option>
                <option value="Faisalabad">Faisalabad</option>
                <option value="Multan">Multan</option>
                <option value="Peshawar">Peshawar</option>
                <option value="Quetta">Quetta</option>
                <option value="Hyderabad">Hyderabad</option>
                <option value="Sialkot">Sialkot</option>
                <option value="Other City">Other City (Pakistan)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Your Review / Experience *
            </label>
            <textarea
              required
              rows={3}
              placeholder="Tell other buyers about hardware condition, battery life, speed, packing, and overall satisfaction..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={() => setShowReviewForm(false)}
              className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow transition"
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      )}

      {/* Reviews List (Last 5 shown by default, click View All to expand) */}
      <div className="space-y-4">
        {displayedReviews.length === 0 ? (
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
            No customer reviews yet. Be the first to leave a review!
          </div>
        ) : (
          displayedReviews.map((rev) => (
            <div key={rev.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#032B5E] text-white font-bold text-xs flex items-center justify-center shadow-xs">
                    {(rev.customerName || 'C').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-bold text-xs text-[#032B5E] flex items-center gap-1.5">
                      <span>{rev.customerName}</span>
                      <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded">
                        Verified Buyer
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500">
                      📍 {rev.city} &bull; {rev.date}
                    </div>
                  </div>
                </div>

                {/* Rating stars */}
                <div className="flex items-center gap-1 text-amber-400 text-sm">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <span key={s} className={s <= (Number(rev.rating) || 5) ? 'text-amber-400' : 'text-slate-300'}>
                      ★
                    </span>
                  ))}
                </div>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed pl-11 italic">
                "{rev.comment}"
              </p>
            </div>
          ))
        )}

        {relevantReviews.length > 5 && (
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
            <span className="text-xs text-slate-500">
              Showing <strong>{displayedReviews.length}</strong> of <strong>{relevantReviews.length}</strong> reviews
            </span>
            <button
              type="button"
              onClick={() => setShowAllReviews((prev) => !prev)}
              className="px-5 py-2.5 rounded-full bg-[#032B5E] hover:bg-[#021E43] text-white text-xs font-bold transition shadow-xs"
            >
              {showAllReviews ? 'Show Last 5 Reviews' : `View All Reviews (${relevantReviews.length})`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==========================================================================
   PAGE: PRODUCT DETAIL (1st image is main, remaining images showcased in gallery)
   ========================================================================== */
function ProductDetailPage({
  productId,
  products,
  settings,
  getProductPrice,
  navigate,
  handleAddToCart,
  createWhatsAppLink,
  reviews,
  onAddReview,
  triggerToast
}) {
  const product = useMemo(() => getProductById(productId), [productId, products]);
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Normalize image list (up to 5 images)
  const productImages = useMemo(() => {
    if (!product) return [];
    if (Array.isArray(product.images) && product.images.length > 0) {
      return product.images.slice(0, 5);
    }
    return product.imageUrl ? [product.imageUrl] : [];
  }, [product]);

  // Reset active image index when product changes
  useEffect(() => {
    setActiveImageIndex(0);
  }, [productId]);

  if (!product) {
    return (
      <div className="max-w-[1540px] mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Product Not Found</h2>
        <p className="text-slate-600 text-sm mt-2 mb-6">This product might have been removed or the link is incorrect.</p>
        <button
          onClick={() => navigate('#/shop')}
          className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm shadow"
        >
          Browse All Products
        </button>
      </div>
    );
  }

  const sellingPrice = getProductPrice(product);
  const isOutOfStock = product.stock <= 0;
  const specLines = product.specs ? product.specs.split('\n').filter(s => s.trim().length > 0) : [];

  const currentPreviewImage = productImages[activeImageIndex] || productImages[0] || 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80';

  const waMessage = `Hello Next Tech, I want to order:\nProduct: ${product.name}\nBrand: ${product.brand} (Model: ${product.model})\nPrice: ${formatPKR(sellingPrice)}\nQuantity: ${quantity}\nTotal: ${formatPKR(sellingPrice * quantity)}\nPlease confirm availability and delivery to my address.`;

  return (
    <div className="max-w-[1540px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumb Navigation */}
      <nav className="text-xs text-slate-500 flex items-center gap-2">
        <a href="#/" className="hover:text-sky-600">Home</a>
        <span>/</span>
        <a href="#/shop" className="hover:text-sky-600">Shop</a>
        <span>/</span>
        <span className="text-slate-800 font-semibold">{product.category}</span>
        <span>/</span>
        <span className="text-slate-500 truncate max-w-[200px]">{product.name}</span>
      </nav>

      {/* Main Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-sm">
        {/* Left Column: Multi-Image Gallery Showcase (Up to 5 images) */}
        <div className="lg:col-span-6 space-y-4">
          {/* Main Large Image Display */}
          <div className="aspect-4/3 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 relative group">
            <img
              src={currentPreviewImage}
              alt={product.name}
              className="w-full h-full object-cover transition-all duration-300"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = `https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80`;
              }}
            />
            <div className="absolute top-4 left-4 flex items-center gap-2">
              {Boolean(product.onSale) && (
                <span className="bg-red-600 text-white text-xs font-black px-3 py-1.5 rounded-lg shadow-md uppercase tracking-wider flex items-center gap-1 animate-pulse">
                  <span>🔥</span>
                  <span>SALE DEAL</span>
                </span>
              )}
              <span className="bg-sky-700/95 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow">
                {product.brand}
              </span>
              {activeImageIndex === 0 && (
                <span className="bg-amber-500 text-slate-900 text-xs font-black px-2.5 py-1 rounded-lg shadow flex items-center gap-1">
                  <Icons.Star />
                  <span>Main View</span>
                </span>
              )}
            </div>

            <div className="absolute top-4 right-4">
              {isOutOfStock ? (
                <span className="bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow">
                  Out of Stock
                </span>
              ) : (
                <span className="bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow">
                  In Stock ({product.stock} units available)
                </span>
              )}
            </div>

            {/* Previous & Next Arrows (if multiple images exist) */}
            {productImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : productImages.length - 1))}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white transition shadow opacity-80 group-hover:opacity-100"
                  title="Previous Photo"
                >
                  <Icons.ArrowLeft />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveImageIndex((prev) => (prev < productImages.length - 1 ? prev + 1 : 0))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white transition shadow opacity-80 group-hover:opacity-100"
                  title="Next Photo"
                >
                  <Icons.ArrowRight />
                </button>
                <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-xs text-white text-[11px] px-2.5 py-1 rounded-md font-mono">
                  {activeImageIndex + 1} / {productImages.length}
                </div>
              </>
            )}
          </div>

          {/* Gallery Thumbnails Strip (Up to 5 images shown in details) */}
          {productImages.length > 1 && (
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                <span className="font-semibold text-slate-700">Detailed Product Photos ({productImages.length} available):</span>
                <span>Click to view angle</span>
              </div>
              <div className="grid grid-cols-5 gap-2.5">
                {productImages.map((imgSrc, idx) => {
                  const isCurrent = activeImageIndex === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative aspect-square rounded-xl overflow-hidden border-2 transition transform active:scale-95 ${
                        isCurrent
                          ? 'border-sky-500 ring-2 ring-sky-500/30 shadow-md scale-102'
                          : 'border-slate-200 hover:border-slate-400 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={imgSrc}
                        alt={`Photo angle ${idx + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = `https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80`;
                        }}
                      />
                      {idx === 0 && (
                        <div className="absolute bottom-0 inset-x-0 bg-sky-900/90 text-[9px] font-bold text-white text-center py-0.5">
                          MAIN
                        </div>
                      )}
                      {idx > 0 && (
                        <div className="absolute bottom-0 inset-x-0 bg-slate-900/60 text-[9px] font-semibold text-white text-center py-0.5">
                          #{idx + 1}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Guarantee Badges */}
          <div className="grid grid-cols-3 gap-3 text-center text-xs pt-1">
            <div className={`p-3 rounded-xl border ${product.category === 'Tech Accessories' ? 'bg-amber-50/70 border-amber-200' : 'bg-sky-50/60 border-sky-200'}`}>
              <div className="font-bold text-slate-900">
                {product.category === 'Tech Accessories' ? 'On Delivery' : '7 Days'}
              </div>
              <div className="text-slate-500 text-[11px]">
                {product.category === 'Tech Accessories' ? 'Check & Test Only' : 'Check Warranty'}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="font-bold text-slate-900">
                {product.category === 'Tech Accessories' ? '100% Genuine' : '3 Days'}
              </div>
              <div className="text-slate-500 text-[11px]">
                {product.category === 'Tech Accessories' ? 'OEM Quality' : 'Replacement Policy'}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="font-bold text-slate-900">Advance</div>
              <div className="text-slate-500 text-[11px]">Courier Delivery</div>
            </div>
          </div>
        </div>

        {/* Right Column: Details & Purchasing */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="inline-block text-xs font-extrabold uppercase tracking-wider text-sky-600 mb-1">
              {product.category} &bull; Model: {product.model}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {product.name}
            </h1>

            {/* Product Rating & Policy Indicator */}
            {(() => {
              const stats = getProductRatingStats(product.id);
              return (
                <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-slate-600">
                  <div className="flex items-center text-amber-400 text-sm">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <span key={s} className={s <= Math.round(Number(stats.average)) ? 'text-amber-400' : 'text-slate-300'}>
                        ★
                      </span>
                    ))}
                  </div>
                  <span className="font-bold text-slate-800">{stats.average} / 5.0</span>
                  <span className="text-slate-400">&bull;</span>
                  <span className="text-slate-600 font-medium">({stats.count} {stats.count === 1 ? 'Customer Review' : 'Customer Reviews'})</span>
                  {product.category === 'Tech Accessories' ? (
                    <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full">
                      ⚠️ No 7-Day Warranty / No 3-Day Replacement
                    </span>
                  ) : (
                    <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                      🛡️ 7D Check Warranty + 3D Replacement
                    </span>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Pricing Box */}
          <div className="bg-sky-50/50 rounded-2xl p-5 border border-sky-100 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-500 font-medium">Selling Price</div>
              <div className="text-3xl font-black text-sky-700">
                {formatPKR(sellingPrice)}
              </div>
            </div>
            <div className="text-right text-xs">
              <div className="text-emerald-700 font-bold">Standard Advance Delivery:</div>
              <div className="text-slate-600">Karachi: <strong>Rs 500</strong> &bull; Other Cities: <strong>Rs 1,000</strong></div>
            </div>
          </div>

          {/* Explicit Warranty Policy Alert */}
          {product.category === 'Tech Accessories' ? (
            <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-300 text-xs text-amber-950 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-amber-900">
                <span className="text-sm">⚠️</span>
                <span>Important Policy Notice for Tech Accessories:</span>
              </div>
              <p className="leading-relaxed">
                Accessories ki <strong>7 Days Check Warranty nahi hai</strong> aur <strong>na hi 3 Days Replacement Policy</strong> hai. Accessories (chargers, power cords, cables, adapters, mice) delivery ke waqt check aur test ki jati hain.
              </p>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-950 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                <span className="text-sm">🛡️</span>
                <span>7 Days Check Warranty & 3 Days Replacement Guarantee:</span>
              </div>
              <p className="leading-relaxed">
                Next Tech provides a full <strong>7 Days Hardware Check Warranty</strong> and <strong>3 Days Replacement Guarantee</strong> for laptops and Chromebooks.
              </p>
            </div>
          )}

          {/* Full Specifications */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-3 uppercase tracking-wider">
              Technical Specifications & Condition
            </h3>
            <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5">
              {specLines.length > 0 ? (
                specLines.map((line, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                    <span className="text-sky-600 font-bold shrink-0 mt-0.5">✔</span>
                    <span>{line}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">Certified Grade A corporate laptop with authentic charger.</p>
              )}
            </div>
          </div>

          {/* Quantity Selector & Action Buttons */}
          <div className="space-y-4 pt-2">
            {!isOutOfStock && (
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold text-slate-700">Quantity:</span>
                <div className="flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 font-bold text-sm"
                  >
                    -
                  </button>
                  <span className="px-4 py-1 text-sm font-bold text-slate-800">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 font-bold text-sm"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs text-slate-500">(Stock available: {product.stock})</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                disabled={isOutOfStock}
                onClick={() => handleAddToCart(product, quantity)}
                className={`py-3.5 px-6 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 ${
                  isOutOfStock
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-sky-600 hover:bg-sky-700 text-white shadow-md'
                }`}
              >
                <Icons.Cart />
                <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
              </button>

              <a
                href={createWhatsAppLink(waMessage)}
                target="_blank"
                rel="noreferrer"
                className="py-3.5 px-6 rounded-xl font-bold text-sm bg-[#25D366] hover:bg-[#20ba59] text-white flex items-center justify-center gap-2 shadow-md transition"
              >
                <Icons.WhatsApp />
                <span>Order on WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 space-y-1">
            <p className="font-bold">💡 Video Verification Available:</p>
            <p>
              You can request real-time video testing and cosmetic photos on WhatsApp before dispatch to inspect the laptop thoroughly.
            </p>
          </div>
        </div>
      </div>

      {/* Customer Reviews & Star Ratings Section */}
      <CustomerReviewsSection
        product={product}
        reviews={reviews}
        onAddReview={onAddReview}
        triggerToast={triggerToast}
      />
    </div>
  );
}

/* ==========================================================================
   PAGE: CART
   ========================================================================== */
function CartPage({
  cart,
  settings,
  navigate,
  handleUpdateQty,
  handleRemoveFromCart,
  handleClearCart,
  createWhatsAppLink
}) {
  const [selectedCityOption, setSelectedCityOption] = useState('Karachi');

  const deliveryCharge = useMemo(() => {
    return calculateDeliveryFee(selectedCityOption, settings);
  }, [selectedCityOption, settings]);

  const subtotal = useMemo(() => {
    return cart.reduce((acc, item) => {
      const unitSelling = calculateSellingPrice(item.wholesalePrice, settings.markup);
      return acc + (unitSelling * item.quantity);
    }, 0);
  }, [cart, settings.markup]);

  const total = subtotal + (cart.length > 0 ? deliveryCharge : 0);

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-20 h-20 mx-auto rounded-full bg-slate-100 text-slate-400 flex items-center justify-center">
          <Icons.Cart />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900">Your cart is empty!</h2>
        <p className="text-slate-600 text-sm max-w-md mx-auto">
          You haven't added any laptops or accessories to your cart yet. Browse our inventory to find great deals.
        </p>
        <div className="pt-4">
          <button
            onClick={() => navigate('#/shop')}
            className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow"
          >
            Browse Products Now
          </button>
        </div>
      </div>
    );
  }

  const waCartMessage = `Hello Next Tech!\nCart Order Inquiry:\n${cart.map((i, idx) => `${idx + 1}. ${i.name} x ${i.quantity} = ${formatPKR(calculateSellingPrice(i.wholesalePrice, settings.markup) * i.quantity)}`).join('\n')}\nSubtotal: ${formatPKR(subtotal)}\nAdvance Delivery (${selectedCityOption}): ${formatPKR(deliveryCharge)}\nTotal: ${formatPKR(total)}\nPlease confirm order.`;

  return (
    <div className="max-w-[1540px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Shopping Cart</h1>
          <p className="text-xs text-slate-500 mt-1">Review your selected items before proceeding to checkout</p>
        </div>
        <button
          onClick={handleClearCart}
          className="text-xs font-semibold text-red-600 hover:text-red-700 hover:underline flex items-center gap-1"
        >
          <Icons.Trash />
          <span>Clear Entire Cart</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Cart Line Items */}
        <div className="lg:col-span-8 space-y-4">
          {cart.map((item) => {
            const unitPrice = calculateSellingPrice(item.wholesalePrice, settings.markup);
            const lineTotal = unitPrice * item.quantity;
            return (
              <div
                key={item.productId}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover bg-slate-100 shrink-0 border border-slate-100"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = `https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80`;
                    }}
                  />
                  <div>
                    <span className="text-[10px] font-bold uppercase text-sky-700">{item.brand}</span>
                    <h3 className="font-bold text-sm text-slate-900 line-clamp-1">{item.name}</h3>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Unit Price: <span className="font-semibold text-slate-800">{formatPKR(unitPrice)}</span>
                    </div>
                  </div>
                </div>

                {/* Controls and Total */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-0 border-slate-100">
                  <div className="flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
                    <button
                      onClick={() => handleUpdateQty(item.productId, -1)}
                      className="px-2.5 py-1 text-slate-600 hover:bg-slate-100 font-bold text-xs"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 text-xs font-bold text-slate-800">{item.quantity}</span>
                    <button
                      onClick={() => handleUpdateQty(item.productId, 1)}
                      className="px-2.5 py-1 text-slate-600 hover:bg-slate-100 font-bold text-xs"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right min-w-[90px]">
                    <div className="text-sm font-black text-sky-700">{formatPKR(lineTotal)}</div>
                  </div>

                  <button
                    onClick={() => handleRemoveFromCart(item.productId)}
                    title="Remove item"
                    className="text-slate-400 hover:text-red-600 transition p-1"
                  >
                    <Icons.Trash />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5 sticky top-24">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Order Summary
            </h3>

            {/* Delivery Destination Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Delivery Destination:</label>
              <select
                value={selectedCityOption}
                onChange={(e) => setSelectedCityOption(e.target.value)}
                className="w-full py-2 px-3 text-xs rounded-lg border border-slate-300 bg-sky-50/50 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option value="Karachi">Karachi (Rs 500 Advance Delivery)</option>
                <option value="Other City">Other Cities in Pakistan (Rs 1,000 Advance Delivery)</option>
              </select>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({cart.length} unique items)</span>
                <span className="font-bold text-slate-800">{formatPKR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Standard Advance Delivery ({selectedCityOption})</span>
                <span className="font-bold text-slate-800">{formatPKR(deliveryCharge)}</span>
              </div>
              <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                <span className="text-sm font-bold text-slate-900">Total Amount</span>
                <span className="text-xl font-black text-sky-700">{formatPKR(total)}</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => navigate('#/checkout')}
                className="w-full py-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow transition"
              >
                Proceed to Checkout &rarr;
              </button>

              <a
                href={createWhatsAppLink(waCartMessage)}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition"
              >
                <Icons.WhatsApp />
                <span>Instant Order via WhatsApp</span>
              </a>
            </div>

            <div className="text-[11px] text-slate-400 text-center leading-relaxed">
              Standard advance delivery fee covers express courier booking & 7 days check warranty.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   PAGE: CHECKOUT
   ========================================================================== */
function CheckoutPage({
  cart,
  settings,
  navigate,
  clearCart,
  onOrderPlaced,
  createWhatsAppLink
}) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Karachi');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [formError, setFormError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  const deliveryCharge = useMemo(() => {
    return calculateDeliveryFee(city, settings);
  }, [city, settings]);

  const subtotal = useMemo(() => {
    return cart.reduce((acc, item) => {
      const unitSelling = calculateSellingPrice(item.wholesalePrice, settings.markup);
      return acc + (unitSelling * item.quantity);
    }, 0);
  }, [cart, settings.markup]);

  const total = subtotal + (cart.length > 0 ? deliveryCharge : 0);

  const validatePhone = (num) => {
    const cleaned = num.replace(/[^0-9]/g, '');
    return /^03\d{9}$/.test(cleaned);
  };

  const handleSubmitOrder = (e) => {
    e.preventDefault();
    setFormError('');

    if (!customerName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }

    if (!validatePhone(phone)) {
      setFormError('Please enter a valid Pakistani mobile number (03XXXXXXXXX format, 11 digits).');
      return;
    }

    if (!city.trim()) {
      setFormError('Please enter your city.');
      return;
    }

    if (!address.trim()) {
      setFormError('Please enter your complete delivery address.');
      return;
    }

    if (cart.length === 0) {
      setFormError('Your cart is empty. Please add items to your cart.');
      return;
    }

    const items = cart.map(i => ({
      productId: i.productId,
      name: i.name,
      brand: i.brand,
      quantity: i.quantity,
      unitPrice: calculateSellingPrice(i.wholesalePrice, settings.markup),
      totalPrice: calculateSellingPrice(i.wholesalePrice, settings.markup) * i.quantity
    }));

    const newOrder = addOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      city: city.trim(),
      address: address.trim(),
      notes: notes.trim(),
      items,
      subtotal,
      deliveryCharge,
      total,
      paymentMethod
    });

    // Sync to Firestore in real-time & update stock
    createOrderInFirestore(newOrder).catch(err => console.warn('Order sync:', err));
    newOrder.items.forEach(item => {
      const updatedProd = getProductById(item.productId);
      if (updatedProd) {
        updateProductInFirestore(item.productId, { stock: updatedProd.stock }).catch(() => {});
      }
    });

    clearCart();
    setPlacedOrder(newOrder);
    onOrderPlaced(newOrder);
  };

  if (placedOrder) {
    const orderItemsSummary = placedOrder.items
      .map(i => `• ${i.name} (Qty: ${i.quantity}) - ${formatPKR(i.totalPrice)}`)
      .join('\n');

    const whatsappOrderText = `Hello Next Tech!\n*New Order Confirmation: #${placedOrder.orderNumber}*\n\n*Customer Name:* ${placedOrder.customerName}\n*Phone:* ${placedOrder.phone}\n*City:* ${placedOrder.city}\n*Address:* ${placedOrder.address}\n\n*Items Ordered:*\n${orderItemsSummary}\n\n*Subtotal:* ${formatPKR(placedOrder.subtotal)}\n*Advance Delivery Fee:* ${formatPKR(placedOrder.deliveryCharge)}\n*Total Bill:* ${formatPKR(placedOrder.total)}\n*Payment Method:* ${placedOrder.paymentMethod}\n\nPlease confirm my order and send courier tracking once dispatched.`;

    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl text-center space-y-5">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full mx-auto flex items-center justify-center font-bold text-2xl">
            ✓
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Order Placed Successfully</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Thank you, {placedOrder.customerName}!
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">
              Your order has been recorded successfully with status <strong>Pending</strong>.<br />
              Order Reference Number: <strong className="text-slate-900 font-mono">{placedOrder.orderNumber}</strong>
            </p>
          </div>

          <div className="bg-emerald-50 rounded-2xl p-5 border border-emerald-200 text-left space-y-3">
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
              <Icons.WhatsApp />
              <span>Next Step: Confirm Your Order via WhatsApp</span>
            </div>
            <p className="text-xs text-emerald-800 leading-relaxed">
              For priority dispatch and courier booking, send your order summary to our WhatsApp helpline. Our team will verify and dispatch your parcel immediately.
            </p>
            <a
              href={createWhatsAppLink(whatsappOrderText)}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-sm flex items-center justify-center gap-2 shadow transition"
            >
              <Icons.WhatsApp />
              <span>Send Order on WhatsApp Now</span>
            </a>
          </div>

          <div className="bg-slate-50 rounded-2xl p-5 text-left border border-slate-200 text-xs space-y-3">
            <h3 className="font-bold text-slate-800 border-b border-slate-200 pb-2">Order Details Summary:</h3>
            <div className="space-y-1 text-slate-600">
              <p><strong>Order ID:</strong> {placedOrder.orderNumber}</p>
              <p><strong>Customer:</strong> {placedOrder.customerName} ({placedOrder.phone})</p>
              <p><strong>Shipping Address:</strong> {placedOrder.address}, {placedOrder.city}</p>
              <p><strong>Advance Delivery Charge:</strong> {formatPKR(placedOrder.deliveryCharge)}</p>
              <p><strong>Payment Method:</strong> {placedOrder.paymentMethod}</p>
              <p><strong>Total Amount:</strong> <span className="font-bold text-sky-700 text-sm">{formatPKR(placedOrder.total)}</span></p>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={() => navigate('#/shop')}
              className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Your cart is empty</h2>
        <p className="text-xs text-slate-500">Please add products to your cart before proceeding to checkout.</p>
        <button
          onClick={() => navigate('#/shop')}
          className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold"
        >
          Go to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1540px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Checkout & Shipping</h1>
        <p className="text-xs text-slate-500 mt-1">Enter your delivery address and choose your preferred payment option</p>
      </div>

      {formError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-medium">
          ⚠️ {formError}
        </div>
      )}

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
              1. Customer Information & Shipping
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ali Ahmed"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile / WhatsApp Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="03001234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  <span className="text-[10px] text-slate-500">11 digits starting with 03</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Karachi, Lahore, Islamabad"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  <span className="text-[10px] text-slate-500">
                    {city.toLowerCase().includes('karachi') ? 'Karachi rate applied: Rs 500' : 'Other city rate applied: Rs 1,000'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Complete Delivery Address <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="House/Office #, Street #, Sector/Area, Landmark..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Delivery Instructions / Notes (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Call before delivery, deliver after 2 PM"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
              2. Payment Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  id: 'Cash on Delivery',
                  label: 'Cash on Delivery (COD)',
                  desc: 'Standard Advance Delivery fee is required. Remaining product balance paid at doorstep.'
                },
                {
                  id: 'Easypaisa',
                  label: 'Easypaisa Mobile Account',
                  desc: 'Direct payment to Ali Akbar (03330322560).'
                }
              ].map(method => (
                <label
                  key={method.id}
                  className={`p-3.5 rounded-xl border cursor-pointer flex flex-col justify-between transition ${
                    paymentMethod === method.id
                      ? 'border-sky-500 bg-sky-50/50 ring-1 ring-sky-500'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      checked={paymentMethod === method.id}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="text-sky-600 focus:ring-sky-500"
                    />
                    <span className="font-bold text-xs text-slate-900">{method.label}</span>
                  </div>
                  <span className="text-[11px] text-slate-500 mt-2 pl-5">{method.desc}</span>
                </label>
              ))}
            </div>

            {paymentMethod === 'Easypaisa' && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-1.5">
                <div className="font-bold text-emerald-900 text-sm">Official Easypaisa Account Details:</div>
                <p>Account Title: <strong className="text-emerald-900">{settings.easypaisaTitle || CONFIG.payment.easypaisa.accountTitle}</strong></p>
                <p>Account Number: <strong className="font-mono text-emerald-900 text-sm">{settings.easypaisaNumber || CONFIG.payment.easypaisa.number}</strong></p>
                <p className="text-[11px] text-emerald-700 pt-1">
                  After transferring, please share a screenshot of the Easypaisa receipt on WhatsApp for instant payment confirmation.
                </p>
              </div>
            )}

            {paymentMethod === 'Cash on Delivery' && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
                <div className="font-bold text-slate-900">Standard Advance Delivery Notice:</div>
                <p>
                  Advance delivery fee is <strong>Rs 500</strong> for Karachi and <strong>Rs 1,000</strong> for other cities. 
                  The remaining laptop/product amount will be collected in cash by the courier rider upon delivery.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4 sticky top-24">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
              Order Items ({cart.length})
            </h2>

            <div className="max-h-60 overflow-y-auto space-y-3 pr-1 text-xs">
              {cart.map(item => {
                const itemPrice = calculateSellingPrice(item.wholesalePrice, settings.markup);
                return (
                  <div key={item.productId} className="flex justify-between items-center py-1 border-b border-slate-50">
                    <div>
                      <div className="font-semibold text-slate-800 line-clamp-1">{item.name}</div>
                      <div className="text-[11px] text-slate-400">Qty: {item.quantity} × {formatPKR(itemPrice)}</div>
                    </div>
                    <div className="font-bold text-slate-900">
                      {formatPKR(itemPrice * item.quantity)}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal:</span>
                <span className="font-bold text-slate-800">{formatPKR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Advance Delivery Fee ({city.trim().toLowerCase().includes('karachi') ? 'Karachi' : 'Other City'}):</span>
                <span className="font-bold text-slate-800">{formatPKR(deliveryCharge)}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                <span className="text-sm font-bold text-slate-900">Grand Total:</span>
                <span className="text-xl font-black text-sky-700">{formatPKR(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow-lg transition transform active:scale-95"
            >
              Confirm & Place Order
            </button>

            <div className="text-[10px] text-slate-400 text-center">
              You will be provided with a direct WhatsApp confirmation button immediately after placing your order.
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

/* ==========================================================================
   PAGE: ABOUT
   ========================================================================== */
function AboutPage({ settings }) {
  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-xs space-y-6">
        <div>
          <span className="text-xs uppercase font-extrabold text-[#F97316] tracking-wider">About Next Tech</span>
          <h1 className="text-3xl font-black text-[#032B5E] mt-1">
            Karachi&apos;s Trusted Wholesale &amp; Retail Tech Hardware Store
          </h1>
        </div>

        <p className="text-slate-700 text-sm leading-relaxed">
          <strong>Next Tech</strong> is based in Karachi, operating as a trusted <strong>Wholesale &amp; Retail</strong> store to provide premium laptops, Chromebooks, and original tech accessories directly to clients across Pakistan.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
            <h2 className="font-bold text-sm text-[#032B5E] mb-1">Certified Hardware Quality</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every unit is thoroughly evaluated with memory diagnostics, battery life cycle analysis, SSD health benchmarks, display testing, and thermal stress tests.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
            <h2 className="font-bold text-sm text-[#032B5E] mb-1">Standard Advance Delivery</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Transparent advance delivery fees: Rs {settings.deliveryKarachi || CONFIG.deliveryChargeKarachi} within Karachi and Rs {settings.deliveryOther || CONFIG.deliveryChargeOther} for other cities nationwide.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4 text-xs text-slate-600 space-y-1">
          <p><strong>Physical Address:</strong> {settings.storeAddress || CONFIG.storeInfo.address}</p>
          <p><strong>Official Email:</strong> {settings.storeEmail || CONFIG.storeInfo.email}</p>
          <p><strong>Working Hours:</strong> {settings.workingHours || CONFIG.storeInfo.workingHours}</p>
          <p><strong>Direct Helpline:</strong> +{settings.whatsappNumber || CONFIG.whatsappNumber}</p>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   PAGE: CONTACT
   ========================================================================== */
function ContactPage({ settings, createWhatsAppLink }) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  const inquiryHref = createWhatsAppLink(
    `Hello Next Tech!\nName: ${name || 'Customer'}\nInquiry: ${message || 'I want to inquire about available laptops.'}`
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-xs space-y-8">
        <div>
          <span className="text-xs uppercase font-extrabold text-[#F97316] tracking-wider">Contact &amp; Support</span>
          <h1 className="text-3xl font-black text-[#032B5E] mt-1">Get in Touch With Next Tech</h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-2">
            Visit our Karachi location or contact us on WhatsApp for fast inquiries.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div className="p-5 rounded-2xl bg-[#032B5E] text-white space-y-2 shadow-sm">
            <div className="font-bold text-sm text-orange-400">WhatsApp &amp; Mobile</div>
            <p className="text-slate-100 font-bold text-base">+{settings.whatsappNumber || CONFIG.whatsappNumber}</p>
            <a
              href={createWhatsAppLink("Hello Next Tech, I want to inquire about laptop availability.")}
              target="_blank"
              rel="noreferrer"
              className="inline-block text-emerald-400 font-bold hover:underline"
            >
              Open WhatsApp Chat &rarr;
            </a>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="font-bold text-sm text-[#032B5E]">Store Location</div>
            <p className="text-slate-600 leading-relaxed">{settings.storeAddress || CONFIG.storeInfo.address}</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="font-bold text-sm text-[#032B5E]">Official Email &amp; Hours</div>
            <p className="text-slate-600">{settings.storeEmail || CONFIG.storeInfo.email}</p>
            <p className="text-slate-500 text-[11px]">{settings.workingHours || CONFIG.storeInfo.workingHours}</p>
          </div>
        </div>

        {/* WhatsApp Inquiry Form */}
        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-4">
          <h2 className="font-bold text-sm text-[#032B5E]">Send Direct Inquiry via WhatsApp</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Your Name</label>
              <input
                type="text"
                placeholder="Enter your name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#032B5E]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Message / Requirements</label>
              <textarea
                rows={3}
                placeholder="Specify your desired laptop model or budget..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#032B5E]"
              />
            </div>
            <a
              href={inquiryHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex px-6 py-2.5 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs items-center gap-2 shadow"
            >
              <Icons.WhatsApp />
              <span>Send via WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   PAGE: WARRANTY POLICY
   ========================================================================== */
function WarrantyPage({ settings, createWhatsAppLink }) {
  return (
    <div className="max-w-[1540px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-white rounded-2xl p-8 sm:p-12 border border-slate-200 shadow-xs space-y-6">
        <div>
          <span className="text-xs uppercase font-extrabold text-sky-600 tracking-wider">Next Tech Policy</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">7 Days Check Warranty</h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-2">
            Buy with complete trust and confidence.
          </p>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <p>
            Every imported laptop and Chromebook from Next Tech includes a comprehensive <strong>7 Days Check Warranty</strong> starting from the day you receive your parcel.
          </p>

          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed font-medium">
            <strong>⚠️ Important Notice Regarding Tech Accessories:</strong> The 7 Days Check Warranty strictly applies to <strong>Laptops and Chromebooks</strong> only. <u>Tech Accessories</u> (chargers, mice, cables, etc.) do NOT carry a 7-day check warranty or 3-day replacement policy and are provided with checking and testing on delivery.
          </div>

          <h2 className="font-bold text-base text-slate-900 pt-2">What is covered under our Check Warranty:</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-xs">
            <li>Motherboard functionality and system stability.</li>
            <li>RAM, storage drive (SSD/eMMC) health, and zero bad sectors.</li>
            <li>Display panel, backlight, and touch screen functionality.</li>
            <li>Keyboard keys, backlighting, and precision trackpad.</li>
            <li>Wi-Fi, Bluetooth, audio speakers, and USB/Type-C ports.</li>
            <li>Original power adapter charging output.</li>
          </ul>

          <h2 className="font-bold text-base text-slate-900 pt-2">How to Claim Warranty:</h2>
          <p className="text-xs">
            If you experience any hardware defect during your 7-day inspection window on your laptop or Chromebook, simply reach out to our WhatsApp helpline at <strong>+{settings.whatsappNumber || CONFIG.whatsappNumber}</strong> with a brief description and photos/video. Our technical team will resolve the issue or arrange an immediate replacement unit.
          </p>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <a
            href={createWhatsAppLink("Hello Next Tech, I want to inquire about a warranty claim.")}
            target="_blank"
            rel="noreferrer"
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 transition"
          >
            <Icons.WhatsApp />
            <span>Warranty Support on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   PAGE: RETURNS POLICY
   ========================================================================== */
function ReturnsPage({ settings, createWhatsAppLink }) {
  return (
    <div className="max-w-[1540px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-white rounded-2xl p-8 sm:p-12 border border-slate-200 shadow-xs space-y-6">
        <div>
          <span className="text-xs uppercase font-extrabold text-sky-600 tracking-wider">Next Tech Policy</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Returns & Replacement Policy</h1>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <p>
            Customer satisfaction is our utmost priority. For laptops and Chromebooks, if the product received differs from the stated specifications or was damaged during transit, we offer a <strong>3-Day Replacement Guarantee</strong>.
          </p>

          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed font-medium">
            <strong>⚠️ Policy Notice:</strong> The 3-Day Replacement Guarantee applies strictly to <strong>Laptops and Chromebooks</strong>. <u>Tech Accessories</u> do NOT carry a 7-day warranty or 3-day replacement policy and are sold with on-delivery check and testing.
          </div>

          <h2 className="font-bold text-base text-slate-900 pt-2">Terms for Replacement:</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-xs">
            <li>The product must be free from physical accidental damage, liquid spills, or unauthorized repair attempts.</li>
            <li>Original packaging, power adapter, and included accessories must be returned.</li>
            <li>Courier receipt and order confirmation number are required.</li>
          </ul>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <a
            href={createWhatsAppLink("Hello Next Tech, I would like to request a product replacement.")}
            target="_blank"
            rel="noreferrer"
            className="inline-flex px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow transition"
          >
            Contact Support for Returns
          </a>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   PAGE: ADMIN PANEL (With Local File Upload for up to 5 images)
   ========================================================================== */
function AdminPanel({
  settings,
  setSettingsState,
  products,
  setProductsState,
  orders,
  setOrdersState,
  reviews = [],
  setReviewsState,
  setModalConfig,
  triggerToast
}) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('nexttech_admin_auth') === 'true';
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('products');
  const [reviewSearch, setReviewSearch] = useState('');

  // Edit / Add Product Form state (Images array up to 5)
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '',
    brand: 'Dell',
    model: '',
    category: 'Laptops',
    specs: '',
    wholesalePrice: 50000,
    stock: 5,
    onSale: false,
    images: [], // Up to 5 image strings (Base64 / URL)
    status: 'active'
  });

  // CSV Import State
  const [csvPreview, setCsvPreview] = useState(null);
  const [csvError, setCsvError] = useState('');

  // Settings Form State (Sync cleanly whenever live Firestore settings update)
  const [settingsForm, setSettingsForm] = useState({ ...settings });
  useEffect(() => {
    setSettingsForm({ ...settings });
  }, [settings]);

  // Order Details Modal
  const [viewingOrder, setViewingOrder] = useState(null);
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');

  // Digital Invoice & Auto Warranty Card PDF State
  const todayISO = new Date().toISOString().split('T')[0];
  const generateAutoInvoiceNo = () => {
    const now = new Date();
    const y = String(now.getFullYear()).slice(-2);
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `NT-${y}${m}${d}-${rand}`;
  };

  const defaultFirstProd = products[0] || null;
  const [invoiceForm, setInvoiceForm] = useState({
    invoiceNo: generateAutoInvoiceNo(),
    customerName: '',
    customerPhone: '',
    customerCity: 'Karachi',
    issueDate: todayISO,
    paymentMethod: 'Cash on Delivery',
    deliveryFee: 0,
    discount: 0,
    warrantyType: defaultFirstProd?.category === 'Tech Accessories' ? 'accessory' : '7days',
    notes: '',
    items: defaultFirstProd
      ? [
          {
            productId: defaultFirstProd.id,
            name: defaultFirstProd.name,
            category: defaultFirstProd.category,
            quantity: 1,
            unitPrice: calculateSellingPrice(defaultFirstProd.wholesalePrice, settings.markup),
            serialNumber: ''
          }
        ]
      : [
          {
            productId: '',
            name: '',
            category: 'Laptops',
            quantity: 1,
            unitPrice: 0,
            serialNumber: ''
          }
        ]
  });
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const handleOpenInvoiceFromOrder = (order) => {
    const orderDate = order.createdAt ? new Date(order.createdAt).toISOString().split('T')[0] : todayISO;
    const mappedItems = (order.items || []).map(item => {
      const matchedProd = products.find(p => String(p.id) === String(item.productId));
      const cat = matchedProd?.category || 'Laptops';
      const unitP = item.unitPrice || (item.totalPrice && item.quantity ? Math.round(item.totalPrice / item.quantity) : 0);
      return {
        productId: item.productId || '',
        name: item.name || '',
        category: cat,
        quantity: item.quantity || 1,
        unitPrice: unitP,
        serialNumber: ''
      };
    });
    const allAccessories = mappedItems.length > 0 && mappedItems.every(i => i.category === 'Tech Accessories');
    setInvoiceForm({
      invoiceNo: order.orderNumber || generateAutoInvoiceNo(),
      customerName: order.customerName || '',
      customerPhone: order.phone || order.customerPhone || '',
      customerCity: order.city || order.customerCity || 'Karachi',
      issueDate: orderDate,
      paymentMethod: order.paymentMethod || 'Cash on Delivery',
      deliveryFee: Number(order.deliveryCharge ?? order.deliveryFee ?? 0),
      discount: 0,
      warrantyType: allAccessories ? 'accessory' : '7days',
      notes: order.notes || '',
      items: mappedItems.length > 0 ? mappedItems : invoiceForm.items
    });
    setViewingOrder(null);
    setActiveTab('warranty');
    triggerToast(`Digital Invoice & Warranty Card loaded for ${order.customerName}`);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (passwordInput === CONFIG.adminPassword) {
      sessionStorage.setItem('nexttech_admin_auth', 'true');
      setIsAuthenticated(true);
      setLoginError('');
      triggerToast('Admin signed in successfully!');
    } else {
      setLoginError('Incorrect password. Please try again.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('nexttech_admin_auth');
    setIsAuthenticated(false);
    triggerToast('Logged out of admin.');
  };

  const openAddProduct = () => {
    setEditingProductId(null);
    setProductForm({
      name: '',
      brand: 'Dell',
      model: '',
      category: 'Laptops',
      specs: '',
      wholesalePrice: 50000,
      stock: 5,
      onSale: false,
      images: [],
      status: 'active'
    });
    setShowProductModal(true);
  };

  const openEditProduct = (prod) => {
    setEditingProductId(prod.id);
    const existingImages = Array.isArray(prod.images) && prod.images.length > 0
      ? prod.images.slice(0, 5)
      : (prod.imageUrl ? [prod.imageUrl] : []);

    setProductForm({
      name: prod.name,
      brand: prod.brand,
      model: prod.model,
      category: prod.category,
      specs: prod.specs,
      wholesalePrice: prod.wholesalePrice,
      stock: prod.stock,
      onSale: Boolean(prod.onSale),
      images: existingImages,
      status: prod.status || 'active'
    });
    setShowProductModal(true);
  };

  // LOCAL IMAGE UPLOAD HANDLER: Compress and store up to 5 images
  const handleLocalImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files || files.length === 0) return;

    const currentImages = productForm.images || [];
    const availableSlots = 5 - currentImages.length;

    if (availableSlots <= 0) {
      triggerToast('Maximum 5 images allowed per product. Remove an image to add more.');
      return;
    }

    const filesToProcess = files.slice(0, availableSlots);
    setIsProcessingImages(true);

    try {
      const compressedList = await Promise.all(
        filesToProcess.map(file => compressImageFile(file, 800, 800, 0.75))
      );

      const updatedImages = [...currentImages, ...compressedList].slice(0, 5);
      setProductForm(prev => ({
        ...prev,
        images: updatedImages
      }));

      triggerToast(`${filesToProcess.length} image(s) uploaded successfully! (1st image is Main)`);
    } catch (err) {
      console.error('Image compression error:', err);
      triggerToast('Error processing image. Please try another image file.');
    } finally {
      setIsProcessingImages(false);
      // Reset input value so same files can be re-selected if needed
      e.target.value = '';
    }
  };

  // Set an image as the Main Image (moves it to index 0)
  const handleMakeMainImage = (index) => {
    if (index === 0) return;
    const current = [...(productForm.images || [])];
    const [selected] = current.splice(index, 1);
    current.unshift(selected);
    setProductForm(prev => ({ ...prev, images: current }));
    triggerToast('Selected photo is now the Main Image!');
  };

  // Delete an uploaded image
  const handleRemoveImage = (index) => {
    const current = [...(productForm.images || [])];
    current.splice(index, 1);
    setProductForm(prev => ({ ...prev, images: current }));
  };

  // Move image left or right
  const handleMoveImage = (fromIndex, toIndex) => {
    const current = [...(productForm.images || [])];
    if (toIndex < 0 || toIndex >= current.length) return;
    const [moved] = current.splice(fromIndex, 1);
    current.splice(toIndex, 0, moved);
    setProductForm(prev => ({ ...prev, images: current }));
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productForm.name.trim() || !productForm.model.trim()) {
      triggerToast('Name and Model are required.');
      return;
    }

    const imagesToSave = (productForm.images && productForm.images.length > 0)
      ? productForm.images.slice(0, 5)
      : ['https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80'];

    const payload = {
      ...productForm,
      onSale: Boolean(productForm.onSale),
      images: imagesToSave,
      imageUrl: imagesToSave[0] // Backwards compatibility
    };

    if (editingProductId) {
      updateProduct(editingProductId, payload);
      await updateProductInFirestore(editingProductId, payload);
      triggerToast('Product updated and synced live to Firestore!');
    } else {
      const created = addProduct(payload);
      await addProductToFirestore(created);
      triggerToast('New product added and synced live to Firestore!');
    }

    setProductsState(getProducts());
    setShowProductModal(false);
  };

  const handleDeleteProduct = (prod) => {
    setModalConfig({
      title: 'Delete Product',
      message: `Are you sure you want to delete "${prod.name}" from inventory?`,
      confirmText: 'Delete',
      onConfirm: async () => {
        deleteProduct(prod.id);
        await deleteProductFromFirestore(prod.id);
        setProductsState(getProducts());
        triggerToast('Product deleted from store and Firestore.');
      }
    });
  };

  const handleDeleteReview = (rev) => {
    setModalConfig({
      title: 'Delete Customer Review',
      message: `Are you sure you want to delete the ${rev.rating}-star review by "${rev.customerName}"?`,
      confirmText: 'Delete Review',
      onConfirm: async () => {
        const updated = deleteReview(rev.id);
        if (setReviewsState) {
          setReviewsState(updated);
        }
        try {
          await deleteReviewFromFirestore(rev.id);
          triggerToast('Customer review deleted from store and Firestore.');
        } catch (err) {
          console.warn('Firestore review delete warning:', err);
          triggerToast('Customer review deleted.');
        }
      }
    });
  };

  const handleToggleStatus = async (id) => {
    toggleProductStatus(id);
    const updated = getProductById(id);
    if (updated) {
      await updateProductInFirestore(id, { status: updated.status });
    }
    setProductsState(getProducts());
    triggerToast('Product visibility toggled and synced.');
  };

  const handleFileUpload = (e) => {
    setCsvError('');
    setCsvPreview(null);
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target.result;
        const rows = parseCSV(content);
        if (rows.length < 2) {
          setCsvError('CSV file must have headers and at least one product row.');
          return;
        }

        const headers = rows[0].map(h => h.trim().toLowerCase());
        const expected = ['name', 'brand', 'model', 'category', 'specs', 'wholesale_price', 'stock', 'image_url'];

        const indices = {};
        expected.forEach(key => {
          indices[key] = headers.indexOf(key);
        });

        if (indices['name'] === -1 || indices['wholesale_price'] === -1) {
          setCsvError(`Invalid CSV headers. Required columns: ${expected.join(', ')}`);
          return;
        }

        const parsedItems = [];
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (!row || row.length === 0 || !row[indices['name']]) continue;

          const name = row[indices['name']] || 'Unnamed Product';
          const brand = indices['brand'] > -1 && row[indices['brand']] ? row[indices['brand']] : 'Other';
          const model = indices['model'] > -1 && row[indices['model']] ? row[indices['model']] : name;
          const category = indices['category'] > -1 && row[indices['category']] ? row[indices['category']] : 'Laptops';
          const specs = indices['specs'] > -1 && row[indices['specs']] ? row[indices['specs']] : '';
          const wholesalePrice = indices['wholesale_price'] > -1 ? Number(row[indices['wholesale_price']]) || 0 : 0;
          const stock = indices['stock'] > -1 ? Number(row[indices['stock']]) || 0 : 1;
          const imageUrl = indices['image_url'] > -1 && row[indices['image_url']] ? row[indices['image_url']] : `https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80`;

          parsedItems.push({
            name,
            brand,
            model,
            category,
            specs,
            wholesalePrice,
            stock,
            images: [imageUrl],
            imageUrl,
            status: 'active'
          });
        }

        if (parsedItems.length === 0) {
          setCsvError('No valid product rows found in CSV file.');
          return;
        }

        setCsvPreview(parsedItems);
      } catch (err) {
        setCsvError(`Error parsing CSV file: ${err.message}`);
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = async () => {
    if (!csvPreview || csvPreview.length === 0) return;
    const createdItems = csvPreview.map(item => addProduct(item));
    setProductsState(getProducts());
    await Promise.all(createdItems.map(prod => addProductToFirestore(prod)));
    triggerToast(`${csvPreview.length} products imported & synced to Firestore!`);
    setCsvPreview(null);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      triggerToast('Please select a valid image file (PNG recommended).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const dataUrl = readerEvent.target.result;
      const img = new Image();
      img.onload = () => {
        const maxDimension = 360;
        let width = img.width;
        let height = img.height;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const pngDataUrl = canvas.toDataURL('image/png');
        setSettingsForm(prev => ({ ...prev, customLogo: pngDataUrl }));
        triggerToast('PNG Logo loaded! Click "Save Settings" to apply.');
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const updated = saveSettings(settingsForm);
    setSettingsState(updated);
    try {
      await saveSettingsToFirestore(updated);
      triggerToast('Settings saved and synced to Firestore live!');
    } catch (err) {
      console.warn('Settings saved locally; Firestore sync retry needed:', err);
      triggerToast('Settings saved successfully!');
    }
  };

  const handleResetData = () => {
    setModalConfig({
      title: 'Reset Store Sample Data',
      message: 'Are you sure you want to restore default sample inventory and settings? All custom additions will be reset.',
      confirmText: 'Reset Data',
      onConfirm: async () => {
        const fresh = resetToDefaults();
        setProductsState(fresh.products);
        setSettingsState(fresh.settings);
        setOrdersState(fresh.orders);
        setSettingsForm({ ...fresh.settings });
        await saveSettingsToFirestore(fresh.settings).catch(() => {});
        triggerToast('Sample data reset successfully.');
      }
    });
  };

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'All') return orders;
    return orders.filter(o => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  // LOGIN SCREEN
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl space-y-6">
          <div className="text-center">
            <div className="inline-flex p-3 rounded-2xl bg-sky-600 text-white mb-3 shadow">
              <Icons.Shield />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Next Tech Admin Portal</h1>
            <p className="text-xs text-slate-500 mt-1">Management control for products, inventory, and orders</p>
          </div>

          {loginError && (
            <div className="bg-red-50 text-red-700 p-3 rounded-xl text-xs font-semibold">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Admin Password</label>
              <input
                type="password"
                required
                placeholder="Enter password..."
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow transition"
            >
              Sign In to Admin
            </button>
          </form>
        </div>
      </div>
    );
  }

  // LOGGED IN DASHBOARD
  return (
    <div className="max-w-[1540px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Admin Header (WordPress / WooCommerce Sky Blue Style) */}
      <div className="bg-[#0284C7] text-white rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-l-4 border-sky-300 shadow-md">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-[11px] uppercase tracking-wider font-extrabold text-white bg-sky-700/80 border border-sky-400/40 px-2.5 py-0.5 rounded-full">
              Admin Mode
            </span>
          </div>
          <h1 className="text-2xl font-extrabold">Next Tech Management Control</h1>
          <div className="text-xs text-sky-100 mt-0.5">
            Markup: Rs {settings.markup} &bull; Karachi Delivery: Rs {settings.deliveryChargeKarachi || 500} &bull; Other Cities: Rs {settings.deliveryChargeOther || 1000}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="#/"
            className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-xs font-semibold text-white border border-sky-400/40 transition"
          >
            View Live Store
          </a>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl bg-red-600/80 hover:bg-red-600 text-xs font-semibold text-white transition"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex flex-wrap border-b border-slate-200 text-sm font-bold gap-2">
        <button
          onClick={() => setActiveTab('products')}
          className={`py-3 px-5 border-b-2 transition flex items-center gap-2 ${
            activeTab === 'products'
              ? 'border-sky-600 text-sky-600'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Icons.Package />
          <span>Products Inventory ({products.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`py-3 px-5 border-b-2 transition flex items-center gap-2 ${
            activeTab === 'orders'
              ? 'border-sky-600 text-sky-600'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Icons.FileText />
          <span>Customer Orders ({orders.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          className={`py-3 px-5 border-b-2 transition flex items-center gap-2 ${
            activeTab === 'reviews'
              ? 'border-sky-600 text-sky-600'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Icons.Star />
          <span>Customer Reviews ({reviews.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('warranty')}
          className={`py-3 px-5 border-b-2 transition flex items-center gap-2 ${
            activeTab === 'warranty'
              ? 'border-sky-600 text-sky-600'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Icons.Shield />
          <span>Digital Invoice &amp; Warranty PDF</span>
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`py-3 px-5 border-b-2 transition flex items-center gap-2 ${
            activeTab === 'settings'
              ? 'border-sky-600 text-sky-600'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Icons.Settings />
          <span>Store Settings & Delivery</span>
        </button>
      </div>

      {/* TAB 1: PRODUCTS INVENTORY */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Catalog & Pricing</h2>
              <p className="text-xs text-slate-500">
                Selling price formula: <strong>Wholesale Price + Rs {settings.markup} Markup</strong>
              </p>
            </div>
            <button
              onClick={openAddProduct}
              className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow flex items-center gap-2"
            >
              <span>+ Add New Product</span>
            </button>
          </div>


          {/* Products Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold">
                  <tr>
                    <th className="py-3 px-4">Item & Photos</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Wholesale Price</th>
                    <th className="py-3 px-3">Calculated Selling</th>
                    <th className="py-3 px-3">Stock</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p) => {
                    const selling = calculateSellingPrice(p.wholesalePrice, settings.markup);
                    const prodImages = Array.isArray(p.images) && p.images.length > 0 ? p.images : (p.imageUrl ? [p.imageUrl] : []);
                    const primaryImg = prodImages[0] || 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80';

                    return (
                      <tr key={p.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <img
                                src={primaryImg}
                                alt={p.name}
                                className="w-11 h-11 rounded-lg object-cover bg-slate-100 border border-slate-200 shrink-0"
                                onError={(e) => {
                                  e.currentTarget.onerror = null;
                                  e.currentTarget.src = `https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80`;
                                }}
                              />
                              <span className="absolute -bottom-1 -right-1 bg-sky-600 text-white font-bold text-[9px] px-1 rounded">
                                {prodImages.length}
                              </span>
                            </div>
                            <div>
                              <div className="font-bold text-slate-800 line-clamp-1 flex items-center gap-1.5">
                                {Boolean(p.onSale) && (
                                  <span className="bg-red-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase shrink-0">
                                    🔥 SALE
                                  </span>
                                )}
                                <span>{p.name}</span>
                              </div>
                              <div className="text-[11px] text-slate-400">{p.brand} &bull; {p.model}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-slate-600">{p.category}</td>
                        <td className="py-3 px-3 font-semibold text-slate-700">{formatPKR(p.wholesalePrice)}</td>
                        <td className="py-3 px-3 font-bold text-emerald-700">
                          {formatPKR(selling)}
                          <span className="text-[10px] text-slate-400 block font-normal">(+{formatPKR(settings.markup)})</span>
                        </td>
                        <td className="py-3 px-3">
                          {p.stock <= 0 ? (
                            <span className="text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded">0 (Out of Stock)</span>
                          ) : (
                            <span className="font-semibold text-slate-800">{p.stock} units</span>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <button
                            onClick={() => handleToggleStatus(p.id)}
                            className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                              p.status === 'active'
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                            }`}
                          >
                            {p.status === 'active' ? 'Active (Live)' : 'Hidden (Draft)'}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          <button
                            onClick={() => openEditProduct(p)}
                            className="text-sky-600 hover:text-sky-800 hover:underline font-bold"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p)}
                            className="text-red-600 hover:underline font-semibold"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* CSV Bulk Import Section */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Bulk CSV Products Import</h3>
              <p className="text-xs text-slate-500 mt-1">
                Upload a CSV spreadsheet with headers: <code>name,brand,model,category,specs,wholesale_price,stock,image_url</code>.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-sky-600 file:text-white hover:file:bg-sky-700"
              />

              <button
                type="button"
                onClick={() => {
                  const sampleCSV = `name,brand,model,category,specs,wholesale_price,stock,image_url\n"Dell Latitude 7490",Dell,"Latitude 7490",Laptops,"Core i7 8th Gen\\n16GB RAM\\n512GB SSD",55000,4,"https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80"\n"HP EliteBook 840 G6",HP,"840 G6",Laptops,"Core i5 8th Gen\\n8GB RAM\\n256GB SSD",48000,3,"https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80"`;
                  const blob = new Blob([sampleCSV], { type: 'text/csv' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'nexttech_sample_import.csv';
                  a.click();
                }}
                className="text-xs font-semibold text-sky-600 hover:underline"
              >
                📥 Download Sample CSV Template
              </button>
            </div>

            {csvError && (
              <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs font-semibold">
                {csvError}
              </div>
            )}

            {csvPreview && (
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Preview: {csvPreview.length} products ready to import
                  </span>
                  <button
                    onClick={handleConfirmImport}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow"
                  >
                    Confirm & Import All Products &rarr;
                  </button>
                </div>
                <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-xl text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="p-2">Name</th>
                        <th className="p-2">Brand</th>
                        <th className="p-2">Category</th>
                        <th className="p-2">Wholesale</th>
                        <th className="p-2">Stock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {csvPreview.slice(0, 5).map((row, idx) => (
                        <tr key={idx}>
                          <td className="p-2 font-semibold text-slate-800">{row.name}</td>
                          <td className="p-2 text-slate-600">{row.brand}</td>
                          <td className="p-2 text-slate-600">{row.category}</td>
                          <td className="p-2 text-slate-600">{formatPKR(row.wholesalePrice)}</td>
                          <td className="p-2 text-slate-600">{row.stock}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CUSTOMER ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Orders List</h2>
              <p className="text-xs text-slate-500">Track pending, confirmed, and dispatched shipments</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-600 font-semibold">Status Filter:</span>
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="py-1.5 px-3 rounded-lg border border-slate-300 bg-white"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
              <p className="text-slate-500 text-sm">No orders recorded yet.</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold">
                    <tr>
                      <th className="py-3 px-4">Order ID & Date</th>
                      <th className="py-3 px-3">Customer</th>
                      <th className="py-3 px-3">City</th>
                      <th className="py-3 px-3">Payment</th>
                      <th className="py-3 px-3">Total Amount</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-4 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredOrders.map(order => (
                      <tr key={order.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-800">{order.orderNumber}</div>
                          <div className="text-[11px] text-slate-400">
                            {new Date(order.createdAt).toLocaleDateString('en-PK')}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-semibold text-slate-800">{order.customerName}</div>
                          <div className="text-[11px] text-slate-500">{order.phone}</div>
                        </td>
                        <td className="py-3 px-3 text-slate-600">{order.city}</td>
                        <td className="py-3 px-3 text-slate-700 font-medium">{order.paymentMethod}</td>
                        <td className="py-3 px-3 font-bold text-sky-700">{formatPKR(order.total)}</td>
                        <td className="py-3 px-3">
                          <select
                            value={order.status}
                            onChange={async (e) => {
                              const newSt = e.target.value;
                              updateOrderStatus(order.id, newSt);
                              await updateOrderStatusInFirestore(order.id, newSt);
                              setOrdersState(getOrders());
                              triggerToast(`Order status updated to ${newSt} & synced`);
                            }}
                            className={`px-2 py-1 rounded-md text-xs font-bold border ${
                              order.status === 'Pending' ? 'bg-amber-50 text-amber-800 border-amber-300' :
                              order.status === 'Confirmed' ? 'bg-blue-50 text-blue-800 border-blue-300' :
                              order.status === 'Shipped' ? 'bg-purple-50 text-purple-800 border-purple-300' :
                              order.status === 'Delivered' ? 'bg-emerald-50 text-emerald-800 border-emerald-300' :
                              'bg-red-50 text-red-800 border-red-300'
                            }`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right space-x-3">
                          <button
                            onClick={() => handleOpenInvoiceFromOrder(order)}
                            className="text-emerald-600 hover:underline font-bold"
                          >
                            Invoice &amp; Warranty PDF
                          </button>
                          <button
                            onClick={() => setViewingOrder(order)}
                            className="text-sky-600 hover:underline font-bold"
                          >
                            View &bull; WhatsApp
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: DIGITAL INVOICE & AUTO WARRANTY CARD (SAVE PDF) */}
      {activeTab === 'warranty' && (() => {
        const formatReadableDate = (dateStr) => {
          if (!dateStr) return '—';
          const dt = new Date(`${dateStr}T00:00:00`);
          if (isNaN(dt.getTime())) return dateStr;
          return dt.toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' });
        };

        const calculateExpiryDate = (dateStr) => {
          if (!dateStr) return '—';
          const dt = new Date(`${dateStr}T00:00:00`);
          if (isNaN(dt.getTime())) return '—';
          dt.setDate(dt.getDate() + 7);
          return dt.toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' });
        };

        const invoiceSubtotal = (invoiceForm.items || []).reduce(
          (sum, item) => sum + (Number(item.unitPrice) || 0) * (Number(item.quantity) || 1),
          0
        );
        const invoiceGrandTotal = Math.max(
          0,
          invoiceSubtotal + (Number(invoiceForm.deliveryFee) || 0) - (Number(invoiceForm.discount) || 0)
        );

        const updateItemAt = (index, updates) => {
          setInvoiceForm(prev => {
            const nextItems = prev.items.map((it, i) => (i === index ? { ...it, ...updates } : it));
            const allAccessories = nextItems.length > 0 && nextItems.every(i => i.category === 'Tech Accessories');
            return {
              ...prev,
              items: nextItems,
              warrantyType: allAccessories ? 'accessory' : '7days'
            };
          });
        };

        const addInvoiceItemRow = () => {
          const p = products[0];
          setInvoiceForm(prev => ({
            ...prev,
            items: [
              ...prev.items,
              p
                ? {
                    productId: p.id,
                    name: p.name,
                    category: p.category,
                    quantity: 1,
                    unitPrice: calculateSellingPrice(p.wholesalePrice, settings.markup),
                    serialNumber: ''
                  }
                : { productId: '', name: '', category: 'Laptops', quantity: 1, unitPrice: 0, serialNumber: '' }
            ]
          }));
        };

        const removeInvoiceItemRow = (index) => {
          setInvoiceForm(prev => {
            if (prev.items.length <= 1) return prev;
            const nextItems = prev.items.filter((_, i) => i !== index);
            const allAccessories = nextItems.length > 0 && nextItems.every(i => i.category === 'Tech Accessories');
            return {
              ...prev,
              items: nextItems,
              warrantyType: allAccessories ? 'accessory' : '7days'
            };
          });
        };

        const handleSavePdf = async (mode) => {
          setIsGeneratingPdf(true);
          try {
            if (mode === 'invoice') {
              await downloadInvoicePdf(invoiceForm, settings);
              triggerToast(`Saved Invoice PDF (${invoiceForm.invoiceNo})`);
            } else if (mode === 'warranty') {
              await downloadWarrantyCardPdf(invoiceForm, settings);
              triggerToast(`Saved Warranty Card PDF (${invoiceForm.invoiceNo})`);
            } else {
              await downloadCombinedInvoiceAndWarrantyPdf(invoiceForm, settings);
              triggerToast(`Saved Invoice & Warranty Card PDF (${invoiceForm.invoiceNo})`);
            }
          } catch (err) {
            console.error('PDF export error:', err);
            triggerToast('Could not generate PDF. Please try again.');
          } finally {
            setIsGeneratingPdf(false);
          }
        };

        return (
          <div className="space-y-6">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Digital Invoice &amp; Auto Warranty Card (Save PDF)</h2>
                <p className="text-xs text-slate-500">
                  Invoice / Order # auto-generates and automatically creates its matching Warranty Card. Download either or both as PDF.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={isGeneratingPdf}
                  onClick={() => handleSavePdf('invoice')}
                  className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-bold shadow flex items-center gap-1.5 transition"
                >
                  <span>📄</span>
                  <span>{isGeneratingPdf ? 'Saving...' : 'Save Invoice PDF'}</span>
                </button>
                <button
                  type="button"
                  disabled={isGeneratingPdf}
                  onClick={() => handleSavePdf('warranty')}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow flex items-center gap-1.5 transition"
                >
                  <span>🛡️</span>
                  <span>{isGeneratingPdf ? 'Saving...' : 'Save Warranty PDF'}</span>
                </button>
                <button
                  type="button"
                  disabled={isGeneratingPdf}
                  onClick={() => handleSavePdf('both')}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold shadow flex items-center gap-1.5 transition"
                >
                  <span>📥</span>
                  <span>{isGeneratingPdf ? 'Saving...' : 'Save Both PDF'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Left: Digital Invoice Builder (Auto-generates Warranty Card) */}
              <div className="xl:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="font-bold text-sm text-slate-900">Digital Invoice Details</h3>
                  <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                    Auto-Linked Warranty Card
                  </span>
                </div>

                {orders.length > 0 && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Quick Fill from Customer Order (Optional)
                    </label>
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        const ord = orders.find(o => o.id === e.target.value);
                        if (ord) handleOpenInvoiceFromOrder(ord);
                      }}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-sky-50/40"
                    >
                      <option value="">-- Select an existing order --</option>
                      {orders.map(o => (
                        <option key={o.id} value={o.id}>
                          {o.orderNumber} — {o.customerName} ({o.city})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Auto-Generated Invoice / Order # and Date */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Invoice / Order # (Auto)</label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={invoiceForm.invoiceNo}
                        onChange={(e) => setInvoiceForm({ ...invoiceForm, invoiceNo: e.target.value })}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono font-bold text-sky-700 bg-sky-50/40"
                      />
                      <button
                        type="button"
                        onClick={() => setInvoiceForm({ ...invoiceForm, invoiceNo: generateAutoInvoiceNo() })}
                        className="px-2.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] shrink-0 border border-slate-300"
                        title="Generate New Invoice / Order #"
                      >
                        🔄 New
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Issue / Purchase Date *</label>
                    <input
                      type="date"
                      value={invoiceForm.issueDate}
                      onChange={(e) => setInvoiceForm({ ...invoiceForm, issueDate: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                </div>

                {/* Customer Details */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Customer Name *</label>
                    <input
                      type="text"
                      placeholder="e.g. Muhammad Bilal"
                      value={invoiceForm.customerName}
                      onChange={(e) => setInvoiceForm({ ...invoiceForm, customerName: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Phone</label>
                    <input
                      type="text"
                      placeholder="0300-1234567"
                      value={invoiceForm.customerPhone}
                      onChange={(e) => setInvoiceForm({ ...invoiceForm, customerPhone: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">City</label>
                    <input
                      type="text"
                      placeholder="Karachi"
                      value={invoiceForm.customerCity}
                      onChange={(e) => setInvoiceForm({ ...invoiceForm, customerCity: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                </div>

                {/* Invoice Items Builder */}
                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-800 text-xs">Invoice Products *</label>
                    <button
                      type="button"
                      onClick={addInvoiceItemRow}
                      className="text-sky-600 hover:text-sky-800 font-bold text-xs"
                    >
                      + Add Another Product
                    </button>
                  </div>

                  {invoiceForm.items.map((item, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <select
                          value={item.productId}
                          onChange={(e) => {
                            const prod = products.find(p => p.id === e.target.value);
                            if (prod) {
                              updateItemAt(idx, {
                                productId: prod.id,
                                name: prod.name,
                                category: prod.category,
                                unitPrice: calculateSellingPrice(prod.wholesalePrice, settings.markup)
                              });
                            } else {
                              updateItemAt(idx, { productId: '' });
                            }
                          }}
                          className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                        >
                          <option value="">-- Custom Product Entry --</option>
                          {products.map(p => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({formatPKR(calculateSellingPrice(p.wholesalePrice, settings.markup))})
                            </option>
                          ))}
                        </select>
                        {invoiceForm.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeInvoiceItemRow(idx)}
                            className="text-red-600 hover:text-red-800 font-bold px-1.5"
                            title="Remove item"
                          >
                            ✕
                          </button>
                        )}
                      </div>

                      <input
                        type="text"
                        placeholder="Product Name / Model *"
                        value={item.name}
                        onChange={(e) => updateItemAt(idx, { name: e.target.value })}
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white font-semibold"
                      />

                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-[10px] text-slate-500 font-semibold">Qty</label>
                          <input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={(e) => updateItemAt(idx, { quantity: Math.max(1, Number(e.target.value) || 1) })}
                            className="w-full px-2 py-1 text-xs rounded border border-slate-300 bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 font-semibold">Unit Price (Rs)</label>
                          <input
                            type="number"
                            min={0}
                            value={item.unitPrice}
                            onChange={(e) => updateItemAt(idx, { unitPrice: Math.max(0, Number(e.target.value) || 0) })}
                            className="w-full px-2 py-1 text-xs rounded border border-slate-300 bg-white font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 font-semibold">Serial / Tag</label>
                          <input
                            type="text"
                            placeholder="SN-..."
                            value={item.serialNumber}
                            onChange={(e) => updateItemAt(idx, { serialNumber: e.target.value })}
                            className="w-full px-2 py-1 text-xs rounded border border-slate-300 bg-white font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Delivery, Discount, Payment, Warranty Type */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Delivery Fee (Rs)</label>
                    <input
                      type="number"
                      min={0}
                      value={invoiceForm.deliveryFee}
                      onChange={(e) => setInvoiceForm({ ...invoiceForm, deliveryFee: Math.max(0, Number(e.target.value) || 0) })}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Discount (Rs)</label>
                    <input
                      type="number"
                      min={0}
                      value={invoiceForm.discount}
                      onChange={(e) => setInvoiceForm({ ...invoiceForm, discount: Math.max(0, Number(e.target.value) || 0) })}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block font-semibold text-slate-700 mb-1">Payment Method</label>
                    <select
                      value={invoiceForm.paymentMethod}
                      onChange={(e) => setInvoiceForm({ ...invoiceForm, paymentMethod: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="Cash on Delivery">Cash on Delivery</option>
                      <option value="Easypaisa">Easypaisa</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Cash at Shop">Cash at Shop</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Auto Warranty Card Policy</label>
                  <select
                    value={invoiceForm.warrantyType}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, warrantyType: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="7days">7 Days Check Warranty (Laptops / Chromebooks)</option>
                    <option value="accessory">Accessories (Checked on Delivery — No 7-Day Warranty)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Remarks / Notes (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Original 65W Type-C charger included, Grade A+ unit"
                    value={invoiceForm.notes}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, notes: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                </div>

                {/* Action PDF Buttons */}
                <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={isGeneratingPdf}
                    onClick={() => handleSavePdf('invoice')}
                    className="py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow transition flex items-center justify-center gap-1.5"
                  >
                    <span>📄</span>
                    <span>Save Invoice PDF</span>
                  </button>
                  <button
                    type="button"
                    disabled={isGeneratingPdf}
                    onClick={() => handleSavePdf('warranty')}
                    className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow transition flex items-center justify-center gap-1.5"
                  >
                    <span>🛡️</span>
                    <span>Save Warranty PDF</span>
                  </button>
                  <button
                    type="button"
                    disabled={isGeneratingPdf}
                    onClick={() => handleSavePdf('both')}
                    className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow transition flex items-center justify-center gap-1.5"
                  >
                    <span>📥</span>
                    <span>Save Both PDF</span>
                  </button>
                </div>
              </div>

              {/* Right: Live Digital Invoice + Auto-Generated Warranty Card Previews */}
              <div className="xl:col-span-7 space-y-6">
                {/* PREVIEW 1: DIGITAL INVOICE */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      1. Digital Invoice Preview
                    </span>
                    <button
                      type="button"
                      disabled={isGeneratingPdf}
                      onClick={() => handleSavePdf('invoice')}
                      className="text-xs font-bold text-sky-600 hover:underline"
                    >
                      📄 Save Invoice PDF &darr;
                    </button>
                  </div>

                  <div className="bg-white rounded-2xl border-2 border-[#0284C7] shadow-md overflow-hidden text-slate-900">
                    <div className="bg-[#0284C7] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b-4 border-sky-300">
                      <div className="bg-white px-3 py-1.5 rounded-lg shadow-xs">
                        <img
                          src={settings.customLogo || CONFIG.logoUrl || '/assets/nexttech_brand_logo.svg'}
                          alt={CONFIG.storeName}
                          className="h-11 sm:h-12 w-auto max-w-[220px] object-contain"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/assets/nexttech_brand_logo.svg';
                          }}
                        />
                      </div>
                      <div className="text-right">
                        <div className="inline-block bg-white text-[#0284C7] text-[11px] font-black px-3 py-0.5 rounded uppercase tracking-wider">
                          Digital Invoice
                        </div>
                        <div className="text-[11px] text-sky-100 font-semibold mt-0.5">
                          Quality Never Compromise
                        </div>
                      </div>
                    </div>

                    <div className="p-5 space-y-4 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200">
                          <span className="text-[10px] uppercase font-bold text-sky-700 block">Billed To</span>
                          <span className="text-sm font-extrabold text-slate-900">
                            {invoiceForm.customerName.trim() || 'Walk-in Customer'}
                          </span>
                          <div className="text-[11px] text-slate-600 mt-0.5">
                            {invoiceForm.customerPhone || '—'} &bull; {invoiceForm.customerCity || 'Karachi'}
                          </div>
                        </div>
                        <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200">
                          <span className="text-[10px] uppercase font-bold text-sky-700 block">Invoice / Order #</span>
                          <span className="text-sm font-extrabold font-mono text-slate-900">
                            {invoiceForm.invoiceNo}
                          </span>
                          <div className="text-[11px] text-slate-600 mt-0.5">
                            Date: {formatReadableDate(invoiceForm.issueDate)} &bull; {invoiceForm.paymentMethod}
                          </div>
                        </div>
                      </div>

                      <div className="border border-slate-200 rounded-xl overflow-hidden">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#0284C7] text-white text-[11px] uppercase">
                            <tr>
                              <th className="py-2 px-3">Product</th>
                              <th className="py-2 px-2 text-center">Qty</th>
                              <th className="py-2 px-2 text-right">Price</th>
                              <th className="py-2 px-3 text-right">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {invoiceForm.items.map((item, idx) => (
                              <tr key={idx}>
                                <td className="py-2 px-3">
                                  <div className="font-bold text-slate-900">{item.name || 'Tech Product'}</div>
                                  {item.serialNumber && (
                                    <div className="text-[10px] text-slate-500 font-mono">S/N: {item.serialNumber}</div>
                                  )}
                                </td>
                                <td className="py-2 px-2 text-center font-semibold">{item.quantity}</td>
                                <td className="py-2 px-2 text-right">{formatPKR(item.unitPrice)}</td>
                                <td className="py-2 px-3 text-right font-bold">
                                  {formatPKR((Number(item.unitPrice) || 0) * (Number(item.quantity) || 1))}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 pt-1">
                        <div className="text-[11px] text-slate-500 space-y-0.5">
                          <div>Easypaisa: <strong>{settings.easypaisaTitle || CONFIG.payment.easypaisa.accountTitle}</strong> ({settings.easypaisaNumber || CONFIG.payment.easypaisa.number})</div>
                          <div>WhatsApp: +{settings.whatsappNumber || CONFIG.whatsappNumber}</div>
                        </div>
                        <div className="w-full sm:w-56 bg-sky-50 border border-sky-200 rounded-xl p-3 space-y-1 text-xs">
                          <div className="flex justify-between text-slate-600">
                            <span>Subtotal:</span>
                            <span className="font-semibold">{formatPKR(invoiceSubtotal)}</span>
                          </div>
                          <div className="flex justify-between text-slate-600">
                            <span>Delivery:</span>
                            <span className="font-semibold">{formatPKR(invoiceForm.deliveryFee)}</span>
                          </div>
                          {Number(invoiceForm.discount) > 0 && (
                            <div className="flex justify-between text-emerald-700">
                              <span>Discount:</span>
                              <span className="font-semibold">- {formatPKR(invoiceForm.discount)}</span>
                            </div>
                          )}
                          <div className="pt-1 border-t border-sky-200 flex justify-between font-black text-sm text-[#0284C7]">
                            <span>Grand Total:</span>
                            <span>{formatPKR(invoiceGrandTotal)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* PREVIEW 2: AUTO-GENERATED OFFICIAL WARRANTY CARD */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      2. Auto-Generated Warranty Card Preview
                    </span>
                    <button
                      type="button"
                      disabled={isGeneratingPdf}
                      onClick={() => handleSavePdf('warranty')}
                      className="text-xs font-bold text-emerald-600 hover:underline"
                    >
                      🛡️ Save Warranty PDF &darr;
                    </button>
                  </div>

                  <div className="bg-white rounded-2xl border-2 border-[#0284C7] shadow-md overflow-hidden text-slate-900">
                    {/* Card Top Header */}
                    <div className="bg-[#0284C7] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 border-b-4 border-sky-300">
                      <div className="bg-white px-3 py-1.5 rounded-lg shadow-xs">
                        <img
                          src={settings.customLogo || CONFIG.logoUrl || '/assets/nexttech_brand_logo.svg'}
                          alt={CONFIG.storeName}
                          className="h-11 sm:h-12 w-auto max-w-[220px] object-contain"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/assets/nexttech_brand_logo.svg';
                          }}
                        />
                      </div>
                      <div className="text-right">
                        <div className="inline-block bg-white text-[#0284C7] text-[11px] font-black px-3 py-0.5 rounded uppercase tracking-wider">
                          Official Warranty Card
                        </div>
                        <div className="text-[11px] text-sky-100 font-semibold mt-0.5">
                          Quality Never Compromise
                        </div>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200">
                          <span className="text-[10px] uppercase font-bold text-sky-700 block">Customer Name</span>
                          <span className="text-sm font-extrabold text-slate-900">
                            {invoiceForm.customerName.trim() || '__________________________'}
                          </span>
                          {invoiceForm.customerPhone && (
                            <span className="block text-[11px] text-slate-600 mt-0.5">
                              Phone: {invoiceForm.customerPhone}
                            </span>
                          )}
                        </div>

                        <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200">
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-sky-700 block">Purchase / Issue Date</span>
                              <span className="text-sm font-extrabold text-slate-900">
                                {formatReadableDate(invoiceForm.issueDate)}
                              </span>
                            </div>
                            {invoiceForm.warrantyType === '7days' && (
                              <div className="text-right">
                                <span className="text-[10px] uppercase font-bold text-emerald-700 block">Valid Until (7 Days)</span>
                                <span className="text-xs font-extrabold text-emerald-700">
                                  {calculateExpiryDate(invoiceForm.issueDate)}
                                </span>
                              </div>
                            )}
                          </div>
                          <span className="block text-[11px] text-slate-600 mt-0.5 font-mono">
                            Invoice / Order #: {invoiceForm.invoiceNo}
                          </span>
                        </div>

                        <div className="sm:col-span-2 p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">Covered Product(s) &amp; Serial #</span>
                          {invoiceForm.items.map((item, idx) => (
                            <div key={idx} className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-900">
                              <span>
                                &bull; {item.name || '______________________'}{item.quantity > 1 ? ` (Qty: ${item.quantity})` : ''}
                              </span>
                              {item.serialNumber && (
                                <span className="text-[11px] font-mono bg-white px-2 py-0.5 rounded border border-slate-200">
                                  S/N: {item.serialNumber}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {invoiceForm.notes && (
                        <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                          <strong>Remarks:</strong> {invoiceForm.notes}
                        </div>
                      )}

                      <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1.5 text-[11px] text-slate-700">
                        <div className="font-extrabold text-xs text-[#0284C7] uppercase tracking-wide">
                          {invoiceForm.warrantyType === '7days'
                            ? '✓ 7 Days Check Warranty & 3 Days Replacement Policy'
                            : '⚠️ Tech Accessories Policy (Checked on Delivery)'}
                        </div>
                        {invoiceForm.warrantyType === '7days' ? (
                          <ul className="list-disc pl-4 space-y-0.5">
                            <li><strong>7 Days Check Warranty:</strong> Covers motherboard, RAM, SSD/storage health, display panel, keyboard, Wi-Fi, ports, and original charger from the date of delivery.</li>
                            <li><strong>3 Days Replacement Guarantee:</strong> Immediate replacement unit if hardware does not match stated specifications or arrives faulty.</li>
                            <li>Physical damage, broken screen/hinges, liquid spill, burnt/short circuit due to power surge, or broken warranty seal voids coverage.</li>
                          </ul>
                        ) : (
                          <ul className="list-disc pl-4 space-y-0.5">
                            <li>Tech Accessories (chargers, mice, cables, etc.) are thoroughly tested and checked on delivery.</li>
                            <li>No 7-day check warranty or 3-day replacement policy applies to accessories after delivery acceptance.</li>
                          </ul>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 text-[11px] text-slate-600">
                        <div className="space-y-0.5">
                          <div className="font-bold text-slate-900">{CONFIG.storeName} — Karachi, Pakistan</div>
                          <div>{settings.storeAddress || CONFIG.storeInfo.address}</div>
                          <div>
                            WhatsApp: <strong>+{settings.whatsappNumber || CONFIG.whatsappNumber}</strong> &bull; Email: {settings.storeEmail || CONFIG.storeInfo.email}
                          </div>
                        </div>
                        <div className="text-center min-w-[160px] pt-3 sm:pt-0">
                          <div className="border-b border-dashed border-slate-400 h-6 mb-1"></div>
                          <div className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                            Authorized Signature / Stamp
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* TAB: CUSTOMER REVIEWS MANAGEMENT */}
      {activeTab === 'reviews' && (() => {
        const sortedReviews = [...reviews].sort(
          (a, b) =>
            new Date(b.createdAt || b.date || 0).getTime() -
            new Date(a.createdAt || a.date || 0).getTime()
        );
        const q = reviewSearch.trim().toLowerCase();
        const filteredReviews = q
          ? sortedReviews.filter(
              (r) =>
                (r.customerName || '').toLowerCase().includes(q) ||
                (r.city || '').toLowerCase().includes(q) ||
                (r.productName || '').toLowerCase().includes(q) ||
                (r.comment || '').toLowerCase().includes(q)
            )
          : sortedReviews;

        const avg =
          reviews.length > 0
            ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / reviews.length).toFixed(1)
            : '5.0';

        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Customer Reviews Moderation</h2>
                <p className="text-xs text-slate-500">
                  Storefront displays the latest 5 reviews by default (with View All option). Average Rating: <strong>{avg} ★</strong> ({reviews.length} total)
                </p>
              </div>
              <div className="w-full sm:w-72">
                <input
                  type="text"
                  placeholder="Search name, city, product, or comment..."
                  value={reviewSearch}
                  onChange={(e) => setReviewSearch(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>

            {filteredReviews.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                No customer reviews match your filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredReviews.map((rev, idx) => (
                  <div
                    key={rev.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row justify-between items-start gap-4"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="w-7 h-7 rounded-full bg-sky-600 text-white font-bold text-xs flex items-center justify-center">
                          {(rev.customerName || 'C').charAt(0).toUpperCase()}
                        </span>
                        <span className="font-bold text-sm text-slate-900">{rev.customerName}</span>
                        <span className="text-xs text-slate-500">&bull; {rev.city || 'Pakistan'}</span>
                        <span className="text-xs text-slate-400">&bull; {rev.date}</span>
                        {idx < 5 && !q && (
                          <span className="text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200 px-2 py-0.5 rounded-full">
                            Shown in Latest 5
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs">
                        <div className="flex items-center text-amber-400">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <span key={s} className={s <= (Number(rev.rating) || 5) ? 'text-amber-400' : 'text-slate-300'}>
                              ★
                            </span>
                          ))}
                        </div>
                        <span className="text-slate-500 font-medium">
                          Product: <strong className="text-slate-700">{rev.productName || 'Next Tech Store'}</strong>
                        </span>
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                        "{rev.comment}"
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteReview(rev)}
                      className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 hover:border-red-600 text-xs font-bold transition"
                    >
                      <Icons.Trash />
                      <span>Delete Review</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* TAB: SETTINGS & PRICING */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Store Settings & Delivery Pricing</h2>
              <p className="text-xs text-slate-500">Update profit markup, advance delivery charges, and Easypaisa account</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleResetData}
                className="px-4 py-2 rounded-xl border border-red-300 text-red-600 hover:bg-red-50 text-xs font-semibold"
              >
                Reset Sample Data
              </button>
              <button
                type="submit"
                className="px-6 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow"
              >
                Save Settings
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
                💰 Profit Markup & Advance Delivery Rates
              </h3>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Profit Markup (PKR per item)
                  </label>
                  <input
                    type="number"
                    value={settingsForm.markup}
                    onChange={(e) => setSettingsForm({ ...settingsForm, markup: Number(e.target.value) || 0 })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                  <span className="text-[11px] text-slate-500">
                    Automatically added to the wholesale price of every item.
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Advance Delivery (Karachi)
                    </label>
                    <input
                      type="number"
                      value={settingsForm.deliveryChargeKarachi || 500}
                      onChange={(e) => setSettingsForm({ ...settingsForm, deliveryChargeKarachi: Number(e.target.value) || 0 })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                    />
                    <span className="text-[10px] text-slate-500">Standard: Rs 500</span>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Advance Delivery (Other Cities)
                    </label>
                    <input
                      type="number"
                      value={settingsForm.deliveryChargeOther || 1000}
                      onChange={(e) => setSettingsForm({ ...settingsForm, deliveryChargeOther: Number(e.target.value) || 0 })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                    />
                    <span className="text-[10px] text-slate-500">Standard: Rs 1,000</span>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Official WhatsApp Number (wa.me format)
                  </label>
                  <input
                    type="text"
                    value={settingsForm.whatsappNumber}
                    onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
                  />
                  <span className="text-[11px] text-slate-500">Used for customer ordering & floating button (e.g. 923330322560)</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
                📍 Store Address & Contact
              </h3>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Store Email</label>
                  <input
                    type="email"
                    value={settingsForm.storeEmail || 'dipalpor@gmail.com'}
                    onChange={(e) => setSettingsForm({ ...settingsForm, storeEmail: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Physical Address</label>
                  <textarea
                    rows={2}
                    value={settingsForm.storeAddress || 'Next Tech, Sector 20-C, Shah Latif Town, Karachi, Pakistan'}
                    onChange={(e) => setSettingsForm({ ...settingsForm, storeAddress: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Working Hours</label>
                  <input
                    type="text"
                    value={settingsForm.workingHours}
                    onChange={(e) => setSettingsForm({ ...settingsForm, workingHours: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4 md:col-span-2">
              <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
                💳 Easypaisa Payment Account
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Easypaisa Account Title</label>
                  <input
                    type="text"
                    value={settingsForm.easypaisaTitle || 'Ali Akbar'}
                    onChange={(e) => setSettingsForm({ ...settingsForm, easypaisaTitle: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Easypaisa Account Number</label>
                  <input
                    type="text"
                    value={settingsForm.easypaisaNumber || '03330322560'}
                    onChange={(e) => setSettingsForm({ ...settingsForm, easypaisaNumber: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Social Media Links Card */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4 md:col-span-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <div>
                  <h3 className="font-bold text-sm text-[#032B5E] flex items-center gap-2">
                    <span>🌐 Social Media Links (Top Bar &amp; Footer Icons)</span>
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Paste your official Facebook, Instagram, YouTube, TikTok, or LinkedIn URLs below and click &quot;Save Settings&quot;. Icons at the top &amp; bottom of your website will open these links immediately.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="flex items-center justify-between font-semibold text-slate-700 mb-1">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-[#1877F2] text-white inline-flex items-center justify-center"><Icons.Facebook /></span>
                      <span>Facebook URL</span>
                    </span>
                    {settingsForm.facebookUrl && (
                      <button
                        type="button"
                        onClick={() => setSettingsForm({ ...settingsForm, facebookUrl: '' })}
                        className="text-[10px] text-red-600 hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </label>
                  <input
                    type="text"
                    placeholder="https://facebook.com/yourpage"
                    value={settingsForm.facebookUrl || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, facebookUrl: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="flex items-center justify-between font-semibold text-slate-700 mb-1">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white inline-flex items-center justify-center"><Icons.Instagram /></span>
                      <span>Instagram URL</span>
                    </span>
                    {settingsForm.instagramUrl && (
                      <button
                        type="button"
                        onClick={() => setSettingsForm({ ...settingsForm, instagramUrl: '' })}
                        className="text-[10px] text-red-600 hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </label>
                  <input
                    type="text"
                    placeholder="https://instagram.com/yourprofile"
                    value={settingsForm.instagramUrl || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="flex items-center justify-between font-semibold text-slate-700 mb-1">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-[#FF0000] text-white inline-flex items-center justify-center"><Icons.YouTube /></span>
                      <span>YouTube URL</span>
                    </span>
                    {settingsForm.youtubeUrl && (
                      <button
                        type="button"
                        onClick={() => setSettingsForm({ ...settingsForm, youtubeUrl: '' })}
                        className="text-[10px] text-red-600 hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </label>
                  <input
                    type="text"
                    placeholder="https://youtube.com/@yourchannel"
                    value={settingsForm.youtubeUrl || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, youtubeUrl: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="flex items-center justify-between font-semibold text-slate-700 mb-1">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-slate-900 text-white inline-flex items-center justify-center"><Icons.TikTok /></span>
                      <span>TikTok URL</span>
                    </span>
                    {settingsForm.tiktokUrl && (
                      <button
                        type="button"
                        onClick={() => setSettingsForm({ ...settingsForm, tiktokUrl: '' })}
                        className="text-[10px] text-red-600 hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </label>
                  <input
                    type="text"
                    placeholder="https://tiktok.com/@yourprofile"
                    value={settingsForm.tiktokUrl || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, tiktokUrl: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="flex items-center justify-between font-semibold text-slate-700 mb-1">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-[#0A66C2] text-white inline-flex items-center justify-center"><Icons.LinkedIn /></span>
                      <span>LinkedIn URL</span>
                    </span>
                    {settingsForm.linkedinUrl && (
                      <button
                        type="button"
                        onClick={() => setSettingsForm({ ...settingsForm, linkedinUrl: '' })}
                        className="text-[10px] text-red-600 hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </label>
                  <input
                    type="text"
                    placeholder="https://linkedin.com/company/nexttech"
                    value={settingsForm.linkedinUrl || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, linkedinUrl: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>
            </div>

            {/* Store Brand Logo (PNG Upload) */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4 md:col-span-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <span>🖼️ Store Brand Logo (PNG File Upload)</span>
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Upload your transparent PNG logo from your device to replace the default Next Tech logo across the header and footer.
                  </p>
                </div>
                {settingsForm.customLogo && (
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsForm(prev => ({ ...prev, customLogo: null }));
                      triggerToast('Logo reset to default. Click "Save Settings" to apply.');
                    }}
                    className="text-xs text-red-600 hover:text-red-700 font-semibold px-2.5 py-1 rounded-lg border border-red-200 hover:bg-red-50 transition self-start"
                  >
                    Reset to Default Logo
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div>
                  <label className="block font-semibold text-slate-700 mb-2 text-xs">
                    Select PNG File from Computer / Phone
                  </label>
                  <label className="relative flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-sky-500 rounded-2xl p-5 text-center cursor-pointer transition bg-slate-50 hover:bg-sky-50/40 group">
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={handleLogoUpload}
                      className="sr-only"
                    />
                    <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center font-bold text-lg mb-2 group-hover:scale-110 transition">
                      ↑
                    </div>
                    <div className="text-xs font-bold text-slate-900">Choose PNG Logo File</div>
                    <p className="text-[11px] text-slate-500 mt-0.5">Transparent PNG recommended (Auto-scaled)</p>
                  </label>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-2 text-xs">
                    Live Header Preview
                  </label>
                  <div className="p-4 rounded-xl bg-white border-2 border-sky-500 flex items-center gap-3 shadow-xs">
                    <div className="h-16 flex items-center justify-start max-w-[320px]">
                      <img
                        src={settingsForm.customLogo || CONFIG.logoUrl || '/assets/nexttech_brand_logo.svg'}
                        alt="Logo Preview"
                        className="h-16 w-auto max-w-full object-contain"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1.5">
                    <span>{settingsForm.customLogo ? '✓ Custom PNG Logo Loaded' : '✓ Upgraded Next Tech Vector Logo Active'}</span>
                    {settingsForm.customLogo && (
                      <span className="text-emerald-600 font-semibold">Click "Save Settings" above</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* MODAL: ADD / EDIT PRODUCT WITH LOCAL MULTI-IMAGE UPLOAD (UP TO 5 IMAGES) */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 my-8">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {editingProductId ? 'Edit Product' : 'Add New Product'}
                </h3>
                <p className="text-[11px] text-slate-500">Upload up to 5 photos locally. 1st photo is the main image.</p>
              </div>
              <button
                onClick={() => setShowProductModal(false)}
                className="text-slate-400 hover:text-slate-700 font-bold text-xl"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Product Title / Display Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dell Latitude 5420 Core i5"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Brand</label>
                  <select
                    value={productForm.brand}
                    onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                  >
                    {CONFIG.brands.map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Model Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Latitude 5420"
                    value={productForm.model}
                    onChange={(e) => setProductForm({ ...productForm, model: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                  >
                    {CONFIG.categories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={productForm.status}
                    onChange={(e) => setProductForm({ ...productForm, status: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="active">Active (Visible in Shop)</option>
                    <option value="hidden">Hidden (Draft)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Technical Specs (1 point per line)</label>
                <textarea
                  rows={3}
                  placeholder="Intel Core i5 11th Gen&#10;16GB RAM&#10;512GB SSD&#10;14 inch FHD IPS Display"
                  value={productForm.specs}
                  onChange={(e) => setProductForm({ ...productForm, specs: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>

              {/* LOCAL MULTI-IMAGE UPLOADER SECTION (UP TO 5 IMAGES) */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                  <div>
                    <label className="block font-bold text-slate-800 text-xs">
                      📸 Product Images (Local Upload - Max 5 Images)
                    </label>
                    <p className="text-[11px] text-slate-500">
                      <strong>1st image will be the Main Image</strong> for catalog & thumbnails. Images 2 to 5 will be shown in product details.
                    </p>
                  </div>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    (productForm.images || []).length >= 5
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-sky-100 text-sky-800'
                  }`}>
                    {(productForm.images || []).length} / 5 Uploaded
                  </span>
                </div>

                {/* File Upload Drop Zone Button */}
                {(productForm.images || []).length < 5 && (
                  <label className="border-2 border-dashed border-slate-300 hover:border-sky-500 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer bg-white transition hover:bg-sky-50/30">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleLocalImageUpload}
                      disabled={isProcessingImages}
                      className="hidden"
                    />
                    <div className="flex items-center gap-2 text-slate-700 font-bold text-xs">
                      <Icons.Upload />
                      <span>{isProcessingImages ? 'Optimizing & Uploading...' : 'Click to Upload Local Images from your Device'}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1">
                      Select 1 to {5 - (productForm.images || []).length} image files (JPG, PNG, WebP)
                    </span>
                  </label>
                )}

                {/* Uploaded Images List with Re-ordering & Main Image Control */}
                {(productForm.images || []).length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                    {productForm.images.map((imgSrc, idx) => (
                      <div
                        key={idx}
                        className={`relative rounded-xl border overflow-hidden bg-white shadow-xs group ${
                          idx === 0
                            ? 'border-amber-400 ring-2 ring-amber-400/30'
                            : 'border-slate-200'
                        }`}
                      >
                        <div className="aspect-square w-full relative">
                          <img
                            src={imgSrc}
                            alt={`Product photo ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          {/* Main vs Detail Badge */}
                          <div className={`absolute top-1 left-1 text-[9px] font-black px-1.5 py-0.5 rounded ${
                            idx === 0
                              ? 'bg-amber-500 text-slate-900 shadow'
                              : 'bg-black/70 text-white'
                          }`}>
                            {idx === 0 ? '★ MAIN' : `Detail #${idx + 1}`}
                          </div>

                          {/* Delete Button */}
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            className="absolute top-1 right-1 p-1 rounded-full bg-red-600 text-white hover:bg-red-700 transition shadow"
                            title="Remove photo"
                          >
                            <Icons.Trash />
                          </button>
                        </div>

                        {/* Controls underneath thumbnail */}
                        <div className="p-1.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px]">
                          {idx !== 0 ? (
                            <button
                              type="button"
                              onClick={() => handleMakeMainImage(idx)}
                              className="text-[10px] font-bold text-blue-700 hover:text-blue-900 hover:underline"
                              title="Make this photo the 1st / Main image"
                            >
                              Make Main
                            </button>
                          ) : (
                            <span className="text-[10px] text-amber-700 font-bold">Main Image</span>
                          )}

                          <div className="flex items-center gap-1">
                            {idx > 0 && (
                              <button
                                type="button"
                                onClick={() => handleMoveImage(idx, idx - 1)}
                                className="p-0.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-700"
                                title="Move left"
                              >
                                ◀
                              </button>
                            )}
                            {idx < productForm.images.length - 1 && (
                              <button
                                type="button"
                                onClick={() => handleMoveImage(idx, idx + 1)}
                                className="p-0.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-700"
                                title="Move right"
                              >
                                ▶
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 text-center text-[11px] text-slate-500 bg-white rounded-xl border border-slate-200">
                    No photos uploaded yet. Click above to upload up to 5 photos from your laptop or mobile.
                  </div>
                )}
              </div>

              {/* LIVE PRICING CALCULATION PREVIEW */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-3 gap-3 items-center">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Wholesale Cost (Rs)</label>
                  <input
                    type="number"
                    required
                    value={productForm.wholesalePrice}
                    onChange={(e) => setProductForm({ ...productForm, wholesalePrice: Number(e.target.value) || 0 })}
                    className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 bg-white font-bold"
                  />
                </div>
                <div className="text-center text-xs text-slate-500">
                  <span>+ Markup</span>
                  <div className="font-bold text-slate-700">Rs {settings.markup}</div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-slate-500 font-semibold block">Calculated Selling:</span>
                  <span className="text-base font-black text-emerald-600">
                    {formatPKR(calculateSellingPrice(productForm.wholesalePrice, settings.markup))}
                  </span>
                </div>
              </div>

              {/* SALE / DISCOUNT PROMOTION TOGGLE */}
              <div className="p-3.5 bg-red-50/80 border border-red-200 rounded-xl flex items-center justify-between">
                <div>
                  <label className="font-bold text-red-900 text-xs flex items-center gap-1.5 cursor-pointer">
                    <span>🔥 Put Product on Sale / Discount Offer</span>
                    <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase">
                      Sale Tag
                    </span>
                  </label>
                  <p className="text-[11px] text-red-700 mt-0.5">
                    Displays bright red "🔥 SALE" tag on product thumbnails and features item in Special Sale Deals.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(productForm.onSale)}
                  onChange={(e) => setProductForm({ ...productForm, onSale: e.target.checked })}
                  className="w-5 h-5 text-red-600 rounded border-red-300 focus:ring-red-500 cursor-pointer"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Stock Quantity (0 = Out of Stock)</label>
                <input
                  type="number"
                  required
                  value={productForm.stock}
                  onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessingImages}
                  className="px-6 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold disabled:opacity-50 shadow transition"
                >
                  Save Product & Sync
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: VIEW ORDER DETAILS */}
      {viewingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-start pb-3 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-bold text-amber-600 uppercase">Order Details</span>
                <h3 className="text-lg font-black text-slate-900">{viewingOrder.orderNumber}</h3>
                <span className="text-xs text-slate-400">Date: {new Date(viewingOrder.createdAt).toLocaleString()}</span>
              </div>
              <button onClick={() => setViewingOrder(null)} className="text-slate-400 font-bold text-xl">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <p><strong>Customer:</strong> {viewingOrder.customerName}</p>
                <p><strong>Phone:</strong> {viewingOrder.phone}</p>
                <p><strong>City:</strong> {viewingOrder.city}</p>
                <p><strong>Address:</strong> {viewingOrder.address}</p>
                {viewingOrder.notes && <p><strong>Notes:</strong> {viewingOrder.notes}</p>}
                <p><strong>Payment Method:</strong> {viewingOrder.paymentMethod}</p>
                <p><strong>Advance Delivery Fee:</strong> {formatPKR(viewingOrder.deliveryCharge)}</p>
                <p><strong>Status:</strong> <span className="font-bold text-sky-700">{viewingOrder.status}</span></p>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-2">Ordered Items:</h4>
                <div className="space-y-1.5 border border-slate-100 rounded-xl p-3 bg-white">
                  {viewingOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>{item.name} × {item.quantity}</span>
                      <span className="font-bold">{formatPKR(item.totalPrice)}</span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-slate-100 flex justify-between font-bold text-slate-900">
                    <span>Grand Total:</span>
                    <span className="text-sky-700">{formatPKR(viewingOrder.total)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap justify-between items-center gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`https://wa.me/${viewingOrder.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${viewingOrder.customerName}! Contacting you from Next Tech regarding your Order #${viewingOrder.orderNumber}.`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-[#25D366] text-white font-bold text-xs flex items-center gap-1.5 shadow"
                >
                  <Icons.WhatsApp />
                  <span>Message Customer</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleOpenInvoiceFromOrder(viewingOrder)}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs flex items-center gap-1.5 shadow"
                >
                  <span>📄</span>
                  <span>Invoice &amp; Warranty PDF</span>
                </button>
              </div>

              <button
                onClick={() => setViewingOrder(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

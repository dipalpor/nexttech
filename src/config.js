/**
 * Next Tech - Master Configuration File
 * All editable store settings in one place.
 * You can customize the store name, branding, WhatsApp number, payment details, and policies here.
 */

export const CONFIG = {
  // Brand & Store Identity
  storeName: "Next Tech",
  logoText: "NEXT TECH",
  logoUrl: "/assets/nexttech_brand_logo.svg",
  tagline: "Quality Never Compromise",
  slogan: "Quality Never Compromise",
  
  // Inline SVG icon for the logo so it can be swapped without external asset files
  logoIconSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-7 h-7 text-sky-500"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>`,

  // Color Palette Constants: Deep Navy & Vibrant Orange Corporate Tech Theme
  colors: {
    primary: "#032B5E", // Deep Corporate Navy
    primaryHover: "#021E43", // Deep Navy Dark
    primaryLight: "#E0F2FE", // Sky Blue Light Background
    accent: "#F97316",  // Vibrant Orange CTA
    accentHover: "#EA580C",
    background: "#F8FAFC",
    surface: "#FFFFFF",
    border: "#E2E8F0",
    textDark: "#032B5E",
    textMuted: "#64748B"
  },

  // WhatsApp Contact for Direct Ordering & Support (Pakistan format without '+' for wa.me)
  whatsappNumber: "923330322560",
  whatsappDisplayNumber: "+92 333 0322560",

  // Pricing & Currency Rules
  currency: "Rs",
  defaultMarkup: 2000,           // Default profit markup added to wholesale price
  deliveryChargeKarachi: 500,    // Standard advance delivery fee for Karachi
  deliveryChargeOther: 1000,     // Standard advance delivery fee for other cities

  // Admin Security Notice:
  // NOTE: This is a basic client-side gate for demonstration and simple store administration, not server-grade security.
  adminPassword: "nexttech123",

  // Payment Options: Easypaisa & Cash on Delivery
  payment: {
    easypaisa: {
      title: "Easypaisa",
      number: "03330322560",
      accountTitle: "Ali Akbar"
    }
  },

  // Store Physical Location & Support Information
  storeInfo: {
    address: "Next Tech, Sector 20-C, Shah Latif Town, Karachi, Pakistan",
    email: "dipalpor@gmail.com",
    supportEmail: "dipalpor@gmail.com",
    workingHours: "Monday to Sunday: 11:00 AM – 10:00 PM (Sunday Open)",
    city: "Karachi",
    country: "Pakistan"
  },

  // Taxonomy & Organization
  categories: ["Laptops", "Chromebooks", "Tech Accessories"],
  brands: ["Dell", "HP", "Lenovo", "Apple", "Asus", "Acer", "Other"],

  // Warranty & Return Highlights
  warrantyTerms: "7 Days Check Warranty strictly applies to Laptops & Chromebooks only. Note: Tech Accessories do not have a 7-day check warranty or 3-day replacement policy (check and test on delivery).",
  returnTerms: "3-Day Replacement Guarantee strictly for Laptops & Chromebooks if received damaged or different from specs. (Tech Accessories are non-returnable / no 3-day replacement)."
};

export default CONFIG;

# Next Tech - E-Commerce Web App (Karachi & Nationwide Pakistan)

A fast, single-page e-commerce web application for laptops, Chromebooks, and tech accessories with local multi-image uploading, wholesale pricing, and direct WhatsApp ordering.

---

## 📸 Local Image Upload & Multi-Photo Showcase

- **Local Device File Upload:** Instead of entering external image URLs, products now support direct local image file upload (`JPG`, `PNG`, `WebP`) right from your computer or phone.
- **Up to 5 Images per Product:**
  - **1st Image = Main Image:** Used for catalog listings, search results, category grids, and cart thumbnails.
  - **Images 2 to 5 = Product Details Gallery:** Showcased on the product detail page with clickable angle thumbnails, prev/next arrows, and photo counter (`Photo 1 of 5`).
- **Interactive Image Manager in Admin:**
  - Upload multiple files at once.
  - "Make Main" button to swap any image into the 1st position.
  - Reorder images left/right (`◀` / `▶`).
  - Delete individual images.
  - Built-in automatic client-side compression to ensure seamless local storage persistence without exceeding browser limits.

---

## 🖼️ Store Brand Logo (PNG Upload via Admin)

- **Upload Option:** In `#/admin` > **Store Settings & Delivery**, you can now upload a local **PNG logo file** (transparent PNG supported) directly from your computer or phone.
- **Header & Footer Live Sync:** The uploaded PNG immediately appears in the website header, live preview, and footer.
- **Reset Option:** A "Reset to Default Logo" button allows reverting back to the original icon at any time.

---

## 📍 Store Profile & Settings

- **Store Name:** Next Tech
- **Slogan:** Quality Never Compromise
- **Address:** Next Tech, Sector 20-C, Shah Latif Town, Karachi, Pakistan
- **Official Email:** `dipalpor@gmail.com`
- **WhatsApp Helpline:** `+92 333 0322560` (`923330322560`)
- **Working Hours:** Monday to Sunday: 11:00 AM – 10:00 PM (Sunday Open)
- **Payment Method:**
  - **Cash on Delivery (COD)** (Standard Advance Delivery fee required)
  - **Easypaisa Mobile Account**:
    - **Account Title:** `Ali Akbar`
    - **Account Number:** `03330322560`

---

## 🚚 Standard Advance Delivery Rates

- **Karachi:** **Rs 500** (Same / Next Day Delivery)
- **Other Cities Across Pakistan:** **Rs 1,000** (Express courier via TCS / Leopards / Trax)
- In the Cart and Checkout pages, selecting or typing **Karachi** applies Rs 500, while other cities automatically apply Rs 1,000.

---

## 💰 Automated Wholesale Pricing Formula

```
Selling Price = Wholesale Price + Markup
```

- Products store only their **Wholesale Price**.
- The **Markup** (default: `Rs 2,000`) is editable in the Admin Panel settings and dynamically computes customer-facing prices across all product cards, detail views, and cart totals.
- Checkout Total = `Subtotal + Advance Delivery Fee` (Rs 500 for Karachi / Rs 1,000 for other cities).

---

---

## 🎠 Home Page Hero Rotating Image Carousel

- **Auto-Sliding Showcase:** Smoothly rotates every 3.5 seconds across three core product categories:
  - **Laptops:** Dell Latitude, HP ProBook, Lenovo ThinkPad corporate machines with high-resolution imagery.
  - **Chromebooks:** Acer Chromebook 314 & Lenovo Duet lightweight student devices.
  - **Tech Accessories:** Genuine 65W Type-C chargers, Dell wireless mice, cables, and adapters.
- **Interactive Controls:**
  - Auto-pauses on hover so visitors can view details and hardware specs.
  - Left / Right navigation arrows and slide dot indicators.
  - Direct "Explore Category" button navigating straight to the filtered inventory.

---

## 🔍 Shop Page Price Range Filter

- **Presets:**
  - `All Prices`
  - `Under Rs 30,000` (ideal for tech accessories & entry Chromebooks)
  - `Rs 30,000 – Rs 60,000` (popular student Chromebooks & budget business laptops)
  - `Rs 60,000 – Rs 90,000` (Core i5 / i7 corporate laptops)
  - `Above Rs 90,000` (high-end workstations and ultrabooks)
- **Custom PKR Range:** Select "Custom Range" to specify exact Min Price and Max Price inputs in Pakistani Rupees.
- **Active Filter Pills & Reset:** Displays active price pill with instant remove `✕` button and "Clear All" reset support.

---

## 🛡️ Warranty & Replacement Policies (Categorized)

- **Laptops & Chromebooks:**
  - **7 Days Check Warranty:** Inspect keyboard, display, battery health, SSD, and motherboards thoroughly.
  - **3 Days Replacement Policy:** Hassle-free replacement for covered hardware defects reported within 3 days.
- **Tech Accessories (Chargers, Cables, Power Adapters, Wireless Mice):**
  - **No 7 Days Check Warranty** and **No 3 Days Replacement Policy**.
  - All tech accessories are strictly **checked and tested upon parcel delivery**.

---

## ⭐ Customer Reviews & Star Ratings (1 to 5 Stars)

- **Write a Review:**
  - Customers can easily submit reviews on any individual product page or on the homepage.
  - Includes:
    - **1 to 5 Star Rating** (interactive star selector).
    - **Customer Name**.
    - **Customer City** (e.g. Karachi, Lahore, Islamabad, Rawalpindi, Peshawar, Multan, Quetta).
    - **Detailed Feedback / Comments**.
- **Live Aggregation & Display:**
  - Automatically calculates and updates the average star rating (e.g. `4.9 ★`) and review count on product cards and detail pages.
  - Reviews are stored persistently in browser `localStorage` under `nexttech_reviews_v3` with pre-seeded genuine Pakistani customer testimonials.

---

## 🧪 How to Test Local Multi-Image Upload

1. Navigate to `#/admin` and log in with password `nexttech123`.
2. Click **+ Add New Product** (or **Edit** on an existing laptop).
3. In the **📸 Product Images** section, click **Click to Upload Local Images from your Device**.
4. Select up to 5 photos from your device (e.g., front view, side ports, keyboard, screen angle).
5. Notice that the 1st photo is automatically tagged with `★ MAIN`.
6. Click **Make Main** on any other uploaded image to swap it to the primary slot, or use the `◀` and `▶` arrows to reorder.
7. Save the product, then open its detail page (`#/product/:id`) to see the interactive 5-image gallery and thumbnail navigation strip!


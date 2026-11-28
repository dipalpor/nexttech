import { CONFIG } from './config.js';
import { calculateSellingPrice, getProductRatingStats } from './storage.js';

const CANONICAL_PROD_ORIGIN = 'https://nexttech.ai.studio';

function setMetaTag(selector, attrName, attrValue, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalLink(url) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function setDynamicJsonLd(data) {
  const scriptId = 'nexttech-dynamic-jsonld';
  let script = document.getElementById(scriptId);
  if (!data) {
    if (script) script.remove();
    return;
  }
  if (!script) {
    script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

function resolveCanonicalUrl() {
  if (typeof window === 'undefined') return `${CANONICAL_PROD_ORIGIN}/`;
  const origin = window.location.origin;
  const pathname = window.location.pathname || '/';
  return `${origin}${pathname}`;
}

function toAbsoluteImageUrl(imgUrl) {
  const fallback = `${CANONICAL_PROD_ORIGIN}/assets/nexttech_og_card.png`;
  if (!imgUrl || typeof imgUrl !== 'string') return fallback;
  if (imgUrl.startsWith('data:')) return fallback;
  if (imgUrl.startsWith('http://') || imgUrl.startsWith('https://')) return imgUrl;
  const cleanPath = imgUrl.startsWith('/') ? imgUrl : `/${imgUrl}`;
  return `${CANONICAL_PROD_ORIGIN}${cleanPath}`;
}

export function applyDynamicSeo({
  route,
  param,
  products = [],
  reviews = [],
  settings = {},
  selectedCategory = 'All',
  searchQuery = ''
}) {
  if (typeof document === 'undefined') return;

  const canonicalUrl = resolveCanonicalUrl();
  const storeEmail = settings.storeEmail || CONFIG.storeInfo.email;
  const storeAddress = settings.storeAddress || CONFIG.storeInfo.address;
  const whatsappDisplay = settings.whatsappDisplayNumber || CONFIG.whatsappDisplayNumber;
  const markup = settings.markup;

  let title = 'Next Tech – Laptops, Chromebooks & Tech Store Pakistan';
  let description =
    'Next Tech Pakistan offers Grade A+ corporate laptops, student Chromebooks, and original tech accessories in Karachi with nationwide delivery and 7-day check warranty.';
  let ogImage = `${CANONICAL_PROD_ORIGIN}/assets/nexttech_og_card.png`;
  let robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  let dynamicSchema = null;

  const activeProducts = products.filter((p) => p.status === 'active');

  if (route === '/admin') {
    title = 'Admin Portal | Next Tech';
    description = 'Next Tech Store Management Portal.';
    robots = 'noindex, nofollow';
  } else if (route === '/product' && param) {
    const product = products.find((p) => p.id === param);
    if (product) {
      const price = calculateSellingPrice(product.wholesalePrice, markup);
      const isAccessory = product.category === 'Tech Accessories';
      const ratingStats = getProductRatingStats(product.id, reviews);
      const prodReviews = reviews.filter((r) => r.productId === product.id);
      const prodImg = toAbsoluteImageUrl(product.images?.[0]);
      ogImage = prodImg;

      title = `${product.name} (Rs ${price.toLocaleString()}) | Next Tech`;
      description = `Buy ${product.name} (${product.brand || 'Genuine'}) at Next Tech Pakistan for Rs ${price.toLocaleString()}. ${
        isAccessory ? 'Checked on delivery across Pakistan.' : 'Includes 7 Days Check Warranty & 3 Days Replacement.'
      } Order on WhatsApp ${whatsappDisplay}.`.slice(0, 160);

      const productSchema = {
        '@type': 'Product',
        name: product.name,
        description: product.description || description,
        sku: product.id,
        brand: {
          '@type': 'Brand',
          name: product.brand || 'Next Tech'
        },
        category: product.category,
        image: (product.images || []).filter((img) => !img.startsWith('data:')).map(toAbsoluteImageUrl),
        offers: {
          '@type': 'Offer',
          url: `${canonicalUrl}#/product/${product.id}`,
          priceCurrency: 'PKR',
          price: String(price),
          availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          itemCondition: 'https://schema.org/RefurbishedCondition',
          seller: {
            '@type': 'Organization',
            name: 'Next Tech',
            url: `${CANONICAL_PROD_ORIGIN}/`
          }
        }
      };

      if (productSchema.image.length === 0) {
        productSchema.image = [`${CANONICAL_PROD_ORIGIN}/assets/nexttech_og_card.png`];
      }

      if (ratingStats.count > 0) {
        productSchema.aggregateRating = {
          '@type': 'AggregateRating',
          ratingValue: String(ratingStats.average),
          reviewCount: String(ratingStats.count),
          bestRating: '5',
          worstRating: '1'
        };
      }

      if (prodReviews.length > 0) {
        productSchema.review = prodReviews.slice(0, 5).map((r) => ({
          '@type': 'Review',
          author: {
            '@type': 'Person',
            name: r.customerName || 'Verified Buyer'
          },
          reviewRating: {
            '@type': 'Rating',
            ratingValue: String(r.rating || 5),
            bestRating: '5',
            worstRating: '1'
          },
          reviewBody: r.comment || ''
        }));
      }

      dynamicSchema = {
        '@context': 'https://schema.org',
        '@graph': [
          productSchema,
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Next Tech Home', item: `${CANONICAL_PROD_ORIGIN}/` },
              { '@type': 'ListItem', position: 2, name: product.category || 'Shop', item: `${CANONICAL_PROD_ORIGIN}/#/shop` },
              { '@type': 'ListItem', position: 3, name: product.name, item: `${canonicalUrl}#/product/${product.id}` }
            ]
          }
        ]
      };
    }
  } else if (route === '/shop') {
    const catLabel = selectedCategory && selectedCategory !== 'All' ? selectedCategory : 'Laptops, Chromebooks & Accessories';
    title = searchQuery
      ? `Search "${searchQuery}" | Next Tech Pakistan`
      : `${catLabel} Shop | Next Tech Pakistan`;
    description = `Browse Grade A+ ${catLabel} at Next Tech Karachi. Transparent wholesale & retail prices in PKR, WhatsApp video test, and fast Cash on Delivery across Pakistan.`;
  } else if (route === '/about') {
    title = 'About Next Tech Karachi | Wholesale & Retail Laptops Pakistan';
    description = `Learn about Next Tech (${storeAddress}) — Karachi's trusted wholesale and retail importer of Grade A+ Dell, HP, Lenovo laptops and student Chromebooks.`;
  } else if (route === '/contact') {
    title = 'Contact Next Tech Karachi | WhatsApp +92 333 0322560';
    description = `Contact Next Tech in Shah Latif Town, Karachi. Call or WhatsApp ${whatsappDisplay} or email ${storeEmail}. Open Monday to Sunday (Sunday Open).`;
  } else if (route === '/warranty') {
    title = '7-Day Check Warranty Policy | Next Tech Pakistan';
    description =
      'Next Tech 7-Day Check Warranty covers Laptops and Chromebooks across Pakistan. Read full coverage terms and accessories checked-on-delivery details.';
  } else if (route === '/returns') {
    title = '3-Day Replacement & Return Policy | Next Tech Pakistan';
    description =
      'Next Tech 3-Day Replacement Policy for Laptops and Chromebooks. Fair hardware inspection and replacement support across Karachi and Pakistan.';
  } else if (route === '/cart' || route === '/checkout') {
    title = route === '/checkout' ? 'Secure Checkout | Next Tech Pakistan' : 'Shopping Cart | Next Tech Pakistan';
    robots = 'noindex, follow';
  }

  // On Home & Shop routes, attach live Product ItemList JSON-LD for Google Rich Snippets
  if ((route === '/' || route === '/shop') && activeProducts.length > 0) {
    const itemListElements = activeProducts.slice(0, 12).map((p, idx) => {
      const price = calculateSellingPrice(p.wholesalePrice, markup);
      const stats = getProductRatingStats(p.id, reviews);
      const itemObj = {
        '@type': 'Product',
        name: p.name,
        description: p.description || `${p.name} available at Next Tech Pakistan`,
        sku: p.id,
        brand: {
          '@type': 'Brand',
          name: p.brand || 'Next Tech'
        },
        image: toAbsoluteImageUrl(p.images?.[0]),
        offers: {
          '@type': 'Offer',
          url: `${CANONICAL_PROD_ORIGIN}/#/product/${p.id}`,
          priceCurrency: 'PKR',
          price: String(price),
          availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
        }
      };
      if (stats.count > 0) {
        itemObj.aggregateRating = {
          '@type': 'AggregateRating',
          ratingValue: String(stats.average),
          reviewCount: String(stats.count),
          bestRating: '5',
          worstRating: '1'
        };
      }
      return {
        '@type': 'ListItem',
        position: idx + 1,
        item: itemObj
      };
    });

    dynamicSchema = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Next Tech Featured Laptops, Chromebooks & Accessories',
      numberOfItems: itemListElements.length,
      itemListElement: itemListElements
    };
  }

  document.title = title;
  setCanonicalLink(canonicalUrl);
  setMetaTag('meta[name="description"]', 'name', 'description', description);
  setMetaTag('meta[name="robots"]', 'name', 'robots', robots);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
  setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImage);
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);
  setDynamicJsonLd(dynamicSchema);
}

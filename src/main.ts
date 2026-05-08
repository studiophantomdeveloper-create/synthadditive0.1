import './style.css';
import { setupUI } from './ui.ts';
import { initAudio } from './audio.ts';

// ── Icons ──────────────────────────────────────────────
const CART_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>`;


const PIANO_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="7.5" y1="3" x2="7.5" y2="21"/><line x1="12" y1="3" x2="12" y2="21"/><line x1="16.5" y1="3" x2="16.5" y2="21"/></svg>`;

const PRODUCT_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>`;

const WHATSAPP_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>`;

const TRASH_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`;

const HOME_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`;

// ── Products Data ──────────────────────────────────────
const products = [
  { name: "Pro Synth Kit Vol 1", price: 30, currency: "R$" },
  { name: "Atmospheric Pads", price: 30, currency: "R$" },
  { name: "Bass Evolution", price: 30, currency: "R$" },
  { name: "Vintage Keys Collection", price: 50, currency: "R$" },
  { name: "Future Loops Pack", price: 50, currency: "R$" },
  { name: "Ultimate Studio Bundle", price: 100, currency: "R$" }
];

// ── Cart State ─────────────────────────────────────────
interface CartItem {
  productIndex: number;
  name: string;
  price: number;
  quantity: number;
}

let cart: CartItem[] = [];

function addToCart(index: number) {
  const product = products[index];
  const existing = cart.find(item => item.productIndex === index);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ productIndex: index, name: product.name, price: product.price, quantity: 1 });
  }
  updateCartBadge();
}

function removeFromCart(index: number) {
  cart = cart.filter(item => item.productIndex !== index);
  updateCartBadge();
}

function getCartTotal(): number {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function getCartCount(): number {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  const count = getCartCount();
  if (badge) {
    badge.textContent = count.toString();
    badge.style.display = count > 0 ? 'flex' : 'none';
  }
}

// ── WhatsApp Message Builder ───────────────────────────
function buildWhatsAppURL(): string {
  const phone = '5511982664773';
  let message = '🎵 *Pedido - Synth Phantom Studio*\n\n';
  message += '━━━━━━━━━━━━━━━━━━━━\n';
  cart.forEach(item => {
    message += `▸ ${item.name} x${item.quantity} — R$ ${(item.price * item.quantity).toFixed(2)}\n`;
  });
  message += '━━━━━━━━━━━━━━━━━━━━\n';
  message += `\n💰 *Total: R$ ${getCartTotal().toFixed(2)}*\n`;
  message += '\nMe gustaría comprar estos productos. ¡Gracias!';
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

// ── Layout (Header + Main + Footer shell) ──────────────
function renderLayout() {
  document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
    <header class="main-header">
      <div class="logo-container">
        <svg class="header-logo" width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="10" y="8" width="4" height="4" fill="#A78BFA" stroke="#000" stroke-width="1"/>
          <rect x="14" y="8" width="4" height="4" fill="#A78BFA" stroke="#000" stroke-width="1"/>
          <rect x="8" y="12" width="4" height="4" fill="#8B5CF6" stroke="#000" stroke-width="1"/>
          <rect x="12" y="12" width="4" height="4" fill="#8B5CF6" stroke="#000" stroke-width="1"/>
          <rect x="16" y="12" width="4" height="4" fill="#8B5CF6" stroke="#000" stroke-width="1"/>
          <rect x="10" y="16" width="4" height="4" fill="#7C3AED" stroke="#000" stroke-width="1"/>
          <rect x="14" y="16" width="4" height="4" fill="#7C3AED" stroke="#000" stroke-width="1"/>
          <rect x="12" y="20" width="4" height="4" fill="#6D28D9" stroke="#000" stroke-width="1"/>
          <rect x="14" y="4" width="4" height="4" fill="#000"/>
          <rect x="18" y="6" width="4" height="2" fill="#000"/>
        </svg>
        <div class="logo">Synth Phantom Studio</div>
      </div>

      <div class="header-actions" id="header-actions"></div>

      <div class="user-info">
        <span class="user-name">SYNTHESIZER</span>
        <span class="user-role">Developer</span>
      </div>
    </header>

    <main class="main-content" id="main-content">
      <!-- Page Content -->
    </main>

    <footer class="main-footer">
      <div class="footer-top-row">
        <div class="footer-nav-left" id="footer-nav-left">
          <!-- Back button appears here dynamically -->
        </div>
        <div class="social-links">
          <a href="https://phantomstudio-five.vercel.app/" class="social-link" title="Home">
            ${HOME_ICON}
          </a>
          <a href="https://instagram.com" target="_blank" class="social-link" title="Instagram">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
          </a>
          <a href="https://facebook.com" target="_blank" class="social-link" title="Facebook">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
          </a>
          <a href="https://wa.me/5511982664773" target="_blank" class="social-link" title="WhatsApp">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 1 1-7.6-10.6 8.38 8.38 0 0 1 3.8.9L21 3.5z"></path></svg>
          </a>
          <a href="https://www.youtube.com/@SynthPhantomStudio" target="_blank" class="social-link" title="YouTube">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon></svg>
          </a>
          <button id="footer-cart-btn" class="social-link cart-link" title="Shopping Cart">
            ${CART_ICON}
            <span id="cart-badge" class="cart-badge" style="display:none">0</span>
          </button>
        </div>
      </div>
      <div class="footer-copy">@ Grull Picture Web - Derechos Reservados - Juan Sanz</div>
    </footer>
  `;

  // Footer cart button always navigates to the store
  document.getElementById('footer-cart-btn')!.addEventListener('click', () => {
    if (getCartCount() > 0) {
      showCartPage();
    } else {
      showProductsPage();
    }
  });


}

// ── Synth Page ─────────────────────────────────────────
function showSynthPage() {
  const mainContent = document.getElementById('main-content')!;
  const footerNav = document.getElementById('footer-nav-left')!;

  // No back button on synth page (it's the home)
  footerNav.innerHTML = '';

  mainContent.innerHTML = `
    <div class="synth-container">
      <div id="audio-start-overlay">
        <button class="start-btn">Click to Start Audio</button>
      </div>
      
      <div class="synth-header">
        <div class="synth-title">Bjor</div>
        <div class="synth-label">Grog</div>
      </div>
      
      <div class="ui-layout">
        <div class="left-col">
          <div class="display-panel">
            <canvas id="waveform"></canvas>
          </div>
          <div class="keyboard-panel">
            <div class="keyboard" id="keyboard"></div>
          </div>
        </div>
        
        <div class="right-col">
          <div class="harmonics-panel">
            <div class="knob-container" data-tooltip="Armónico 1">
              <input type="range" id="h1" min="0" max="1" step="0.001" value="1">
              <span class="knob-label">H1</span>
            </div>
            <div class="knob-container" data-tooltip="Armónico 2">
              <input type="range" id="h2" min="0" max="1" step="0.001" value="0.05">
              <span class="knob-label">H2</span>
            </div>
            <div class="knob-container" data-tooltip="Armónico 3">
              <input type="range" id="h3" min="0" max="1" step="0.001" value="0">
              <span class="knob-label">H3</span>
            </div>
            <div class="knob-container" data-tooltip="Armónico 4">
              <input type="range" id="h4" min="0" max="1" step="0.001" value="0.38">
              <span class="knob-label">H4</span>
            </div>
          </div>
          <div class="amp-panel">
            <div class="knob-container">
              <input type="range" id="amp" class="amp-slider" min="0" max="1" step="0.001" value="0.3">
              <span class="knob-label">LEVEL</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const startOverlay = document.getElementById('audio-start-overlay')!;
  const startBtn = startOverlay.querySelector('.start-btn')!;

  startBtn.addEventListener('click', async () => {
    await initAudio();
    startOverlay.classList.add('hidden');
    setupUI();
  });
}

// ── Products / Store Page ──────────────────────────────
function showProductsPage() {
  const mainContent = document.getElementById('main-content')!;
  const footerNav = document.getElementById('footer-nav-left')!;

  footerNav.innerHTML = `
    <button id="nav-back" class="social-link" title="Back to Synth">
      ${PIANO_ICON}
    </button>
  `;

  let productsHTML = `
    <div class="products-container">
      <h1 class="products-title">Sound Store</h1>
      <div class="products-grid">
  `;

  products.forEach((product, idx) => {
    productsHTML += `
      <div class="product-card">
        <div class="product-icon-container">
          ${PRODUCT_ICON}
        </div>
        <h3 class="product-name">${product.name}</h3>
        <div class="product-price">
          ${product.currency} ${product.price.toFixed(2)}
        </div>
        <button class="buy-now-btn" data-product-index="${idx}">Add to Cart</button>
      </div>
    `;
  });

  productsHTML += `
      </div>
    </div>
  `;

  mainContent.innerHTML = productsHTML;

  // Back button in footer
  document.getElementById('nav-back')!.addEventListener('click', () => {
    showSynthPage();
  });

  // Add to Cart buttons
  mainContent.querySelectorAll('.buy-now-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt((e.currentTarget as HTMLElement).dataset.productIndex!);
      addToCart(idx);

      // Visual feedback
      const button = e.currentTarget as HTMLButtonElement;
      const originalText = button.textContent;
      button.textContent = '✓ Added!';
      button.classList.add('added');
      setTimeout(() => {
        button.textContent = originalText;
        button.classList.remove('added');
      }, 1200);
    });
  });
}

// ── Cart / Checkout Page ───────────────────────────────
function showCartPage() {
  const mainContent = document.getElementById('main-content')!;
  const footerNav = document.getElementById('footer-nav-left')!;

  footerNav.innerHTML = `
    <button id="nav-back-store" class="social-link" title="Back to Store">
      ${PIANO_ICON}
    </button>
  `;

  if (cart.length === 0) {
    mainContent.innerHTML = `
      <div class="cart-container">
        <h1 class="products-title">Your Cart</h1>
        <div class="cart-empty">
          <div class="cart-empty-icon">${CART_ICON}</div>
          <p>Your cart is empty</p>
          <button class="go-store-btn" id="go-store">Browse Store</button>
        </div>
      </div>
    `;
    document.getElementById('nav-back-store')!.addEventListener('click', () => showProductsPage());
    document.getElementById('go-store')!.addEventListener('click', () => showProductsPage());
    return;
  }

  let cartHTML = `
    <div class="cart-container">
      <h1 class="products-title">Your Cart</h1>
      <div class="cart-items">
  `;

  cart.forEach(item => {
    cartHTML += `
      <div class="cart-item">
        <div class="cart-item-info">
          <span class="cart-item-name">${item.name}</span>
          <span class="cart-item-qty">x${item.quantity}</span>
        </div>
        <div class="cart-item-actions">
          <span class="cart-item-price">R$ ${(item.price * item.quantity).toFixed(2)}</span>
          <button class="cart-remove-btn" data-product-index="${item.productIndex}" title="Remove">
            ${TRASH_ICON}
          </button>
        </div>
      </div>
    `;
  });

  cartHTML += `
      </div>
      <div class="cart-summary">
        <div class="cart-total">
          <span>Total</span>
          <span class="cart-total-value">R$ ${getCartTotal().toFixed(2)}</span>
        </div>
        <a href="${buildWhatsAppURL()}" target="_blank" class="whatsapp-checkout-btn" id="whatsapp-checkout">
          ${WHATSAPP_ICON}
          <span>Send Order via WhatsApp</span>
        </a>
      </div>
    </div>
  `;

  mainContent.innerHTML = cartHTML;

  // Back to store
  document.getElementById('nav-back-store')!.addEventListener('click', () => showProductsPage());

  // Remove buttons
  mainContent.querySelectorAll('.cart-remove-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt((e.currentTarget as HTMLElement).dataset.productIndex!);
      removeFromCart(idx);
      showCartPage(); // Re-render
    });
  });
}

// ── Initialize ─────────────────────────────────────────
renderLayout();
showSynthPage();

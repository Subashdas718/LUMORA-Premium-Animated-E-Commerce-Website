/* LUMORA – app logic. Vanilla JS, no dependencies. */
'use strict';

/* ---------- 1. DATA ---------- */
const U = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=700&q=75`;
const products = [
  { id: 1,  name: 'Aurora Chrono Watch',   price: 4999, category: 'Watches',     image: U('1523275335684-37898b6baf30'), description: 'Brushed steel case, sapphire-style glass and a soft leather strap.' },
  { id: 2,  name: 'Halo Wireless Headphones', price: 3499, category: 'Electronics', image: U('1505740420928-5e560c06d30e'), description: '30-hour battery, soft ear cushions and clear, balanced sound.' },
  { id: 3,  name: 'Solis Sunglasses',      price: 1299, category: 'Accessories', image: U('1572635196237-14b3f281503f'), description: 'Lightweight frames with UV400 lenses for bright city days.' },
  { id: 4,  name: 'Metro Daily Backpack',  price: 2299, category: 'Fashion',     image: U('1553062407-98eeb64c6a62'), description: 'Water-resistant fabric, padded laptop sleeve and hidden zip pocket.' },
  { id: 5,  name: 'Drift Everyday Sneakers', price: 2799, category: 'Fashion',   image: U('1542291026-7eec264c27ff'), description: 'Cushioned sole and breathable upper for all-day comfort.' },
  { id: 6,  name: 'Lune Desk Lamp',        price: 1799, category: 'Lifestyle',   image: U('1507473885765-e6ed057f782c'), description: 'Warm, dimmable light with a slim base that fits any desk.' },
  { id: 7,  name: 'Pulse Smart Speaker',   price: 2499, category: 'Electronics', image: U('1608043152269-423dbba4e7e1'), description: 'Room-filling sound in a compact fabric-wrapped body.' },
  { id: 8,  name: 'Nord Leather Wallet',   price: 799,  category: 'Accessories', image: U('1627123424574-724758594e93'), description: 'Slim bi-fold with six card slots and a coin pocket.' },
  { id: 9,  name: 'Studio Bomber Jacket',  price: 3999, category: 'Fashion',     image: U('1551028719-00167b16eac5'), description: 'Soft lined shell with ribbed cuffs, made for layering.' },
  { id: 10, name: 'Terra Steel Bottle',    price: 449,  category: 'Lifestyle',   image: U('1602143407151-7111542de6e8'), description: 'Keeps drinks cold for 24 hours or hot for 12.' },
  { id: 11, name: 'Mono Minimal Watch',    price: 2999, category: 'Watches',     image: U('1524592094714-0f0654e20314'), description: 'Clean dial, mesh strap and a slim 8 mm profile.' },
  { id: 12, name: 'Arc Power Bank 10000',  price: 1199, category: 'Electronics', image: U('1609091839311-d5365f9ff1c5'), description: 'Pocket-size fast charger with two ports and a pocket-friendly shape.' }
];
const categories = ['All Products', 'Fashion', 'Watches', 'Electronics', 'Accessories', 'Lifestyle'];
const collections = [
  { title: 'Everyday Essentials', text: 'Bags, bottles and basics you reach for daily.', cat: 'Lifestyle', pid: 10 },
  { title: 'Modern Accessories',  text: 'Small pieces that finish an outfit.',            cat: 'Accessories', pid: 3 },
  { title: 'Tech Lifestyle',      text: 'Sound, power and light, simply designed.',       cat: 'Electronics', pid: 2 },
  { title: 'Trending Products',   text: 'What everyone is adding to their cart.',         cat: 'All Products', pid: 9 }
];

/* ---------- 2. STATE ---------- */
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
let cart = read('lumora_cart', {});          // { productId: quantity }
let wishlist = read('lumora_wish', []);      // [productId]
let activeCat = 'All Products', query = '';

const $ = s => document.querySelector(s);
const money = n => n.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
const byId = id => products.find(p => p.id === Number(id));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => innerWidth < 900;

/* Fallback artwork if a photo fails to load */
function fallback(img) {
  img.onerror = null;
  img.src = 'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><defs><linearGradient id="g"><stop stop-color="#E9E1FF"/><stop offset="1" stop-color="#B8A5F5"/></linearGradient></defs><rect width="10" height="10" fill="url(#g)"/><circle cx="5" cy="5" r="2" fill="#6875FF" opacity=".6"/></svg>`);
}
const imgTag = (p, extra = '') => `<img src="${p.image}" alt="${p.name}" loading="lazy" onerror="fallback(this)" ${extra}>`;

/* ---------- 3. PRODUCTS ---------- */
function productCard(p) {
  const wished = wishlist.includes(p.id);
  return `<article class="card" data-tilt>
    <div class="pic">${imgTag(p)}
      <button class="wish ${wished ? 'on' : ''}" data-wish="${p.id}" aria-label="Toggle wishlist"><i class="fa-${wished ? 'solid' : 'regular'} fa-heart"></i></button>
      <button class="quick" data-quick="${p.id}">Quick View</button>
    </div>
    <div class="info"><span class="cat">${p.category}</span><h3>${p.name}</h3>
      <div class="buy"><span class="price">${money(p.price)}</span><button class="add" data-add="${p.id}">Add to Cart</button></div>
    </div></article>`;
}
function renderProducts() {
  // filter by category, then by search text
  const list = products
    .filter(p => activeCat === 'All Products' || p.category === activeCat)
    .filter(p => p.name.toLowerCase().includes(query.toLowerCase()));
  $('#productGrid').innerHTML = list.map(productCard).join('');
  $('#emptyMsg').hidden = list.length > 0;
}
function renderStatic() {
  $('#filters').innerHTML = categories.map(c => `<button class="${c === activeCat ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('');
  $('#trendGrid').innerHTML = [1, 4, 9, 7].map(id => productCard(byId(id))).join('');
  $('#collGrid').innerHTML = collections.map(c => `<div class="coll reveal">${imgTag(byId(c.pid))}<div><h3>${c.title}</h3><p>${c.text}</p><button data-coll="${c.cat}">Explore</button></div></div>`).join('');
  $('#footCats').innerHTML = categories.slice(1).map(c => `<a href="#shop" data-coll="${c}">${c}</a>`).join('');
  document.querySelectorAll('[data-pid]').forEach(i => { const p = byId(i.dataset.pid); i.src = p.image; i.onerror = () => fallback(i); });
}

/* ---------- 4. CART ---------- */
function saveCart() { localStorage.setItem('lumora_cart', JSON.stringify(cart)); }

function addToCart(id, qty = 1) { cart[id] = (cart[id] || 0) + qty; saveCart(); renderCart(); bump('#cartBtn'); }

function changeQuantity(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) return removeItem(id);
  saveCart(); renderCart();
}
function removeItem(id) { delete cart[id]; saveCart(); renderCart(); }

function calculateTotals() {
  const items = Object.keys(cart).map(id => ({ product: byId(id), qty: cart[id] }));
  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.qty, 0);
  const delivery = subtotal === 0 ? 0 : subtotal >= 500 ? 0 : 40;   // free at ₹500+
  return { items, count, subtotal, delivery, total: subtotal + delivery };
}

function renderCart() {
  const t = calculateTotals();
  $('#cartCount').textContent = t.count;
  if (!t.items.length) {
    $('#cartItems').innerHTML = `<div class="blank"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#E9E1FF"/><path d="M30 40h40l-4 28H34z" fill="#B8A5F5"/><path d="M40 40c0-14 20-14 20 0" fill="none" stroke="#6875FF" stroke-width="4"/></svg><h4>Your cart is empty</h4><p>Pick something you like and it will show up here.</p></div>`;
  } else {
    $('#cartItems').innerHTML = t.items.map(({ product: p, qty }) => `<div class="line">${imgTag(p)}
      <div class="meta"><h4>${p.name}</h4><span>${money(p.price)}</span>
      <div class="qty"><button data-dec="${p.id}" aria-label="Decrease">−</button><span>${qty}</span><button data-inc="${p.id}" aria-label="Increase">+</button></div></div>
      <button class="rm" data-rm="${p.id}" aria-label="Remove ${p.name}"><i class="fa-solid fa-trash"></i></button></div>`).join('');
  }
  $('#cartFoot').innerHTML = `
    <div class="sum"><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
    <div class="sum"><span>Delivery</span><span>${t.items.length ? (t.delivery ? money(t.delivery) : 'Free') : '—'}</span></div>
    <div class="sum total"><span>Total</span><span>${money(t.total)}</span></div>
    <p class="note">${t.items.length && t.delivery ? `Add ${money(500 - t.subtotal)} more for free delivery.` : 'Free delivery on orders of ₹500 or above.'}</p>
    <button class="btn primary" id="checkoutBtn" ${t.items.length ? '' : 'disabled'}>Checkout</button>`;
}

/* ---------- 5. WISHLIST ---------- */
function toggleWish(id) {
  id = Number(id);
  wishlist = wishlist.includes(id) ? wishlist.filter(w => w !== id) : [...wishlist, id];
  localStorage.setItem('lumora_wish', JSON.stringify(wishlist));
  renderWish();
  // sync heart icons across every visible card
  document.querySelectorAll('[data-wish]').forEach(b => {
    const on = wishlist.includes(Number(b.dataset.wish));
    b.classList.toggle('on', on);
    b.firstElementChild.className = `fa-${on ? 'solid' : 'regular'} fa-heart`;
  });
}
function renderWish() {
  $('#wishCount').textContent = wishlist.length;
  $('#wishBtn').classList.toggle('on', wishlist.length > 0);
  $('#wishItems').innerHTML = wishlist.length ? wishlist.map(id => { const p = byId(id);
    return `<div class="line">${imgTag(p)}<div class="meta"><h4>${p.name}</h4><span>${money(p.price)}</span><br><button class="add" data-add="${p.id}" style="margin-top:6px">Add to Cart</button></div>
    <button class="rm" data-wish="${p.id}" aria-label="Remove from wishlist"><i class="fa-solid fa-xmark"></i></button></div>`; }).join('')
    : `<div class="blank"><h4>No saved products yet</h4><p>Tap the heart on any product to save it here.</p></div>`;
}

/* ---------- 6. DRAWERS & MODALS ---------- */
const overlay = $('#overlay');
function openDrawer(el) { closeAll(); el.classList.add('open'); overlay.classList.add('show'); document.body.style.overflow = 'hidden'; }
function openModal(el) { closeAll(); el.classList.add('show'); document.body.style.overflow = 'hidden'; }
function closeAll() {
  document.querySelectorAll('.drawer.open').forEach(d => d.classList.remove('open'));
  document.querySelectorAll('.modal.show').forEach(m => m.classList.remove('show'));
  overlay.classList.remove('show'); document.body.style.overflow = '';
}
function bump(sel) { const b = $(sel); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }

function quickView(id) {
  const p = byId(id); let q = 1;
  $('#quickBox').innerHTML = `<button class="icon-btn mclose" data-close aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
   <div class="qv">${imgTag(p)}<div class="txt"><span class="cat">${p.category}</span><h2>${p.name}</h2><div class="big">${money(p.price)}</div><p>${p.description}</p>
   <div class="qty"><button id="qMinus" aria-label="Decrease">−</button><span id="qNum">1</span><button id="qPlus" aria-label="Increase">+</button></div>
   <button class="btn primary" id="qAdd">Add to Cart</button></div></div>`;
  $('#qMinus').onclick = () => { q = Math.max(1, q - 1); $('#qNum').textContent = q; };
  $('#qPlus').onclick = () => { q = Math.min(20, q + 1); $('#qNum').textContent = q; };
  $('#qAdd').onclick = () => { addToCart(id, q); closeAll(); openDrawer($('#cartDrawer')); };
  openModal($('#quickModal'));
}

function openCheckout() {
  const t = calculateTotals(); if (!t.items.length) return;
  $('#checkoutBox').innerHTML = `<button class="icon-btn mclose" data-close aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
   <div class="co"><h2>Order summary</h2><span class="demo">Demo Checkout – No Real Payment Required</span>
   ${t.items.map(({ product: p, qty }) => `<div class="line">${imgTag(p)}<div class="meta"><h4>${p.name}</h4><span>Qty ${qty} × ${money(p.price)}</span></div><strong>${money(p.price * qty)}</strong></div>`).join('')}
   <div style="margin-top:14px"><div class="sum"><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
   <div class="sum"><span>Delivery</span><span>${t.delivery ? money(t.delivery) : 'Free'}</span></div>
   <div class="sum total"><span>Grand total</span><span>${money(t.total)}</span></div></div>
   <p class="note" style="margin:12px 0">This is a practice project. No card or bank details are collected.</p>
   <button class="btn primary" id="placeOrder" style="width:100%">Place Demo Order</button></div>`;
  $('#placeOrder').onclick = () => {
    const ref = 'LUM-' + Math.floor(100000 + Math.random() * 900000);
    cart = {}; saveCart(); renderCart();
    $('#checkoutBox').innerHTML = `<button class="icon-btn mclose" data-close aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
      <div class="done"><i class="fa-solid fa-circle-check"></i><h2 style="margin:14px 0 6px">Demo order placed</h2><p>Reference ${ref}. Thank you for trying LUMORA.</p><span class="demo" style="margin-top:16px">Demo only – nothing was charged</span><br><button class="btn primary" data-close>Continue shopping</button></div>`;
  };
  openModal($('#checkoutModal'));
}

/* ---------- 7. EVENTS (delegated) ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button, a, .modal, #overlay'); if (!t) return;
  const d = t.dataset || {};
  if (d.add) { addToCart(Number(d.add)); }
  else if (d.wish) toggleWish(d.wish);
  else if (d.quick) quickView(Number(d.quick));
  else if (d.inc) changeQuantity(Number(d.inc), 1);
  else if (d.dec) changeQuantity(Number(d.dec), -1);
  else if (d.rm) removeItem(Number(d.rm));
  else if (d.cat) { activeCat = d.cat; renderStatic_filters(); renderProducts(); }
  else if (d.coll) { activeCat = d.coll; renderStatic_filters(); renderProducts(); query = ''; $('#searchInput').value = ''; renderProducts(); location.hash = '#shop'; }
  else if (t.id === 'checkoutBtn') openCheckout();
  else if (t.hasAttribute('data-close') || t.id === 'overlay' || t.classList.contains('modal')) { if (t.classList.contains('modal') && e.target !== t) return; closeAll(); }
  else if (t.tagName === 'A' && $('#links').classList.contains('open')) $('#links').classList.remove('open');
});
function renderStatic_filters() { document.querySelectorAll('#filters button').forEach(b => b.classList.toggle('active', b.dataset.cat === activeCat)); }

$('#cartBtn').onclick = () => openDrawer($('#cartDrawer'));
$('#wishBtn').onclick = () => openDrawer($('#wishDrawer'));
$('#menuBtn').onclick = () => $('#links').classList.toggle('open');
$('#searchToggle').onclick = () => { location.hash = '#shop'; setTimeout(() => $('#searchInput').focus(), 600); };
$('#searchInput').addEventListener('input', e => { query = e.target.value.trim(); renderProducts(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });

$('#newsForm').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#newsEmail').value.trim(), msg = $('#newsMsg');
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  msg.textContent = ok ? 'Thanks! You are on the list (demo only, nothing is stored).' : 'Enter a valid email, like name@example.com.';
  if (ok) $('#newsEmail').value = '';
});

/* ---------- 8. MOTION ---------- */
const nav = $('#nav');
const layers = [...document.querySelectorAll('.float, .orb[data-depth], .ring[data-depth], .shape[data-depth]')];
let mx = 0, my = 0, ticking = false;

function frame() {
  ticking = false;
  const y = scrollY;
  nav.classList.toggle('scrolled', y > 40);
  if (reduceMotion || y > innerHeight * 1.5) return;
  const k = isMobile() ? 0.4 : 1;                 // lighter parallax on phones
  layers.forEach(el => {
    const speed = parseFloat(el.dataset.speed ?? el.dataset.depth) || 0;
    const isFloat = el.classList.contains('float');
    const sy = y * (isFloat ? speed : -speed) * k;           // different scroll speeds per layer
    const depth = isFloat ? parseFloat(el.dataset.depth) : speed * 100;
    const tx = isMobile() ? 0 : mx * depth, ty = isMobile() ? 0 : my * depth;   // mouse parallax
    el.style.transform = `translate3d(${tx}px, ${sy + ty}px, 0) rotateY(${mx * 6}deg) rotateX(${-my * 6}deg)`;
  });
}
const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', request, { passive: true });
addEventListener('resize', request);
$('#home').addEventListener('mousemove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; request(); });

// 3D tilt on product cards
document.addEventListener('mousemove', e => {
  if (reduceMotion || isMobile()) return;
  const c = e.target.closest('[data-tilt]');
  document.querySelectorAll('[data-tilt].tilting').forEach(x => { if (x !== c) { x.classList.remove('tilting'); x.style.transform = ''; } });
  if (!c) return;
  const r = c.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
  c.classList.add('tilting');
  c.style.transform = `rotateY(${px * 10}deg) rotateX(${-py * 10}deg) translateY(-6px)`;
});

// Scroll reveal with IntersectionObserver
const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .15 });

/* ---------- 9. INIT ---------- */
renderStatic(); renderProducts(); renderCart(); renderWish(); frame();
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

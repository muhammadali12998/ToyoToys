// Toyo Toys App
(function(){
  'use strict';

  // Utilities
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));
  const money = n => `₨${Number(n).toLocaleString('en-PK')}`;
  const storage = {
    get(key, fallback){ try{ return JSON.parse(localStorage.getItem(key)) ?? fallback }catch{ return fallback } },
    set(key, value){ localStorage.setItem(key, JSON.stringify(value)) }
  };

  // Sample Data
  const CATEGORIES = [
    { id:'all', name:'All' },
    { id:'cars', name:'Cars' },
    { id:'dolls', name:'Dolls' },
    { id:'puzzles', name:'Puzzles' },
    { id:'learning', name:'Learning' },
    { id:'outdoor', name:'Outdoor' }
  ];

  const PRODUCTS = [
    { id:'p1', title:'Remote Car', emoji:'🚗', brand:'MATTEL', price:2500, age:'5+', cat:'cars', summary:'Remote-controlled car with rechargeable battery.', detailsDoc:'docs/p1.doc', tags:['Battery','Remote'], popular:9 },
    { id:'p2', title:'Soft Teddy', emoji:'🧸', brand:'MATTEL', price:1800, age:'3+', cat:'dolls', summary:'Plush teddy bear, super soft and cuddly.', detailsDoc:'docs/p2.doc', tags:['Plush','Gift'], popular:10 },
    { id:'p3', title:'Word Puzzle', emoji:'🧩', brand:'Hasbro', price:1200, age:'5+', cat:'puzzles', summary:'100-piece word puzzle to boost vocabulary.', detailsDoc:'docs/p3.doc', tags:['Words','Learn'], popular:7 },
    { id:'p4', title:'Learning Tablet', emoji:'📱', brand:'Hasbro', price:4200, age:'8+', cat:'learning', summary:'ABC and numbers learning tablet with sounds.', detailsDoc:'docs/p4.doc', tags:['ABC','Numbers'], popular:8 },
    { id:'p5', title:'Scooter', emoji:'🛴', brand:'LEGO', price:5200, age:'8+', cat:'outdoor', summary:'Lightweight kids scooter for outdoor fun.', detailsDoc:'docs/p5.doc', tags:['Outdoor','Play'], popular:6 },
    { id:'p6', title:'Doll Set', emoji:'🪆', brand:'LEGO', price:3100, age:'5+', cat:'dolls', summary:'Complete doll set with accessories.', detailsDoc:'docs/p6.doc', tags:['Set','Doll'], popular:5 },
    { id:'p7', title:'Truck', emoji:'🚚', brand:'MATTEL', price:2200, age:'3+', cat:'cars', summary:'Durable toy truck for little drivers.', detailsDoc:'docs/p7.doc', tags:['Heavy','Drive'], popular:7 },
    { id:'p8', title:'Magnetic Blocks', emoji:'🧱', brand:'LEGO', price:2900, age:'5+', cat:'learning', summary:'STEM magnetic blocks for creative builds.', detailsDoc:'docs/p8.doc', tags:['Creative','STEM'], popular:9 },
    { id:'p9', title:'Football', emoji:'⚽', brand:'Hasbro', price:1500, age:'8+', cat:'outdoor', summary:'Kids size football for field practice.', detailsDoc:'docs/p9.doc', tags:['Sport','Field'], popular:6 },
    { id:'p10', title:'Jigsaw Puzzle 100pcs', emoji:'🧩', brand:'MATTEL', price:2000, age:'8+', cat:'puzzles', summary:'100-piece jigsaw puzzle to improve focus.', detailsDoc:'docs/p10.doc', tags:['Challenge','Focus'], popular:8 }
  ];

  // State
  let state = {
    cat:'all',
    brand:'',
    age:'',
    q:'',
    sort:'popular',
    cart: storage.get('toyo_cart', []),
    wishlist: storage.get('toyo_wishlist', []),
    feedback: storage.get('toyo_feedback', []),
    compare: [],
    // Lazy loading state
    currentPage: 1,
    itemsPerPage: 4, // Number of items to load at once
    isLoading: false,
    hasMore: true
  };

  // Elements
  const categoryChips = $('#categoryChips');
  const productGrid = $('#productGrid');
  const emptyState = $('#emptyState');
  const ageFilter = $('#ageFilter');
  const brandFilter = $('#brandFilter');
  const sortSelect = $('#sortSelect');
  const searchInput = $('#searchInput');
  const cartBtn = $('#cartBtn');
  const wishlistBtn = $('#wishlistBtn');
  const cartDrawer = $('#cartDrawer');
  const closeCart = $('#closeCart');
  const cartItems = $('#cartItems');
  const cartTotal = $('#cartTotal');
  const cartCount = $('#cartCount');
  const wishlistCount = $('#wishlistCount');
  const wishlistModal = $('#wishlistModal');
  const wishlistItems = $('#wishlistItems');
  const closeWishlist = $('#closeWishlist');

  // Responsive nav
  const menuToggle = $('#menuToggle');
  const mainNav = $('#mainNav');

  // Close cart when clicking on navigation links
  document.querySelectorAll('a[href]').forEach(link => {
    link.addEventListener('click', () => {
      closeCartFn();
    });
  });

  // Dialog helpers (fallback if showModal not supported)
  function openDialog(d){
    if(!d) return;
    
    // Close cart when opening any dialog
    closeCartFn();
    
    // Prevent body scrolling when dialog is open
    document.body.style.overflow = 'hidden';
    
    if(typeof d.showModal === 'function'){
      try { d.showModal(); }
      catch { d.setAttribute('open',''); d.classList.add('force-open'); }
    } else {
      d.setAttribute('open','');
      d.classList.add('force-open');
    }
  }
  function closeDialog(d){
    if(!d) return;
    if(typeof d.close === 'function'){
      try { d.close(); } catch { d.removeAttribute('open'); }
    } else {
      d.removeAttribute('open');
    }
    d.classList.remove('force-open');
    
    // Re-enable body scrolling if no more dialogs are open
    if (!document.querySelector('dialog[open]')) {
      document.body.style.overflow = '';
    }
    
    // Re-enable body scrolling if no more dialogs are open
    if (!document.querySelector('dialog[open]')) {
      document.body.style.overflow = '';
    }
  }

  const feedbackForm = $('#feedbackForm');
  const feedbackList = $('#feedbackList');
  const contactForm = $('#contactForm');
  const contactMsg = $('#contactMsg');

  $('#year').textContent = new Date().getFullYear();

  // Build category chips
  function renderCategories(){
    if(!categoryChips) return;
    categoryChips.innerHTML = '';
    CATEGORIES.forEach(c => {
      const el = document.createElement('button');
      el.className = 'chip' + (state.cat===c.id ? ' active' : '');
      el.textContent = c.name;
      el.addEventListener('click', ()=>{ state.cat = c.id; renderProducts(); setActiveChip(c.id); window.location.hash = '#products'; });
      el.setAttribute('data-id', c.id);
      categoryChips.appendChild(el);
    });
  }
  function setActiveChip(id){
    $$('.chip', categoryChips).forEach(ch => ch.classList.toggle('active', ch.getAttribute('data-id')===id));
  }

  // Build product cards
  function productCard(p){
    const saved = state.wishlist.includes(p.id);
    const checked = state.compare.includes(p.id);
    return `
      <article class="product card" data-id="${p.id}">
        <div class="img">${p.emoji}</div>
        <div class="info">
          <h3 class="title">${p.title}</h3>
          <div class="meta">
            <span class="price">${money(p.price)}</span>
            <span>${p.brand} • ${p.age}</span>
          </div>
          <div class="tags">${p.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div>
          <div class="summary">${p.summary}</div>
        </div>
        <div class="actions">
          <button class="btn primary add-cart">🛒 Add to Cart</button>
          <button class="btn ghost toggle-save">${saved?'✓ Saved':'❤ Save'}</button>
          <a class="btn small details-btn" href="${p.detailsDoc}" download>Details</a>
          <button class="btn small toggle-compare" aria-pressed="${checked}">${checked?'✓ Selected':'⇄ Compare'}</button>
        </div>
      </article>`
  }

  function applyFilters(items){
    let list = [...items];
    if(state.cat !== 'all') list = list.filter(p=>p.cat===state.cat);
    if(state.age) list = list.filter(p=>p.age===state.age);
    if(state.brand) list = list.filter(p=>p.brand===state.brand);
    if(state.q){
      const q = state.q.trim().toLowerCase();
      list = list.filter(p=> (p.title+" "+p.tags.join(' ')).toLowerCase().includes(q));
    }
    switch(state.sort){
      case 'price-asc': list.sort((a,b)=>a.price-b.price); break;
      case 'price-desc': list.sort((a,b)=>b.price-a.price); break;
      default: list.sort((a,b)=>b.popular-a.popular); break;
    }
    return list;
  }

  // Render products with lazy loading
  function renderProducts(append = false) {
    if(!productGrid) return;
    
    const list = applyFilters(PRODUCTS);
    
    // Show empty state if no products
    if(emptyState) emptyState.hidden = list.length > 0;
    
    // If not appending, reset the grid and page counter
    if (!append) {
      productGrid.innerHTML = '';
      state.currentPage = 1;
      state.hasMore = list.length > 0;
    }
    
    // Calculate items to show
    const startIndex = 0; // Always start from beginning when filtering/sorting
    const endIndex = Math.min(state.currentPage * state.itemsPerPage, list.length);
    const itemsToShow = list.slice(0, endIndex);
    
    // Render items
    productGrid.innerHTML = itemsToShow.map(productCard).join('');
    
    // Update loading state
    state.hasMore = endIndex < list.length;
    state.isLoading = false;
    
    bindProductEvents();
    
    // If we've reached the end, remove the scroll listener
    if (!state.hasMore) {
      window.removeEventListener('scroll', handleScroll);
    }
  }
  
  // Handle scroll for infinite loading
  function handleScroll() {
    if (state.isLoading || !state.hasMore) return;
    
    // Check if we've scrolled to the bottom
    const scrollPosition = window.innerHeight + window.scrollY;
    const pageHeight = document.documentElement.scrollHeight - 300; // 300px buffer
    
    if (scrollPosition >= pageHeight) {
      loadMoreProducts();
    }
  }
  
  // Load more products
  function loadMoreProducts() {
    if (state.isLoading || !state.hasMore) return;
    
    state.isLoading = true;
    state.currentPage++;
    
    // Small delay to show loading (can be removed if not needed)
    setTimeout(() => {
      renderProducts(true);
    }, 100);
  }

  function bindProductEvents(){
    if(!productGrid) return;
    $$('.add-cart', productGrid).forEach(btn=>{
      btn.addEventListener('click', e=>{
        const id = e.target.closest('.product').dataset.id;
        addToCart(id);
      })
    });
    $$('.toggle-save', productGrid).forEach(btn=>{
      btn.addEventListener('click', e=>{
        const id = e.target.closest('.product').dataset.id;
        toggleWishlist(id);
        renderProducts();
        updateCounts();
      })
    });
    $$('.toggle-compare', productGrid).forEach(btn=>{
      btn.addEventListener('click', e=>{
        const id = e.target.closest('.product').dataset.id;
        toggleCompare(id);
        renderProducts();
        updateCompareBar();
      })
    });
  }

  // Wishlist
  function toggleWishlist(id){
    const index = state.wishlist.indexOf(id);
    if (index > -1) {
      state.wishlist.splice(index, 1); // Remove from wishlist if already exists
    } else {
      state.wishlist.push(id); // Add to wishlist
    }
    persist('wishlist');
    updateCounts();
  }

  // Cart
  function addToCart(id){
    const item = state.cart.find(i=>i.id===id);
    if(item) item.qty++;
    else state.cart.push({ id, qty:1 });
    persist('cart');
    updateCounts();
    openCart();
    renderCart();
  }
  function changeQty(id, delta){
    const idx = state.cart.findIndex(i=>i.id===id);
    if(idx>-1){
      state.cart[idx].qty += delta;
      if(state.cart[idx].qty<=0) state.cart.splice(idx,1);
      persist('cart');
      updateCounts();
      renderCart();
    }
  }
  function removeFromCart(id){
    state.cart = state.cart.filter(i=>i.id!==id);
    persist('cart');
    updateCounts();
    renderCart();
  }
  function renderCart(){
    // Drop any cart items that no longer map to a product
    state.cart = state.cart.filter(ci=> PRODUCTS.some(p=>p.id===ci.id));
    if(state.cart.length===0){
      cartItems.innerHTML = '<div class="empty">Your cart is empty</div>';
      cartTotal.textContent = money(0);
      return;
    }
    cartItems.innerHTML = state.cart.map(ci=>{
      const p = PRODUCTS.find(x=>x.id===ci.id);
      if(!p) return '';
      return `
        <div class="cart-item">
          <div class="thumb">${p.emoji}</div>
          <div>
            <div><strong>${p.title}</strong></div>
            <div class="price">${money(p.price)} × ${ci.qty}</div>
          </div>
          <div class="qty">
            <button data-id="${p.id}" class="dec">−</button>
            <strong>${ci.qty}</strong>
            <button data-id="${p.id}" class="inc">+</button>
            <button data-id="${p.id}" class="remove" title="Remove">✕</button>
          </div>
        </div>`
    }).join('');
    const total = state.cart.reduce((sum,ci)=>{
      const p = PRODUCTS.find(x=>x.id===ci.id); return p ? sum + p.price*ci.qty : sum; },0);
    cartTotal.textContent = money(total);

  }
  function renderWishlist(){
    // Clean wishlist from missing products
    state.wishlist = state.wishlist.filter(id=> PRODUCTS.some(p=>p.id===id));
    if(state.wishlist.length===0){
      wishlistItems.innerHTML = '<div class="empty">No saved items</div>';
      return;
    }
    wishlistItems.innerHTML = state.wishlist.map(id=>{
      const p = PRODUCTS.find(x=>x.id===id);
      if(!p) return '';
      return `
        <div class="cart-item">
          <div class="thumb">${p.emoji}</div>
          <div>
            <div><strong>${p.title}</strong></div>
            <div class="price">${money(p.price)} • ${p.age}</div>
          </div>
          <div class="qty">
            <button class="btn small" data-id="${p.id}" data-act="add">🛒</button>
            <button class="btn small" data-id="${p.id}" data-act="unsave">✕</button>
          </div>
        </div>`
    }).join('');

    $$("[data-act='add']", wishlistItems).forEach(b=> b.addEventListener('click', e=>{
      addToCart(e.target.dataset.id);
    }));
    $$("[data-act='unsave']", wishlistItems).forEach(b=> b.addEventListener('click', e=>{
      toggleWishlist(e.target.dataset.id); updateCounts(); renderProducts(); renderWishlist();
    }));
  }

  function updateCounts(){
    const count = state.cart.reduce((s,i)=>s+i.qty,0);
    cartCount.textContent = count;
    wishlistCount.textContent = state.wishlist.length;
  }

  // Compare
  const compareBar = $('#compareBar');
  const compareCount = $('#compareCount');
  const compareBtn = $('#compareBtn');
  const clearCompare = $('#clearCompare');
  const compareModal = $('#compareModal');
  const compareBody = $('#compareBody');

  function toggleCompare(id){
    if(!PRODUCTS.some(p=>p.id===id)) return;
    const i = state.compare.indexOf(id);
    if(i>-1) state.compare.splice(i,1); else state.compare.push(id);
  }
  function updateCompareBar(){
    if(!compareBar || !compareCount) return;
    const n = state.compare.length;
    compareCount.textContent = n;
    compareBar.hidden = n < 2; // show when at least 2 selected
  }
  function renderCompare(){
    const items = state.compare.map(id=> PRODUCTS.find(p=>p.id===id)).filter(Boolean);
    if(items.length<2){ compareBody.innerHTML = '<div class="empty">Select at least two products to compare</div>'; return; }
    const rows = items.map(p=>`
      <tr>
        <td>${p.emoji} ${p.title}</td>
        <td>${p.brand}</td>
        <td>${p.age}</td>
        <td>${money(p.price)}</td>
        <td>${p.tags.join(', ')}</td>
      </tr>`).join('');
    compareBody.innerHTML = `
      <div class="card" style="overflow:auto">
        <table style="width:100%;border-collapse:collapse">
          <thead>
            <tr style="text-align:left">
              <th style="padding:8px;border-bottom:1px solid rgba(255,255,255,.08)">Product</th>
              <th style="padding:8px;border-bottom:1px solid rgba(255,255,255,.08)">Brand</th>
              <th style="padding:8px;border-bottom:1px solid rgba(255,255,255,.08)">Age</th>
              <th style="padding:8px;border-bottom:1px solid rgba(255,255,255,.08)">Price</th>
              <th style="padding:8px;border-bottom:1px solid rgba(255,255,255,.08)">Tags</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>`;
  }
  function persist(what){
    if(what==='cart' || !what) storage.set('toyo_cart', state.cart);
    if(what==='wishlist' || !what) storage.set('toyo_wishlist', state.wishlist);
    if(what==='feedback' || !what) storage.set('toyo_feedback', state.feedback);
  }

  // Filters & Search
  ageFilter && ageFilter.addEventListener('change', ()=>{ state.age = ageFilter.value; renderProducts(); });
  brandFilter && brandFilter.addEventListener('change', ()=>{ state.brand = brandFilter.value; renderProducts(); });
  sortSelect && sortSelect.addEventListener('change', ()=>{ state.sort = sortSelect.value; renderProducts(); });
  let t; searchInput && searchInput.addEventListener('input', ()=>{ clearTimeout(t); t=setTimeout(()=>{ state.q = searchInput.value; renderProducts(); }, 200); });

  // Cart functions
  function openCart(){
    // Close other modals if open
    closeDialog(wishlistModal);
    document.querySelectorAll('dialog[open]').forEach(d => d !== cartDrawer && closeDialog(d));
    
    cartDrawer.classList.add('open');
    cartDrawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Prevent scrolling when cart is open
  }

  function closeCartFn(){
    cartDrawer.classList.remove('open');
    cartDrawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; // Re-enable scrolling
  }

  // Close cart when clicking outside
  document.addEventListener('click', (e) => {
    if (cartDrawer.classList.contains('open') && 
        !cartDrawer.contains(e.target) && 
        e.target !== cartBtn && 
        !cartBtn.contains(e.target)) {
      closeCartFn();
    }
  });

  // Close cart when clicking on navigation links
  document.querySelectorAll('a[href]').forEach(link => {
    link.addEventListener('click', () => {
      closeCartFn();
    });
  });

  // Cart & Wishlist UI events
  cartBtn && cartBtn.addEventListener('click', (e)=>{ 
    e.stopPropagation();
    if (cartDrawer.classList.contains('open')) {
      closeCartFn();
    } else {
      openCart(); 
      renderCart(); 
    }
  });

  // Cart item event delegation
  cartItems && cartItems.addEventListener('click', (e) => {
    const target = e.target.closest('button');
    if (!target) return;
    
    // Prevent the click from bubbling up to document
    e.stopPropagation();
    
    const id = target.dataset.id;
    if (!id) return;
    
    if (target.classList.contains('inc')) {
      changeQty(id, 1);
    } else if (target.classList.contains('dec')) {
      changeQty(id, -1);
    } else if (target.classList.contains('remove')) {
      removeFromCart(id);
    }
  });
  closeCart && closeCart.addEventListener('click', closeCartFn);
  wishlistBtn && wishlistBtn.addEventListener('click', (e)=>{ 
    e.stopPropagation();
    closeCartFn();
    renderWishlist(); 
    openDialog(wishlistModal); 
  });
  closeWishlist && closeWishlist.addEventListener('click', (e)=> {
    e.stopPropagation();
    closeDialog(wishlistModal);
  });
  compareBtn && compareBtn.addEventListener('click', ()=>{ renderCompare(); compareModal && compareModal.showModal && compareModal.showModal(); });
  clearCompare && clearCompare.addEventListener('click', ()=>{ state.compare = []; updateCompareBar(); renderProducts(); });

  // Delegated fallback for wishlist button
  document.addEventListener('click', (e)=>{
    const btn = e.target.closest && e.target.closest('#wishlistBtn');
    if(btn){
      renderWishlist();
      openDialog(wishlistModal);
    }
  });

  // Mobile menu toggle
  if(menuToggle && mainNav){
    menuToggle.addEventListener('click', ()=>{
      const open = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    // Close menu after clicking a link (mobile)
    mainNav.addEventListener('click', (e)=>{
      if(e.target.tagName === 'A' && mainNav.classList.contains('open')){
        mainNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded','false');
      }
    });
  }

  // Feedback
  function renderFeedback(){
    if(!feedbackList) return;
    feedbackList.innerHTML = state.feedback.map(f=>{
      return `
        <div class="feedback">
          <div class="avatar">🙂</div>
          <div>
            <div class="name">${f.name}</div>
            <div>${f.comment}</div>
          </div>
          <div class="stars">${'⭐'.repeat(f.rating)}</div>
        </div>`
    }).join('');
  }
  feedbackForm && feedbackForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const fd = new FormData(feedbackForm);
    const rating = Number(fd.get('rating') || 5);
    const name = (fd.get('name')||'Guest').toString().slice(0,40);
    const comment = (fd.get('comment')||'').toString().slice(0,200);
    if(!comment.trim()) return;
    state.feedback.unshift({ rating, name, comment, ts:Date.now() });
    persist('feedback');
    feedbackForm.reset();
    renderFeedback();
  });

  // Contact
  contactForm && contactForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const fd = new FormData(contactForm);
    const email = fd.get('email');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){
      contactMsg.textContent = 'Please enter a valid email address';
      return;
    }
    contactMsg.textContent = 'Thanks! Your message has been received. We will get back to you soon.';
    setTimeout(()=> contactMsg.textContent = '', 4000);
    contactForm.reset();
  });

  // Reveal on scroll
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('visible'); io.unobserve(en.target); } });
  },{ threshold:.15 });
  $$('.reveal').forEach(el=> io.observe(el));

  // Init
  // Ensure cart is closed on start
  if(cartDrawer){
    cartDrawer.classList.remove('open');
    cartDrawer.setAttribute('aria-hidden','true');
  }

  // Initial render
  renderCategories();
  renderProducts();
  renderCart();
  updateCounts();
  renderFeedback();
  updateCompareBar();
  
  // Add scroll event listener for infinite loading
  window.addEventListener('scroll', handleScroll);
  
  // Re-attach scroll handler when filters change
  const filterElements = [ageFilter, brandFilter, sortSelect, searchInput, categoryChips];
  filterElements.forEach(el => {
    if (el) {
      el.addEventListener('change', () => {
        // Re-attach scroll handler when filters change
        window.addEventListener('scroll', handleScroll);
      });
    }
  });
})();

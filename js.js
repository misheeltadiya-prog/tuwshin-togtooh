let currentUser = null;
let cart = [];
let menuData = null;
let currentLang = 'mn'; // Default language

// Translations for menu items
const translations = {
  en: {
    categories: {
      'Ундаа': 'Drinks',
      'Үндсэн хоол': 'Main Dishes',
      'Амттан': 'Desserts'
    },
    items: {
      'Айраг': 'Airag',
      'Шинэхэн сүүн айраг': 'Fresh fermented mare milk',
      'Сүүтэй цай': 'Milk Tea',
      'Уламжлалт монгол цай': 'Traditional Mongolian tea',
      'Кока кола': 'Coca Cola',
      '350мл': '350ml',
      'Кофе': 'Coffee',
      'Халуун кофе': 'Hot coffee',
      'Хуушуур': 'Huushuur',
      'Махтай том хуушуур, 3ш': 'Deep fried meat pastries, 3pcs',
      'Бууз': 'Buuz',
      'Уураар жигнэсэн бууз, 6ш': 'Steamed dumplings, 6pcs',
      'Цуйван': 'Tsuivan',
      'Мах, ногоотой цуйван': 'Noodles with meat and vegetables',
      'Бансаар шөл': 'Bantan Soup',
      'Өегтэй махан шөл': 'Meat soup with noodles',
      'Бөөрөнцөг': 'Boortsog',
      'Шинэхэн шарсан бөөрөнцөг': 'Freshly fried pastry',
      'Өрмөц боов': 'Uurmuts Cake',
      'Гэрийн өрмөц боов': 'Homemade layered cake',
      'Ааруул': 'Aaruul',
      'Хатаасан ааруул': 'Dried cheese curds'
    },
    addToCart: 'Add to Cart',
    addedToCart: '✓ Added'
  }
};

// DOM Elements
const loginModal = document.getElementById('login-modal');
const loginBtn = document.getElementById('login-btn');
const submitLogin = document.getElementById('submit-login');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const errorMsg = document.getElementById('error-msg');
const authSection = document.getElementById('auth-section');
const userGreeting = document.getElementById('user-greeting');
const usernameDisplay = document.getElementById('username-display');
const logoutBtn = document.getElementById('logout-btn');
const menuContainer = document.getElementById('menu-container');
const loading = document.getElementById('loading');
const categoryNav = document.getElementById('category-nav');

const cartSection = document.getElementById('cart-section');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');

const checkoutModal = document.getElementById('checkout-modal');
const checkoutItems = document.getElementById('checkout-items');
const finalTotal = document.getElementById('final-total');
const submitOrder = document.getElementById('submit-order');
const customerName = document.getElementById('customer-name');
const customerPhone = document.getElementById('customer-phone');
const customerAddress = document.getElementById('customer-address');

const qpayModal = document.getElementById('qpay-modal');

// Theme Toggle
const themeToggle = document.getElementById('theme-toggle');
themeToggle.onclick = () => {
  document.body.classList.toggle('dark-mode');
  localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
};

// Load saved theme
if (localStorage.getItem('darkMode') === 'true') {
  document.body.classList.add('dark-mode');
}

// Language Toggle
const langToggle = document.getElementById('lang-toggle');
langToggle.onclick = () => {
  currentLang = currentLang === 'mn' ? 'en' : 'mn';
  langToggle.querySelector('.lang-text').textContent = currentLang === 'mn' ? 'EN' : 'MN';
  updateLanguage();
  localStorage.setItem('language', currentLang);
};

// Load saved language
const savedLang = localStorage.getItem('language');
if (savedLang) {
  currentLang = savedLang;
  langToggle.querySelector('.lang-text').textContent = currentLang === 'mn' ? 'EN' : 'MN';
  updateLanguage();
}

// Update all text content based on language
function updateLanguage() {
  // Update all elements with data-mn and data-en attributes
  document.querySelectorAll('[data-mn][data-en]').forEach(el => {
    const mnText = el.getAttribute('data-mn');
    const enText = el.getAttribute('data-en');
    
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      // Handle placeholders
      const mnPlaceholder = el.getAttribute('data-mn-placeholder');
      const enPlaceholder = el.getAttribute('data-en-placeholder');
      if (mnPlaceholder && enPlaceholder) {
        el.placeholder = currentLang === 'mn' ? mnPlaceholder : enPlaceholder;
      }
    } else {
      el.textContent = currentLang === 'mn' ? mnText : enText;
    }
  });
  
  // Update cart and checkout totals with prefix
  updateCartTotalText();
  
  // Re-render menu if loaded
  if (menuData && currentUser) {
    renderMenu(menuData);
  }
}

// Login Modal
loginBtn.onclick = () => {
  loginModal.style.display = 'flex';
  setTimeout(() => loginModal.querySelector('.modal-content').style.animation = 'modalSlideIn 0.4s ease', 10);
};

// Logout
logoutBtn.onclick = () => {
  currentUser = null;
  authSection.style.display = 'block';
  userGreeting.style.display = 'none';
  cart = [];
  updateCart();
  cartSection.style.display = 'none';
  categoryNav.style.display = 'none';
  
  const promptTitle = currentLang === 'mn' ? 'Меню үзэхийн тулд нэвтрэнэ үү' : 'Please login to view the menu';
  const promptText = currentLang === 'mn' ? 'Та нэвтэрснээр бидний бүх хоолны цэсийг үзэх боломжтой' : 'Once logged in, you can view our full menu';
  
  menuContainer.innerHTML = `
    <div class="login-prompt">
      <div class="prompt-icon">🔐</div>
      <h3 data-mn="Меню үзэхийн тулд нэвтрэнэ үү" data-en="Please login to view the menu">${promptTitle}</h3>
      <p data-mn="Та нэвтэрснээр бидний бүх хоолны цэсийг үзэх боломжтой" data-en="Once logged in, you can view our full menu">${promptText}</p>
    </div>
  `;
};

// Close modals on backdrop click
window.onclick = (event) => {
  if (event.target.classList.contains('modal-backdrop')) {
    loginModal.style.display = 'none';
    checkoutModal.style.display = 'none';
    qpayModal.style.display = 'none';
  }
};

// Smooth scroll for navigation
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// Load users and handle login
fetch('users.json')
  .then(res => res.json())
  .then(data => {
    const users = data.users;
    
    submitLogin.onclick = () => {
      const username = usernameInput.value.trim();
      const password = passwordInput.value;
      const user = users.find(u => u.username === username && u.password === password);
      
      if (user) {
        currentUser = user;
        loginModal.style.display = 'none';
        authSection.style.display = 'none';
        userGreeting.style.display = 'flex';
        usernameDisplay.textContent = user.name;
        errorMsg.textContent = '';
        usernameInput.value = '';
        passwordInput.value = '';
        loadMenu();
      } else {
        errorMsg.textContent = currentLang === 'mn' ? 'Нэвтрэх нэр эсвэл нууц үг буруу байна' : 'Invalid username or password';
      }
    };
  })
  .catch(err => console.error('Users load error:', err));

// Load menu
function loadMenu() {
  loading.style.display = 'block';
  menuContainer.innerHTML = '';
  
  fetch('json.json')
    .then(res => res.json())
    .then(data => {
      loading.style.display = 'none';
      menuData = data;
      renderMenu(data);
      cartSection.style.display = 'block';
      categoryNav.style.display = 'flex';
      setupCategoryNavigation();
    })
    .catch(err => {
      loading.style.display = 'none';
      console.error('Menu load error:', err);
    });
}

// Setup category navigation
function setupCategoryNavigation() {
  const categoryButtons = document.querySelectorAll('.cat-btn');
  
  categoryButtons.forEach(btn => {
    btn.onclick = () => {
      const categoryName = btn.dataset.category;
      const categoryElement = document.querySelector(`.category[data-category="${categoryName}"]`);
      
      if (categoryElement) {
        // Update active state
        categoryButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Smooth scroll
        const offset = 100;
        const elementPosition = categoryElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - offset;
        
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    };
  });
  
  // Set first category as active
  if (categoryButtons.length > 0) {
    categoryButtons[0].classList.add('active');
  }
}

// Render menu
function renderMenu(menuData) {
  menuContainer.innerHTML = '';
  
  menuData.categories.forEach((category, catIndex) => {
    const catDiv = document.createElement('div');
    catDiv.className = 'category';
    catDiv.setAttribute('data-category', category.name);
    catDiv.style.animationDelay = `${catIndex * 0.1}s`;
    
    const h2 = document.createElement('h2');
    const categoryName = currentLang === 'en' && translations.en.categories[category.name] 
      ? translations.en.categories[category.name] 
      : category.name;
    h2.textContent = categoryName;
    catDiv.appendChild(h2);

    const itemsDiv = document.createElement('div');
    itemsDiv.className = 'items';

    category.items.forEach((item, index) => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'item';
      itemDiv.style.animationDelay = `${(catIndex * 0.1) + (index * 0.05)}s`;
      
      const itemName = currentLang === 'en' && translations.en.items[item.name] 
        ? translations.en.items[item.name] 
        : item.name;
      
      const itemDesc = currentLang === 'en' && translations.en.items[item.description] 
        ? translations.en.items[item.description] 
        : item.description;
      
      const addBtnText = currentLang === 'en' ? '🛒 ' + translations.en.addToCart : '🛒 Сагсанд нэмэх';
      
      itemDiv.innerHTML = `
        <h3>${itemName}</h3>
        <p>${itemDesc || ''}</p>
        <span class="price">${item.price.toLocaleString()} ₮</span>
        <button class="add-to-cart-btn" data-index="${index}" data-category="${category.name}">
          ${addBtnText}
        </button>
      `;
      itemsDiv.appendChild(itemDiv);
    });

    catDiv.appendChild(itemsDiv);
    menuContainer.appendChild(catDiv);
  });

  // Add to cart buttons
  document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.onclick = () => {
      const catName = btn.dataset.category;
      const itemIndex = parseInt(btn.dataset.index);
      const category = menuData.categories.find(c => c.name === catName);
      const item = category.items[itemIndex];
      addToCart(item);
      
      // Visual feedback
      const addedText = currentLang === 'en' ? translations.en.addedToCart : '✓ Нэмэгдлээ';
      btn.textContent = addedText;
      btn.style.background = 'linear-gradient(135deg, #27ae60 0%, #229954 100%)';
      setTimeout(() => {
        const addBtnText = currentLang === 'en' ? '🛒 ' + translations.en.addToCart : '🛒 Сагсанд нэмэх';
        btn.innerHTML = addBtnText;
        btn.style.background = '';
      }, 1000);
    };
  });
}

// Add to cart
function addToCart(item) {
  const existing = cart.find(c => c.name === item.name);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...item, quantity: 1 });
  }
  updateCart();
  
  // Animate cart
  cartSection.style.animation = 'none';
  setTimeout(() => {
    cartSection.style.animation = 'slideInRight 0.5s ease';
  }, 10);
}

// Update cart total text
function updateCartTotalText() {
  const prefix = currentLang === 'mn' ? 'Нийт: ' : 'Total: ';
  const currentTotal = cartTotal.textContent.match(/[\d,]+\s*₮/);
  if (currentTotal) {
    cartTotal.textContent = prefix + currentTotal[0];
  }
  
  // Update final total
  const finalPrefix = currentLang === 'mn' ? 'Нийт дүн: ' : 'Total: ';
  const currentFinalTotal = finalTotal.textContent.match(/[\d,]+\s*₮/);
  if (currentFinalTotal) {
    finalTotal.textContent = finalPrefix + currentFinalTotal[0];
  }
  
  // Update qpay amount
  const qpayAmount = document.getElementById('qpay-amount');
  const currentQpayAmount = qpayAmount.textContent.match(/[\d,]+\s*₮/);
  if (currentQpayAmount) {
    qpayAmount.textContent = finalPrefix + currentQpayAmount[0];
  }
}

// Update cart
function updateCart() {
  cartItems.innerHTML = '';
  let total = 0;
  
  cart.forEach((item, i) => {
    total += item.price * item.quantity;
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <span>${item.name} × ${item.quantity}</span>
      <span>${(item.price * item.quantity).toLocaleString()} ₮</span>
      <button onclick="removeFromCart(${i})">✕</button>
    `;
    cartItems.appendChild(div);
  });
  
  const prefix = currentLang === 'mn' ? 'Нийт: ' : 'Total: ';
  cartTotal.textContent = `${prefix}${total.toLocaleString()} ₮`;
}

// Remove from cart
window.removeFromCart = (index) => {
  cart.splice(index, 1);
  updateCart();
};

// Checkout
checkoutBtn.onclick = () => {
  if (cart.length === 0) {
    const emptyMsg = currentLang === 'mn' ? 'Сагс хоосон байна!' : 'Cart is empty!';
    alert(emptyMsg);
    return;
  }
  
  checkoutItems.innerHTML = '';
  let total = 0;
  
  cart.forEach(item => {
    total += item.price * item.quantity;
    const div = document.createElement('div');
    div.style = 'display:flex; justify-content:space-between; padding:12px 0; border-bottom:1px solid var(--border); font-size:1.1rem;';
    div.innerHTML = `
      <span>${item.name} × ${item.quantity}</span>
      <span>${(item.price * item.quantity).toLocaleString()} ₮</span>
    `;
    checkoutItems.appendChild(div);
  });
  
  const prefix = currentLang === 'mn' ? 'Нийт дүн: ' : 'Total: ';
  finalTotal.textContent = `${prefix}${total.toLocaleString()} ₮`;
  checkoutModal.style.display = 'flex';
};

// Submit order
submitOrder.onclick = () => {
  const fillMsg = currentLang === 'mn' ? 'Бүх талбарыг бөглөнө үү!' : 'Please fill all fields!';
  const emptyMsg = currentLang === 'mn' ? 'Сагс хоосон байна!' : 'Cart is empty!';
  
  if (!customerName.value || !customerPhone.value || !customerAddress.value) {
    alert(fillMsg);
    return;
  }

  if (cart.length === 0) {
    alert(emptyMsg);
    return;
  }

  let total = 0;
  cart.forEach(item => {
    total += item.price * item.quantity;
  });

  const prefix = currentLang === 'mn' ? 'Нийт дүн: ' : 'Total: ';
  document.getElementById('qpay-amount').textContent = `${prefix}${total.toLocaleString()} ₮`;
  
  const qrMsg = currentLang === 'mn' 
    ? 'Бодит интеграцид энд QPay-с авсан QR зураг харагдана'
    : 'In real integration, QPay QR code will appear here';
  const scanMsg = currentLang === 'mn' 
    ? 'Хаан Банк, QPay апп-аар уншуулна уу!'
    : 'Scan with Khan Bank or QPay app!';
    
  document.getElementById('qpay-qr').innerHTML = `
    <div class="qr-placeholder">
      <strong>QR КОД ЖИШЭЭ</strong><br>
      <p style="font-size:1rem; color:var(--text-muted); margin-top:1rem;">
        ${qrMsg}
      </p>
      <p style="margin-top:1rem; font-size:0.9rem;">${scanMsg}</p>
    </div>
  `;
  
  checkoutModal.style.display = 'none';
  qpayModal.style.display = 'flex';
};

// Simulate payment
document.getElementById('simulate-payment').onclick = () => {
  const orderDetails = currentLang === 'mn' 
    ? `Амжилттай төлөгдлөө! 🎉\n\n📋 Захиалгын дэлгэрэнгүй:\n👤 Нэр: ${customerName.value}\n📞 Утас: ${customerPhone.value}\n📍 Хаяг: ${customerAddress.value}\n💰 ${document.getElementById('qpay-amount').textContent}\n\nТаны захиалгыг удахгүй хүргэх болно!`
    : `Payment successful! 🎉\n\n📋 Order Details:\n👤 Name: ${customerName.value}\n📞 Phone: ${customerPhone.value}\n📍 Address: ${customerAddress.value}\n💰 ${document.getElementById('qpay-amount').textContent}\n\nYour order will be delivered soon!`;
  
  alert(orderDetails);
  
  // Reset
  cart = [];
  updateCart();
  cartSection.style.display = 'none';
  qpayModal.style.display = 'none';
  customerName.value = '';
  customerPhone.value = '';
  customerAddress.value = '';
  
  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// Scroll animations
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

// Observe elements for animation on scroll
document.addEventListener('DOMContentLoaded', () => {
  const animatedElements = document.querySelectorAll('.category, .item, .contact-card');
  animatedElements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'all 0.6s ease';
    observer.observe(el);
  });
});
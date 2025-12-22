let currentUser = null;
let cart = []; // Сагсны массив

// DOM элементүүд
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

// Нэвтрэх хэсэг
loginBtn.onclick = () => { loginModal.style.display = 'flex'; };
logoutBtn.onclick = () => {
  currentUser = null;
  authSection.style.display = 'block';
  userGreeting.style.display = 'none';
  cart = [];
  updateCart();
  cartSection.style.display = 'none';
  menuContainer.innerHTML = '<p style="color: #7f8c8d; font-size: 18px;">Меню үзэхийн тулд <strong>Нэвтрэх</strong> товчийг дарж нэвтрэнэ үү.</p>';
};
window.onclick = (event) => {
  if (event.target === loginModal) loginModal.style.display = 'none';
  if (event.target === checkoutModal) checkoutModal.style.display = 'none';
};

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
        userGreeting.style.display = 'block';
        usernameDisplay.textContent = user.name;
        errorMsg.textContent = '';
        usernameInput.value = ''; passwordInput.value = '';
        loadMenu();
      } else {
        errorMsg.textContent = 'newtreh ner eswel nuuts vg buruu baina';
      }
    };
  });

// Меню ачаалах
function loadMenu() {
  loading.style.display = 'block';
  fetch('json.json')
    .then(res => res.json())
    .then(data => {
      loading.style.display = 'none';
      renderMenu(data);
      cartSection.style.display = 'block'; // Нэвтэрвэл сагс харагдана
    });
}

function renderMenu(menuData) {
  menuContainer.innerHTML = '';
  menuData.categories.forEach(category => {
    const catDiv = document.createElement('div');
    catDiv.className = 'category';
    const h2 = document.createElement('h2');
    h2.textContent = category.name;
    catDiv.appendChild(h2);

    const itemsDiv = document.createElement('div');
    itemsDiv.className = 'items';

    category.items.forEach((item, index) => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'item';
      itemDiv.innerHTML = `
        <h3>${item.name}</h3>
        <p>${item.description || ''}</p>
        <p class="price">${item.price.toLocaleString()} ₮</p>
        <button class="add-to-cart-btn" data-index="${index}" data-category="${category.name}">Сагсанд нэмэх</button>
      `;
      itemsDiv.appendChild(itemDiv);
    });

    catDiv.appendChild(itemsDiv);
    menuContainer.appendChild(catDiv);
  });

  // Сагсанд нэмэх товч дээр listener нэмэх
  document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.onclick = () => {
      const catName = btn.dataset.category;
      const itemIndex = parseInt(btn.dataset.index);
      const category = menuData.categories.find(c => c.name === catName);
      const item = category.items[itemIndex];
      addToCart(item);
    };
  });
}

// Сагсанд нэмэх
function addToCart(item) {
  const existing = cart.find(c => c.name === item.name);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...item, quantity: 1 });
  }
  updateCart();
}

// Сагс шинэчлэх
function updateCart() {
  cartItems.innerHTML = '';
  let total = 0;
  cart.forEach((item, i) => {
    total += item.price * item.quantity;
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <span>${item.name} x ${item.quantity}</span>
      <span>${(item.price * item.quantity).toLocaleString()} ₮</span>
      <button onclick="removeFromCart(${i})">Устгах</button>
    `;
    cartItems.appendChild(div);
  });
  cartTotal.textContent = `Нийт: ${total.toLocaleString()} ₮`;
}

// Сагсаас устгах (global функц)
window.removeFromCart = (index) => {
  cart.splice(index, 1);
  updateCart();
};

// Төлбөр төлөх
checkoutBtn.onclick = () => {
  if (cart.length === 0) {
    alert('Сагс хоосон байна!');
    return;
  }
  // Захиалгын дэлгэрэнгүй
  checkoutItems.innerHTML = '';
  let total = 0;
  cart.forEach(item => {
    total += item.price * item.quantity;
    const div = document.createElement('div');
    div.style = 'display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid #eee;';
    div.innerHTML = `<span>${item.name} x ${item.quantity}</span><span>${(item.price * item.quantity).toLocaleString()} ₮</span>`;
    checkoutItems.appendChild(div);
  });
  finalTotal.textContent = `Нийт дүн: ${total.toLocaleString()} ₮`;
  checkoutModal.style.display = 'flex';
};

// Захиалга өгөх → QPay QR харуулах
submitOrder.onclick = () => {
  if (!customerName.value || !customerPhone.value || !customerAddress.value) {
    alert('Бүх талбарыг бөглөнө үү!');
    return;
  }

  if (cart.length === 0) {
    alert('Сагс хоосон байна!');
    return;
  }

  // Нийт дүнг тооцоолох
  let total = 0;
  cart.forEach(item => {
    total += item.price * item.quantity;
  });

  // QR modal харуулах
  document.getElementById('qpay-amount').textContent = `Нийт дүн: ${total.toLocaleString()} ₮`;
  // Бодит QR энд canvas эсвэл img-ээр үүсгэж болно (одоо симуляци)
  document.getElementById('qpay-qr').innerHTML = `
    <strong>QR КОД ЖИШЭЭ</strong><br>
    <p style="font-size:14px; color:#888;">(Бодит интеграцид энд QPay-с авсан QR зураг харагдана)</p>
    <p>Хаан Банк, QPay апп-аар уншуулаад төлнө үү!</p>
  `;
  checkoutModal.style.display = 'none';
  document.getElementById('qpay-modal').style.display = 'flex';
};

// Төлбөр төлөгдсөн симуляци
document.getElementById('simulate-payment').onclick = () => {
  alert(`Амжилттай төлөгдлөө! 🚀\n\nЗахиалгын дэлгэрэнгүй:\nНэр: ${customerName.value}\nУтас: ${customerPhone.value}\nХаяг: ${customerAddress.value}\nНийт: ${document.getElementById('qpay-amount').textContent}`);
  
  // Сагсыг цэвэрлэх
  cart = [];
  updateCart();
  cartSection.style.display = 'none';
  
  // Бүх modal хаах
  document.getElementById('qpay-modal').style.display = 'none';
  customerName.value = ''; 
  customerPhone.value = ''; 
  customerAddress.value = '';
};
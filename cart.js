let cart = [];
let unavailableItems = [];

// ====== CART STORAGE UTILITIES ======
function getCart() {
  const cart = localStorage.getItem('cart');
  return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function clearCart() {
  localStorage.removeItem('cart');
}

// ====== CART ACTIONS ======
function addToCart(itemName, price) {
  const cart = getCart();
  const existingItem = cart.find(item => item.name === itemName);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ name: itemName, price: price, quantity: 1 });
  }
  saveCart(cart);
  updateCartDisplay();
}

function increaseQuantity(name) {
  const cart = getCart();
  const item = cart.find(i => i.name === name);
  if (item) {
    item.quantity++;
    saveCart(cart);
    updateCartDisplay();
  }
}

function decreaseQuantity(name) {
  let cart = getCart();
  const itemIndex = cart.findIndex(i => i.name === name);
  if (itemIndex !== -1) {
    cart[itemIndex].quantity--;
    if (cart[itemIndex].quantity <= 0) {
      cart.splice(itemIndex, 1);
    }
    saveCart(cart);
    updateCartDisplay();
  }
}

function removeItem(name) {
  let cart = getCart();
  cart = cart.filter(item => item.name !== name);
  saveCart(cart);
  updateCartDisplay();
}

function updateCartDisplay() {
  const cart = getCart();
  const cartCountEl = document.querySelector('.cart-count');
  const cartItemsEl = document.getElementById('cartItems');
  const cartTotalEl = document.getElementById('cartTotal');

  if (cartCountEl) {
    cartCountEl.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  if (cartItemsEl && cartTotalEl) {
    cartItemsEl.innerHTML = '';
    let total = 0;
    cart.forEach(item => {
      total += item.price * item.quantity;

      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `
        <span class="cart-item-name">${item.name}</span>
        <div class="cart-item-controls">
          <button onclick="decreaseQuantity('${item.name}')">-</button>
          <span>${item.quantity}</span>
          <button onclick="increaseQuantity('${item.name}')">+</button>
          <button onclick="removeItem('${item.name}')" style="color:red;">🗑️</button>
        </div>
      `;
      cartItemsEl.appendChild(div);
    });
    cartTotalEl.textContent = total;
  }
}

function toggleCartDetails() {
  const details = document.getElementById('cartDetails');
  if (details) {
    details.style.display = details.style.display === 'none' ? 'block' : 'none';
  }
}

// ====== ORDER PLACEMENT LOGIC ======
function placeOrder() {
  const cart = getCart();
  const phone = localStorage.getItem('userPhone');

  if (!phone || phone.length !== 10) {
    alert("📱 Phone number missing or invalid. Please log in again.");
    window.location.href = "login.html";
    return;
  }

  console.log("Current cart:", cart);

  fetch('http://localhost:3000/order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cart, phone, proceedAnyway: false }) // ✅ phone included
  })
  .then(response => response.json())
  .then(data => {
    console.log("Order response:", data);

    if (data.status === 'confirmed') {
      alert('✅ Order placed successfully!');
      clearCart();
      updateCartDisplay();
    } else if (data.status === 'partial') {
      const unavailableNames = data.unavailableItems.map(item => item.name);
      showUnavailableModal(unavailableNames);
    } else if (data.status === 'empty') {
      alert("🛒 Your cart is empty or no available items to order.");
    } else {
      throw new Error(data.message || "Unknown error");
    }
  })
  .catch(err => {
    console.error("Fetch error:", err);
    alert("⚠️ Error placing order. Check console for details.");
  });
}

// ====== MODAL CONTROL ======
function showUnavailableModal(unavailableItems) {
  const modal = document.getElementById('unavailableModal');
  const list = document.getElementById('unavailableList');
  if (modal && list) {
    list.innerHTML = '';
    unavailableItems.forEach(name => {
      const li = document.createElement('li');
      li.textContent = name;
      list.appendChild(li);
    });
    modal.style.display = 'flex';
    modal.dataset.unavailable = JSON.stringify(unavailableItems);
  }
}

function proceedWithoutItems() {
  const unavailableItems = JSON.parse(document.getElementById('unavailableModal').dataset.unavailable);
  const cart = getCart();
  const phone = localStorage.getItem('userPhone');

  if (!phone || phone.length !== 10) {
    alert("📱 Phone number missing. Please log in again.");
    window.location.href = "login.html";
    return;
  }

  fetch('http://localhost:3000/order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cart, phone, proceedAnyway: true }) // ✅ phone included here too
  })
    .then(response => {
      if (!response.ok) {
        return response.json().then(err => Promise.reject(err));
      }
      return response.json();
    })
    .then(data => {
      if (data.status === 'confirmed') {
        alert('✅ Order placed successfully (unavailable items skipped)!');
        clearCart();
        updateCartDisplay();
        toggleCartDetails();
        document.getElementById('unavailableModal').style.display = 'none';
      } else {
        alert("❌ Failed to place order.");
      }
    })
    .catch(err => {
      console.error(err);
      alert("⚠️ Error placing order.");
    });
}

function replaceUnavailableItems() {
  const unavailableItems = JSON.parse(document.getElementById('unavailableModal').dataset.unavailable);
  let cart = getCart();
  cart = cart.filter(item => !unavailableItems.includes(item.name));
  saveCart(cart);
  updateCartDisplay();
  document.getElementById('unavailableModal').style.display = 'none';
  alert('❌ Unavailable items removed. Please add replacements from the menu.');
}

// ====== INIT ======
document.addEventListener('DOMContentLoaded', updateCartDisplay);

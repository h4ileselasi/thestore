// ===== INIT Lucide =====
window.addEventListener("DOMContentLoaded", () => {
  if (window.lucide && lucide.createIcons) {
    lucide.createIcons();
  }
  loadCart();
  initFavorites();
  updateCheckoutButton(); // Initialize button preview

  // Initialize favorite buttons with heart outline
  document.querySelectorAll(".favorite-btn i").forEach((icon) => {
    icon.setAttribute("data-lucide", "heart");
  });
});

// ===== Mobile Menu =====
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("nav-links");
if (hamburger) {
  hamburger.addEventListener("click", () => {
    navLinks.classList.toggle("show");
  });
}

// ===== Cart Functionality =====
let cart = [];
const cartCount = document.getElementById("cart-count");
const cartItemsContainer = document.getElementById("cart-items");
const cartSubtotalElem = document.getElementById("cart-subtotal");
const cartDeliveryElem = document.getElementById("cart-delivery");
const cartGrandTotalElem = document.getElementById("cart-grand-total");
const cartPopup = document.getElementById("cart-popup");
const whatsappCheckoutBtn = document.getElementById("whatsapp-checkout");

// ===== Smart Cart Icon Detection =====
function getCurrentCartIcon() {
  if (window.innerWidth <= 860) {
    return document.getElementById("cart-icon-mobile");
  } else {
    return document.getElementById("cart-icon-desktop");
  }
}

// ===== Fly to Cart Animation =====
function flyToCart(imgElement) {
  if (!imgElement) return;

  const cartIcon = getCurrentCartIcon();
  if (!cartIcon) return;

  const imgClone = imgElement.cloneNode(true);
  const rect = imgElement.getBoundingClientRect();

  imgClone.style.position = "fixed";
  imgClone.style.top = rect.top + "px";
  imgClone.style.left = rect.left + "px";
  imgClone.style.width = rect.width + "px";
  imgClone.style.height = rect.height + "px";
  imgClone.style.transition = "all 0.8s ease-in-out";
  imgClone.style.zIndex = "10000";
  imgClone.style.pointerEvents = "none";
  imgClone.style.objectFit = "cover";
  imgClone.style.borderRadius = "0";

  document.body.appendChild(imgClone);
  imgClone.offsetHeight; // Force reflow

  setTimeout(() => {
    const cartRect = cartIcon.getBoundingClientRect();
    imgClone.style.top = cartRect.top + 10 + "px";
    imgClone.style.left = cartRect.left + 10 + "px";
    imgClone.style.width = "30px";
    imgClone.style.height = "30px";
    imgClone.style.opacity = "0.7";
    imgClone.style.transform = "scale(0.5)";
  }, 50);

  setTimeout(() => {
    if (imgClone.parentNode) {
      document.body.removeChild(imgClone);
    }
  }, 800);
}

// Local Storage
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function loadCart() {
  const saved = localStorage.getItem("cart");
  if (saved) {
    cart = JSON.parse(saved);
    updateCart();
  }
}

// Add to Cart
function attachCartEvents() {
  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.getAttribute("data-name");
      const price = parseFloat(btn.getAttribute("data-price"));
      const image = btn.getAttribute("data-image") || "images/placeholder.jpg";

      const found = cart.find((i) => i.name === name);
      if (found) found.quantity += 1;
      else cart.push({ name, price, quantity: 1, image });

      updateCart();
      saveCart();
      showCartPopup();
      updateCheckoutButton(); // Update preview
      flyToCart(btn.closest(".product-card")?.querySelector("img"));

      // Pulse animation
      const cartCount = document.getElementById("cart-count");
      const cartCountMobile = document.getElementById("cart-count-mobile");
      [cartCount, cartCountMobile].forEach((counter) => {
        if (counter) {
          counter.classList.add("added");
          setTimeout(() => counter.classList.remove("added"), 500);
        }
      });
    });
  });
}

// Update Cart UI
function updateCart() {
  const totalItems = cart.reduce((s, i) => s + i.quantity, 0);

  cartCount.textContent = totalItems;
  const cartCountMobile = document.getElementById("cart-count-mobile");
  if (cartCountMobile) cartCountMobile.textContent = totalItems;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = "<p>Your cart is empty</p>";
    cartSubtotalElem.textContent = "₵0.00";
    cartDeliveryElem.textContent = "₵50.00";
    cartGrandTotalElem.textContent = "₵50.00";
    localStorage.setItem("cart", JSON.stringify([]));
    updateCheckoutButton();
    return;
  }

  cartItemsContainer.innerHTML = cart
    .map(
      (item, idx) => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" class="cart-img" />
      <div class="cart-item-details">
        <h4>${item.name}</h4>
        <p>₵${(item.price * item.quantity).toFixed(2)}</p>
        <div class="cart-controls">
          <button class="qty-btn" onclick="changeQuantity(${idx}, -1)">−</button>
          <span class="qty">${item.quantity}</span>
          <button class="qty-btn" onclick="changeQuantity(${idx}, 1)">+</button>
        </div>
        <button class="remove-btn" onclick="removeItem(${idx})">Remove</button>
      </div>
    </div>
  `
    )
    .join("");

  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryFee = 50;
  const grandTotal = subtotal + deliveryFee;

  cartSubtotalElem.textContent = `₵${subtotal.toFixed(2)}`;
  cartDeliveryElem.textContent = `₵${deliveryFee.toFixed(2)}`;
  cartGrandTotalElem.textContent = `₵${grandTotal.toFixed(2)}`;

  saveCart();
  updateCheckoutButton();
}

// Quantity + Remove
window.changeQuantity = function (i, d) {
  cart[i].quantity += d;
  if (cart[i].quantity <= 0) cart.splice(i, 1);
  updateCart();
};

window.removeItem = function (i) {
  cart.splice(i, 1);
  updateCart();
};

// Popup
function showCartPopup() {
  if (!cartPopup) return;
  cartPopup.style.opacity = "1";
  cartPopup.style.transform = "translate(-50%, -50%) scale(1)";
  cartPopup.style.pointerEvents = "auto";

  setTimeout(() => {
    cartPopup.style.opacity = "0";
    cartPopup.style.transform = "translate(-50%, -50%) scale(0.95)";
    cartPopup.style.pointerEvents = "none";
  }, 1200);
}

// ===== PREMIUM WHATSAPP CHECKOUT =====
whatsappCheckoutBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const phoneNumber = "233548829295";
  const orderId = "ORD-" + Date.now() + "-" + Math.floor(Math.random() * 9999);
  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const deliveryFee = 50;
  const grandTotal = subtotal + deliveryFee;

  const message = `✨ *DREZZUP ORDER CONFIRMATION* ✨

📦 *ORDER #${orderId}*
⏰ ${new Date().toLocaleString("en-GH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })}

🎯 *ORDER ITEMS*
${cart
  .map(
    (item, index) =>
      `${index + 1}. ${item.name}
     Quantity: ${item.quantity} 
     Price: ₵${(item.price * item.quantity).toFixed(2)}`
  )
  .join("\n\n")}

💳 *PAYMENT SUMMARY*
├─ Subtotal: ₵${subtotal.toFixed(2)}
├─ Delivery: ₵${deliveryFee.toFixed(2)}
└─ *TOTAL: ₵${grandTotal.toFixed(2)}*

👤 *CUSTOMER INFORMATION*
├─ Full Name: [Enter your name]
├─ Phone: [Your contact number]
├─ Email: [Your email - optional]
└─ Address: [Complete delivery address]

📏 *SIZE DETAILS*
${cart.map((item) => `├─ ${item.name}: [Size]`).join("\n")}
└─ *Please specify sizes accurately*

🛡️ *ORDER VERIFICATION*
├─ Guarantor's Name: [Name]
├─ Guarantor's Phone: [Number]
└─ Relationship: [Relationship]

💬 *SPECIAL REQUESTS*
[Any additional instructions]

Thank you for shopping with DREZZUP! 
We'll process your order within 24 hours. 🎁`;

  const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
    message
  )}`;
  window.open(whatsappURL, "_blank");
});

// ===== ORDER SUMMARY PREVIEW =====
function updateCheckoutButton() {
  if (!whatsappCheckoutBtn) return;

  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const total = subtotal + 50;

  whatsappCheckoutBtn.innerHTML =
    itemCount > 0
      ? `🛒 Checkout (${itemCount} items • ₵${total.toFixed(2)})`
      : `🛒 Checkout via WhatsApp`;
}

// ===== Checkout Sidebar =====
const cartIconDesktop = document.getElementById("cart-icon-desktop");
const cartIconMobile = document.getElementById("cart-icon-mobile");
const checkoutSidebar = document.getElementById("checkout-sidebar");
const closeCheckout = document.getElementById("close-checkout");

if (cartIconDesktop) {
  cartIconDesktop.addEventListener("click", () =>
    checkoutSidebar.classList.add("active")
  );
}
if (cartIconMobile) {
  cartIconMobile.addEventListener("click", () =>
    checkoutSidebar.classList.add("active")
  );
}
if (closeCheckout) {
  closeCheckout.addEventListener("click", () =>
    checkoutSidebar.classList.remove("active")
  );
}

// ===== Category & Search Filter =====
const categoryButtons = document.querySelectorAll(".category-btn");
const searchBar = document.getElementById("search-bar");
const allProducts = document.querySelectorAll(".product-card");

function filterProducts() {
  const searchTerm = searchBar.value.toLowerCase();
  const activeCategory =
    document.querySelector(".category-btn.active")?.dataset.category || "all";

  allProducts.forEach((card) => {
    const name = card.querySelector("h3").textContent.toLowerCase();
    const matchesSearch = name.includes(searchTerm);
    const matchesCategory =
      activeCategory === "all" || card.dataset.category === activeCategory;
    card.style.display = matchesSearch && matchesCategory ? "flex" : "none";
  });
}

categoryButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    categoryButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    filterProducts();
  });
});

if (searchBar) {
  searchBar.addEventListener("input", filterProducts);
}

// ===== FAVORITES SYSTEM =====
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

function initFavorites() {
  updateFavoritesUI();
  attachFavoriteEvents();
}

function toggleFavorite(productCard) {
  const product = {
    name: productCard.querySelector("h3").textContent,
    price: parseFloat(
      productCard.querySelector(".price").textContent.replace("₵", "")
    ),
    image: productCard.querySelector("img").src,
    category: productCard.dataset.category,
  };

  const existingIndex = favorites.findIndex((fav) => fav.name === product.name);

  if (existingIndex > -1) {
    favorites.splice(existingIndex, 1);
    productCard.querySelector(".favorite-btn").classList.remove("active");
    showFavoritesNotification("❤️ Removed from favorites");
  } else {
    favorites.push(product);
    productCard.querySelector(".favorite-btn").classList.add("active");
    showFavoritesNotification("💖 Added to favorites!");
  }

  saveFavorites();
  updateFavoritesUI();
}

function saveFavorites() {
  localStorage.setItem("favorites", JSON.stringify(favorites));
}

function updateFavoritesUI() {
  const favoritesCount = document.getElementById("favorites-count");
  if (favoritesCount) {
    favoritesCount.textContent = favorites.length;
    favoritesCount.style.display =
      favorites.length > 0 ? "inline-block" : "none";
  }

  const favoritesGrid = document.getElementById("favorites-grid");
  if (!favoritesGrid) return;

  const emptyFavorites = favoritesGrid.querySelector(".empty-favorites");

  if (favorites.length === 0) {
    emptyFavorites.style.display = "block";
    favoritesGrid.innerHTML = "";
    favoritesGrid.appendChild(emptyFavorites);
  } else {
    emptyFavorites.style.display = "none";
    favoritesGrid.innerHTML = favorites
      .map(
        (product) => `
      <article class="card product-card" data-category="${product.category}">
        <button class="favorite-btn active" aria-label="Remove from favorites">
          <i data-lucide="heart"></i>
        </button>
        <img src="${product.image}" alt="${product.name}" class="product-img" />
        <div class="product-body">
          <h3>${product.name}</h3>
          <p class="price">₵${product.price}</p>
          <button class="btn add-to-cart" 
                  data-name="${product.name}" 
                  data-price="${product.price}" 
                  data-image="${product.image}">
            Add to Cart
          </button>
        </div>
      </article>
    `
      )
      .join("");

    attachFavoriteEvents();
    attachCartEvents();
    if (window.lucide && lucide.createIcons) lucide.createIcons();
  }

  document.querySelectorAll(".product-card").forEach((card) => {
    const productName = card.querySelector("h3").textContent;
    const isFavorite = favorites.some((fav) => fav.name === productName);
    const favoriteBtn = card.querySelector(".favorite-btn");
    if (favoriteBtn) {
      favoriteBtn.classList.toggle("active", isFavorite);
    }
  });
}

function attachFavoriteEvents() {
  document.querySelectorAll(".favorite-btn").forEach((btn) => {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      const productCard = this.closest(".product-card");
      toggleFavorite(productCard);
    });
  });

  const favoritesLink = document.querySelector(".favorites-link");
  if (favoritesLink) {
    favoritesLink.addEventListener("click", function (e) {
      e.preventDefault();
      showFavoritesSection();
    });
  }

  const clearFavoritesBtn = document.getElementById("clear-favorites");
  if (clearFavoritesBtn) {
    clearFavoritesBtn.addEventListener("click", clearAllFavorites);
  }
}

function showFavoritesSection() {
  document.querySelectorAll(".section").forEach((section) => {
    section.classList.remove("active");
  });
  const favoritesSection = document.getElementById("favorites");
  if (favoritesSection) {
    favoritesSection.classList.add("active");
    favoritesSection.scrollIntoView({ behavior: "smooth" });
  }
}

function clearAllFavorites() {
  if (favorites.length > 0 && confirm("Clear all favorites?")) {
    favorites = [];
    saveFavorites();
    updateFavoritesUI();
    showFavoritesNotification("🗑️ Favorites cleared");
  }
}

function showFavoritesNotification(message) {
  let badge = document.getElementById("favorites-notification");
  if (!badge) {
    badge = document.createElement("div");
    badge.id = "favorites-notification";
    badge.className = "favorites-badge";
    document.body.appendChild(badge);
  }

  badge.textContent = message;
  badge.classList.add("show");
  setTimeout(() => badge.classList.remove("show"), 2000);
}

// ===== LOADING SCREEN =====
window.addEventListener("load", () => {
  setTimeout(() => {
    const loadingScreen = document.getElementById("loading-screen");
    if (loadingScreen) {
      loadingScreen.style.opacity = "0";
      setTimeout(() => loadingScreen.remove(), 500);
    }
  }, 1000);
});

// ===== IMAGE LAZY LOADING =====
const images = document.querySelectorAll(".product-img");
images.forEach((img) => {
  if (img.complete) {
    img.classList.add("loaded");
  } else {
    img.addEventListener("load", function () {
      this.classList.add("loaded");
    });
    img.addEventListener("error", function () {
      this.classList.add("loaded");
    });
  }
});

// ===== WINDOW RESIZE HANDLER =====
window.addEventListener("resize", updateCart);

// Initial setup
attachCartEvents();

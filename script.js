const products = [
  {
    id: 1,
    category: "cocina",
    categoryLabel: "Cocina",
    name: "Multiuso Floral Clean",
    price: 8900,
    description: "Ideal para mesadas, alacenas y superficies de uso diario con aroma suave.",
    meta: ["500 ml", "uso diario"],
    accent: "linear-gradient(135deg, #1d1a17, #6f655a)",
    soft: "linear-gradient(135deg, rgba(241, 235, 227, 0.96), rgba(207, 198, 186, 0.94))",
    initials: "FC"
  },
  {
    id: 2,
    category: "cocina",
    categoryLabel: "Cocina",
    name: "Desengrasante Citrus Veil",
    price: 9600,
    description: "Limpieza profunda para hornallas, campanas y zonas con grasa acumulada.",
    meta: ["750 ml", "alto poder"],
    accent: "linear-gradient(135deg, #312b25, #988d80)",
    soft: "linear-gradient(135deg, rgba(244, 239, 231, 0.96), rgba(218, 208, 195, 0.92))",
    initials: "CV"
  },
  {
    id: 3,
    category: "textiles",
    categoryLabel: "Textiles",
    name: "Soft Fabric Mist",
    price: 10200,
    description: "Bruma textil para sillones, cortinas y ropa de cama con sensación de lavado limpio.",
    meta: ["400 ml", "fragancia suave"],
    accent: "linear-gradient(135deg, #3c352e, #b3a797)",
    soft: "linear-gradient(135deg, rgba(238, 232, 224, 0.96), rgba(199, 191, 181, 0.92))",
    initials: "SF"
  },
  {
    id: 4,
    category: "bano",
    categoryLabel: "Baño",
    name: "Bathroom Milk Shine",
    price: 9200,
    description: "Fórmula cremosa para griferías, azulejos y superficies brillantes sin marcas.",
    meta: ["500 ml", "anti sarro"],
    accent: "linear-gradient(135deg, #25211d, #857a6f)",
    soft: "linear-gradient(135deg, rgba(245, 240, 233, 0.96), rgba(210, 201, 190, 0.92))",
    initials: "BM"
  },
  {
    id: 5,
    category: "pisos",
    categoryLabel: "Pisos",
    name: "Satin Floor Wash",
    price: 11300,
    description: "Rinde múltiples lavados y deja una fragancia ligera para espacios amplios.",
    meta: ["900 ml", "alto rendimiento"],
    accent: "linear-gradient(135deg, #181512, #a39687)",
    soft: "linear-gradient(135deg, rgba(243, 238, 231, 0.96), rgba(214, 205, 193, 0.92))",
    initials: "SW"
  },
  {
    id: 6,
    category: "bano",
    categoryLabel: "Baño",
    name: "Glass Mist Soft Blue",
    price: 8700,
    description: "Limpiavidrios y espejos con secado rápido y acabado translúcido.",
    meta: ["500 ml", "sin vetas"],
    accent: "linear-gradient(135deg, #2b2621, #c0b5a8)",
    soft: "linear-gradient(135deg, rgba(241, 235, 228, 0.96), rgba(205, 196, 186, 0.92))",
    initials: "GM"
  }
];

const STORAGE_KEY = "cleananddeco-showroom-v3";
const SHIPPING_COST = 1500;
const FREE_SHIPPING_THRESHOLD = 20000;

const state = {
  activeView: "catalog",
  activeFilter: "todos",
  search: "",
  sort: "featured",
  cart: [],
  paymentMethod: "Visa",
  lastOrder: null,
  customer: {
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    customerAddress: "",
    customerNotes: ""
  }
};

const productGrid = document.querySelector("#product-grid");
const resultsEmpty = document.querySelector("#results-empty");
const filterButtons = document.querySelectorAll("[data-filter]");
const viewButtons = document.querySelectorAll("[data-view-target]");
const viewPanels = document.querySelectorAll(".workspace-view");
const tabButtons = document.querySelectorAll(".view-tab");
const cartCount = document.querySelector("#cart-count");
const selectedFilterLabel = document.querySelector("#selected-filter-label");
const selectedCount = document.querySelector("#selected-count");
const cartIndicator = document.querySelector("#cart-indicator");
const cartEmptyState = document.querySelector("#cart-empty-state");
const completedOrderState = document.querySelector("#completed-order-state");
const completedOrderText = document.querySelector("#completed-order-text");
const completedOrderSummary = document.querySelector("#completed-order-summary");
const cartContent = document.querySelector("#cart-content");
const cartItems = document.querySelector("#cart-items");
const subtotalAmount = document.querySelector("#subtotal-amount");
const shippingAmount = document.querySelector("#shipping-amount");
const totalAmount = document.querySelector("#total-amount");
const deliveryEstimate = document.querySelector("#delivery-estimate");
const summaryCaption = document.querySelector("#summary-caption");
const paymentEmptyState = document.querySelector("#payment-empty-state");
const paymentReady = document.querySelector("#payment-ready");
const paymentButtons = document.querySelectorAll(".payment-method");
const payButton = document.querySelector("#pay-button");
const checkoutForm = document.querySelector("#checkout-form");
const successCard = document.querySelector("#success-card");
const successOrderId = document.querySelector("#success-order-id");
const successMessage = document.querySelector("#success-message");
const successSummary = document.querySelector("#success-summary");
const whatsappButton = document.querySelector("#whatsapp-button");
const newOrderButton = document.querySelector("#new-order-button");
const floatingCart = document.querySelector("#floating-cart");
const floatingCartTitle = document.querySelector("#floating-cart-title");
const floatingCartTotal = document.querySelector("#floating-cart-total");
const catalogSearch = document.querySelector("#catalog-search");
const catalogSort = document.querySelector("#catalog-sort");

function formatCurrency(value) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
  }).format(value);
}

function escapeHTML(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getViewFromHash(hash = window.location.hash) {
  if (hash === "#checkout" || hash === "#pago") {
    return "checkout";
  }

  return "catalog";
}

function getHashForView(view) {
  return view === "checkout" ? "#checkout" : "#catalogo";
}

function sanitizeCustomer(payload = {}) {
  return {
    customerName: payload.customerName ?? "",
    customerEmail: payload.customerEmail ?? "",
    customerPhone: payload.customerPhone ?? "",
    customerAddress: payload.customerAddress ?? "",
    customerNotes: payload.customerNotes ?? ""
  };
}

function hydrateCart(savedCart = []) {
  if (!Array.isArray(savedCart)) {
    return [];
  }

  return savedCart
    .map((savedItem) => {
      const product = products.find((item) => item.id === savedItem.id);
      if (!product) {
        return null;
      }

      const quantity = Number(savedItem.quantity);
      if (!Number.isFinite(quantity) || quantity <= 0) {
        return null;
      }

      return { ...product, quantity };
    })
    .filter(Boolean);
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      state.activeView = getViewFromHash();
      return;
    }

    const saved = JSON.parse(raw);
    state.activeFilter = saved.activeFilter ?? "todos";
    state.search = saved.search ?? "";
    state.sort = saved.sort ?? "featured";
    state.paymentMethod = saved.paymentMethod ?? "Visa";
    state.customer = sanitizeCustomer(saved.customer);
    state.cart = hydrateCart(saved.cart);
    state.activeView = getViewFromHash() || saved.activeView || "catalog";
  } catch {
    state.activeView = getViewFromHash();
  }
}

function saveState() {
  const payload = {
    activeView: state.activeView,
    activeFilter: state.activeFilter,
    search: state.search,
    sort: state.sort,
    paymentMethod: state.paymentMethod,
    customer: state.customer,
    cart: state.cart.map((item) => ({ id: item.id, quantity: item.quantity }))
  };

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function getVisibleProducts() {
  const search = state.search.trim().toLowerCase();

  let visibleProducts =
    state.activeFilter === "todos"
      ? [...products]
      : products.filter((product) => product.category === state.activeFilter);

  if (search) {
    visibleProducts = visibleProducts.filter((product) => {
      const haystack = [
        product.name,
        product.description,
        product.categoryLabel,
        product.meta.join(" ")
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(search);
    });
  }

  switch (state.sort) {
    case "price-asc":
      visibleProducts.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      visibleProducts.sort((a, b) => b.price - a.price);
      break;
    case "name":
      visibleProducts.sort((a, b) => a.name.localeCompare(b.name, "es"));
      break;
    default:
      break;
  }

  return visibleProducts;
}

function getCartCount() {
  return state.cart.reduce((count, item) => count + item.quantity, 0);
}

function getSubtotal() {
  return state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function getShipping() {
  if (!state.cart.length) {
    return 0;
  }

  return getSubtotal() >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
}

function getTotal() {
  return getSubtotal() + getShipping();
}

function getDeliveryMessage() {
  return getShipping() === 0 ? "24 h hábiles" : "24/48 h hábiles";
}

function activateView(view, options = {}) {
  const { updateHash = true, scroll = true } = options;
  state.activeView = view;

  viewPanels.forEach((panel) => {
    panel.classList.toggle("is-active", panel.dataset.view === view);
  });

  tabButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.viewTarget === view);
  });

  if (updateHash) {
    const nextHash = getHashForView(view);
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, "", nextHash);
    }
  }

  saveState();

  if (scroll) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function renderProducts() {
  const visibleProducts = getVisibleProducts();
  const filterLabel =
    state.activeFilter === "todos"
      ? "Todos"
      : products.find((product) => product.category === state.activeFilter)?.categoryLabel ??
        state.activeFilter;

  selectedFilterLabel.textContent = filterLabel;
  selectedCount.textContent = `${visibleProducts.length} ${
    visibleProducts.length === 1 ? "producto" : "productos"
  }`;

  resultsEmpty.hidden = visibleProducts.length !== 0;

  if (!visibleProducts.length) {
    productGrid.innerHTML = "";
    return;
  }

  productGrid.innerHTML = visibleProducts
    .map(
      (product) => `
        <article
          class="product-card"
          style="--card-accent:${product.accent}; --card-soft:${product.soft};"
        >
          <div class="product-media">
            <div class="product-bottle">
              <span>${product.initials}</span>
            </div>
          </div>

          <div class="product-top">
            <span class="product-category">${product.categoryLabel}</span>
            <span class="product-price">${formatCurrency(product.price)}</span>
          </div>

          <div>
            <h3>${product.name}</h3>
            <p>${product.description}</p>
          </div>

          <div class="product-meta">
            ${product.meta.map((item) => `<span>${item}</span>`).join("")}
          </div>

          <button
            class="button button-primary full-width"
            type="button"
            data-add-product="${product.id}"
            aria-label="Agregar ${product.name} y abrir checkout"
          >
            Agregar y abrir checkout
          </button>
        </article>
      `
    )
    .join("");
}

function renderPaymentSelection() {
  paymentButtons.forEach((button) => {
    const isSelected = button.dataset.payment === state.paymentMethod;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
}

function renderSuccess() {
  if (!state.lastOrder) {
    successCard.hidden = true;
    return;
  }

  const order = state.lastOrder;
  const itemSummary = order.items
    .map((item) => `${item.quantity}x ${item.name}`)
    .join(" · ");

  successOrderId.textContent = `Pedido #${order.id}`;
  successMessage.textContent = `${order.customerName}, registramos tu prueba para continuar con ${order.paymentMethod} por ${formatCurrency(order.total)}.`;
  successSummary.innerHTML = `
    <strong>Resumen</strong><br />
    ${escapeHTML(itemSummary)}<br />
    Entrega estimada: ${escapeHTML(order.delivery)}<br />
    Contacto: ${escapeHTML(order.customerEmail)} · ${escapeHTML(order.customerPhone)}
  `;
  successCard.hidden = false;
}

function renderCompletedOrderState() {
  if (!state.lastOrder) {
    completedOrderState.hidden = true;
    return;
  }

  const order = state.lastOrder;
  completedOrderText.textContent = `El ${order.id} quedó listo para continuar por ${order.paymentMethod} con una entrega estimada de ${order.delivery}.`;
  completedOrderSummary.innerHTML = `
    <strong>Total estimado</strong><br />
    ${formatCurrency(order.total)}<br />
    <strong>Contacto</strong><br />
    ${escapeHTML(order.customerName)} · ${escapeHTML(order.customerPhone)}
  `;
  completedOrderState.hidden = false;
}

function renderCart() {
  const itemCount = getCartCount();
  const subtotal = getSubtotal();
  const shipping = getShipping();
  const total = getTotal();
  const delivery = getDeliveryMessage();

  cartCount.textContent = itemCount;
  cartIndicator.setAttribute("aria-label", `Carrito con ${itemCount} productos`);

  floatingCart.hidden = itemCount === 0;
  floatingCartTitle.textContent = `${itemCount} ${itemCount === 1 ? "producto" : "productos"} en carrito`;
  floatingCartTotal.textContent = formatCurrency(total);

  subtotalAmount.textContent = formatCurrency(subtotal);
  shippingAmount.textContent = shipping === 0 && itemCount > 0 ? "Gratis" : formatCurrency(shipping);
  totalAmount.textContent = formatCurrency(total);
  deliveryEstimate.textContent = delivery;
  payButton.textContent = `Confirmar pedido con ${state.paymentMethod} · ${formatCurrency(total)}`;

  if (subtotal >= FREE_SHIPPING_THRESHOLD && itemCount > 0) {
    summaryCaption.textContent = "El pedido ya accede a envío bonificado.";
  } else {
    const remaining = Math.max(FREE_SHIPPING_THRESHOLD - subtotal, 0);
    summaryCaption.textContent = `Envío bonificado a partir de ${formatCurrency(FREE_SHIPPING_THRESHOLD)}. Faltan ${formatCurrency(remaining)}.`;
  }

  if (!state.cart.length) {
    cartEmptyState.hidden = state.lastOrder !== null;
    completedOrderState.hidden = state.lastOrder === null;
    cartContent.hidden = true;
    paymentEmptyState.hidden = state.lastOrder !== null;
    paymentReady.hidden = state.lastOrder === null;
    checkoutForm.hidden = state.lastOrder !== null;
    renderCompletedOrderState();
    renderSuccess();
    return;
  }

  cartEmptyState.hidden = true;
  completedOrderState.hidden = true;
  cartContent.hidden = false;
  paymentEmptyState.hidden = true;
  paymentReady.hidden = false;
  checkoutForm.hidden = false;
  successCard.hidden = true;

  cartItems.innerHTML = state.cart
    .map(
      (item) => `
        <article class="cart-item">
          <div class="cart-item-header">
            <div>
              <strong>${item.name}</strong>
              <p class="cart-meta">${item.categoryLabel} · ${item.meta[0]}</p>
            </div>
            <span class="cart-price">${formatCurrency(item.price * item.quantity)}</span>
          </div>

          <div class="cart-controls">
            <div class="quantity-controls" aria-label="Controles de cantidad">
              <button class="quantity-button" type="button" data-action="decrease" data-product-id="${item.id}" aria-label="Restar unidad de ${item.name}">
                −
              </button>
              <span class="quantity-value">${item.quantity}</span>
              <button class="quantity-button" type="button" data-action="increase" data-product-id="${item.id}" aria-label="Sumar unidad de ${item.name}">
                +
              </button>
            </div>

            <button class="remove-button" type="button" data-action="remove" data-product-id="${item.id}">
              Quitar
            </button>
          </div>
        </article>
      `
    )
    .join("");
}

function syncFiltersAndInputs() {
  filterButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.filter === state.activeFilter);
  });

  catalogSearch.value = state.search;
  catalogSort.value = state.sort;
}

function syncFormFromState() {
  const entries = Object.entries(state.customer);

  entries.forEach(([fieldName, fieldValue]) => {
    const field = checkoutForm.elements.namedItem(fieldName);
    if (field) {
      field.value = fieldValue;
    }
  });
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) {
    return;
  }

  const existingItem = state.cart.find((item) => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    state.cart.push({ ...product, quantity: 1 });
  }

  state.lastOrder = null;
  renderCart();
  saveState();
  activateView("checkout");
}

function updateQuantity(productId, action) {
  const item = state.cart.find((product) => product.id === productId);
  if (!item) {
    return;
  }

  if (action === "increase") {
    item.quantity += 1;
  }

  if (action === "decrease") {
    item.quantity -= 1;
  }

  state.cart = state.cart.filter((product) => product.quantity > 0);
  state.lastOrder = null;
  renderCart();
  saveState();
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((product) => product.id !== productId);
  state.lastOrder = null;
  renderCart();
  saveState();
}

function handleProductActions(event) {
  const addButton = event.target.closest("[data-add-product]");
  const quantityButton = event.target.closest("[data-action]");

  if (addButton) {
    addToCart(Number(addButton.dataset.addProduct));
    return;
  }

  if (!quantityButton) {
    return;
  }

  const productId = Number(quantityButton.dataset.productId);
  const action = quantityButton.dataset.action;

  if (action === "remove") {
    removeFromCart(productId);
    return;
  }

  updateQuantity(productId, action);
}

function handlePaymentSelect(event) {
  const button = event.target.closest("[data-payment]");
  if (!button) {
    return;
  }

  state.paymentMethod = button.dataset.payment;
  renderPaymentSelection();
  renderCart();
  saveState();
}

function buildOrderId() {
  const stamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 90 + 10);
  return `CND-${stamp}${random}`;
}

function buildWhatsAppMessage() {
  if (!state.lastOrder) {
    return "";
  }

  const order = state.lastOrder;
  const items = order.items
    .map((item) => `- ${item.quantity}x ${item.name} (${formatCurrency(item.price * item.quantity)})`)
    .join("\n");

  return [
    `Hola, quiero continuar con el ${order.id}.`,
    "",
    `Cliente: ${order.customerName}`,
    `Email: ${order.customerEmail}`,
    `Teléfono: ${order.customerPhone}`,
    `Dirección: ${order.customerAddress}`,
    `Pago elegido: ${order.paymentMethod}`,
    "",
    "Productos:",
    items,
    "",
    `Total estimado: ${formatCurrency(order.total)}`,
    order.customerNotes ? `Notas: ${order.customerNotes}` : ""
  ]
    .filter(Boolean)
    .join("\n");
}

function completeOrder(event) {
  event.preventDefault();

  if (!checkoutForm.reportValidity() || !state.cart.length) {
    return;
  }

  const orderId = buildOrderId();
  const total = getTotal();
  const delivery = getDeliveryMessage();

  state.lastOrder = {
    id: orderId,
    customerName: state.customer.customerName,
    customerEmail: state.customer.customerEmail,
    customerPhone: state.customer.customerPhone,
    customerAddress: state.customer.customerAddress,
    customerNotes: state.customer.customerNotes,
    paymentMethod: state.paymentMethod,
    total,
    delivery,
    items: state.cart.map((item) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity
    }))
  };

  state.cart = [];
  renderCart();
  renderSuccess();
  saveState();
}

function resetOrder() {
  state.lastOrder = null;
  renderCart();
  saveState();
  activateView("catalog");
}

function handleCustomerInput(event) {
  const field = event.target;
  if (!field.name) {
    return;
  }

  state.customer[field.name] = field.value;
  saveState();
}

function handleSearchInput(event) {
  state.search = event.target.value;
  saveState();
  renderProducts();
}

function handleSortInput(event) {
  state.sort = event.target.value;
  saveState();
  renderProducts();
}

function openWhatsAppSummary() {
  const message = buildWhatsAppMessage();
  if (!message) {
    return;
  }

  const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function handleViewTargetClick(event) {
  const target = event.target.closest("[data-view-target]");
  if (!target) {
    return;
  }

  if (target.matches("a")) {
    event.preventDefault();
  }

  activateView(target.dataset.viewTarget);
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || window.location.protocol === "file:") {
    return;
  }

  navigator.serviceWorker.register("./service-worker.js").catch(() => {});
}

function bindEvents() {
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.activeFilter = button.dataset.filter;
      syncFiltersAndInputs();
      saveState();
      renderProducts();
    });
  });

  document.addEventListener("click", handleViewTargetClick);
  productGrid.addEventListener("click", handleProductActions);
  cartItems.addEventListener("click", handleProductActions);
  paymentButtons.forEach((button) => button.addEventListener("click", handlePaymentSelect));
  checkoutForm.addEventListener("submit", completeOrder);
  checkoutForm.addEventListener("input", handleCustomerInput);
  catalogSearch.addEventListener("input", handleSearchInput);
  catalogSort.addEventListener("change", handleSortInput);
  whatsappButton.addEventListener("click", openWhatsAppSummary);
  newOrderButton.addEventListener("click", resetOrder);

  window.addEventListener("hashchange", () => {
    activateView(getViewFromHash(), { updateHash: false, scroll: false });
  });
}

function init() {
  loadState();
  bindEvents();
  syncFiltersAndInputs();
  syncFormFromState();
  renderProducts();
  renderPaymentSelection();
  renderCart();
  renderSuccess();
  activateView(state.activeView, { updateHash: true, scroll: false });
  registerServiceWorker();
}

init();

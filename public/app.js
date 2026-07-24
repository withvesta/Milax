// ===== DATA STRUCTURES =====
const DELIVERY_FEES = {
  none: { name: "Pickup at Shop", fee: 0 },
  cbd: { name: "Kakamega Town / CBD", fee: 100 },
  suburbs: { name: "Kakamega Suburbs", fee: 200 },
  outskirts: { name: "Kakamega Outskirts", fee: 350 },
  upcountry: { name: "Outside Kakamega", fee: 500 }
};

const STORAGE_ORDERS_KEY = "milax_bookings";
const STORAGE_INVENTORY_KEY = "milax_inventory";
const ADMIN_PASSCODE = "MilaxKK";

// ===== DEFAULT INVENTORY SEED =====
const DEFAULT_INVENTORY = [
  { id: "book-binding", name: "Book Binding", category: "service", price: 150, stock: 999, threshold: 10, visible: true, icon: "📕", description: "Hardcover and softcover professional binding for theses, reports, and diaries. Crafted for durability." },
  { id: "document-printing", name: "Document Printing", category: "service", price: 5, stock: 9999, threshold: 50, visible: true, icon: "🖨️", description: "High-speed black & white and vibrant colour printing on standard, gloss, or card stock." },
  { id: "screen-printing", name: "Screen Printing", category: "service", price: 500, stock: 150, threshold: 15, visible: true, icon: "👕", description: "High-quality screen printing on t-shirts, corporate wear, bags, and promotional merchandise." },
  { id: "printing-papers", name: "Printing Papers", category: "product", price: 650, stock: 80, threshold: 15, visible: true, icon: "📄", description: "High-grade A4 and A3 copy paper (75gsm - 80gsm) for jam-free printing." },
  { id: "books-notebooks", name: "Books & Notebooks", category: "product", price: 950, stock: 45, threshold: 10, visible: true, icon: "📓", description: "Executive notebooks, ledger books, diary books, and writing pads." },
  { id: "printing-inks", name: "Printing Inks & Toners", category: "product", price: 7500, stock: 8, threshold: 5, visible: true, icon: "🧪", description: "Original and premium compatible toners, inkjet cartridges, and screen printing inks." },
  { id: "envelopes", name: "Envelopes (Pack of 50)", category: "product", price: 400, stock: 60, threshold: 12, visible: true, icon: "✉️", description: "Manilla pocket envelopes (A5, A4, A3) and corporate window envelopes." },
  { id: "receipt-rolls", name: "Receipt Rolls", category: "product", price: 120, stock: 12, threshold: 10, visible: true, icon: "🧾", description: "Thermal paper receipt rolls for ETR, POS machines, and cash registers." },
  { id: "office-supplies", name: "Office Supplies", category: "product", price: 250, stock: 95, threshold: 20, visible: true, icon: "📎", description: "Pens, folders, staplers, paperclips, binders, and general accessories." }
];

// ===== INIT & DOM EVENTS =====
document.addEventListener("DOMContentLoaded", () => {
  initInventory();
  renderStorefront();
  updateItemOptions();
  highlightNavOnScroll();
  initSlider();

  // Auto-open manager portal if URL contains '?admin=true' or '#admin'
  if (window.location.search.includes('admin') || window.location.hash.includes('admin')) {
    openManager();
  }
});

// Initialize inventory from localStorage or seed defaults
function initInventory() {
  const stored = localStorage.getItem(STORAGE_INVENTORY_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_INVENTORY_KEY, JSON.stringify(DEFAULT_INVENTORY));
  }
}

// ===== FLYER SLIDER LOGIC =====
const totalSlides = 5;
let sliderIndex = 0;
let sliderTimer = null;

function initSlider() {
  goToSlide(0);
  sliderTimer = setInterval(() => {
    sliderNext();
  }, 5000);
}

function goToSlide(index) {
  sliderIndex = index;
  const track = document.getElementById('flyer-track');
  if (!track) return;
  track.style.transform = `translateX(-${sliderIndex * 100}%)`;
  
  document.querySelectorAll('.slider-dot').forEach((dot, i) => {
    if (i === sliderIndex) {
      dot.style.background = 'var(--indigo, #4f46e5)';
    } else {
      dot.style.background = 'rgba(255,255,255,0.4)';
    }
  });
}

function sliderNext() {
  goToSlide((sliderIndex + 1) % totalSlides);
}

function sliderPrev() {
  goToSlide((sliderIndex - 1 + totalSlides) % totalSlides);
}

function getInventory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_INVENTORY_KEY)) || DEFAULT_INVENTORY;
  } catch (e) {
    return DEFAULT_INVENTORY;
  }
}

function saveInventory(inv) {
  localStorage.setItem(STORAGE_INVENTORY_KEY, JSON.stringify(inv));
}

// Render dynamic customer storefront grids (Services & Products)
function renderStorefront() {
  const inventory = getInventory();
  const servicesGrid = document.getElementById("servicesGrid");
  const productsGrid = document.getElementById("productsGrid");
  
  if (!servicesGrid || !productsGrid) return;
  
  servicesGrid.innerHTML = "";
  productsGrid.innerHTML = "";
  
  let servicesCount = 0;
  let productsCount = 0;
  
  inventory.forEach(item => {
    if (!item.visible) return;
    
    if (item.category === "service") {
      servicesCount++;
      const card = document.createElement("div");
      card.className = "service-card";
      
      // Highlight the 3rd item as featured just for aesthetics
      if (servicesCount === 3) {
        card.className = "service-card featured-service";
        card.innerHTML = `
          <div class="service-icon">${item.icon || "⚙️"}</div>
          <h3>${item.name}</h3>
          <p>${item.description || "Custom professional service offered by Milax."}</p>
          <div class="price-badge">KES ${item.price.toLocaleString()}</div>
          <p>Professional quality service execution.</p>
        `;
      } else {
        card.innerHTML = `
          <div class="service-icon">${item.icon || "⚙️"}</div>
          <h3>${item.name}</h3>
          <p>${item.description || "Custom professional service offered by Milax."}</p>
          <span class="price-indicator">From KES ${item.price.toLocaleString()}</span>
        `;
      }
      servicesGrid.appendChild(card);
    } else if (item.category === "product") {
      productsCount++;
      const card = document.createElement("div");
      card.className = "product-item-card";
      card.innerHTML = `
        <span class="p-icon">${item.icon || "📦"}</span>
        <h4>${item.name}</h4>
        <p class="p-desc">${item.description || "Quality supply item from Milax stationery catalog."}</p>
        <span class="p-price">KES ${item.price.toLocaleString()}</span>
      `;
      productsGrid.appendChild(card);
    }
  });

  if (servicesCount === 0) {
    servicesGrid.innerHTML = `<p class="empty-state" style="display:block; grid-column: 1/-1;">No services available at this time.</p>`;
  }
  if (productsCount === 0) {
    productsGrid.innerHTML = `<p class="empty-state" style="display:block; grid-column: 1/-1;">No products available at this time.</p>`;
  }
}

// Dynamically populate product/service dropdown options in order form
function updateItemOptions() {
  const categorySel = document.getElementById("itemCategory");
  const optionSel = document.getElementById("itemOption");
  const category = categorySel.value;

  optionSel.innerHTML = "";

  if (!category) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "Choose Category First";
    optionSel.appendChild(opt);
    calculateCost();
    return;
  }

  const inventory = getInventory();
  let addedAny = false;

  inventory.forEach(item => {
    if (item.category === category && item.visible && item.stock > 0) {
      const opt = document.createElement("option");
      opt.value = item.id;
      opt.textContent = `${item.name} (KES ${item.price.toLocaleString()} per unit)`;
      optionSel.appendChild(opt);
      addedAny = true;
    }
  });

  if (!addedAny) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "No items available in this category";
    optionSel.appendChild(opt);
  }

  calculateCost();
}

// ===== COST CALCULATOR =====
function calculateCost() {
  const category = document.getElementById("itemCategory").value;
  const itemId = document.getElementById("itemOption").value;
  const quantity = parseInt(document.getElementById("quantity").value) || 0;
  const zoneKey = document.getElementById("deliveryZone").value || "none";

  const display = document.getElementById("costDisplay");
  const summary = document.getElementById("paymentSummary");

  if (!category || !itemId || quantity <= 0) {
    display.textContent = "KES 0.00";
    summary.style.display = "none";
    return;
  }

  const inventory = getInventory();
  const selectedItem = inventory.find(i => i.id === itemId);

  if (!selectedItem) {
    display.textContent = "KES 0.00";
    summary.style.display = "none";
    return;
  }

  const subtotal = selectedItem.price * quantity;
  const deliveryFee = DELIVERY_FEES[zoneKey]?.fee || 0;
  const totalCost = subtotal + deliveryFee;

  display.textContent = `KES ${totalCost.toLocaleString("en-KE", { minimumFractionDigits: 2 })}`;

  summary.style.display = "block";
  document.getElementById("sumItemName").textContent = selectedItem.name;
  document.getElementById("sumUnitPrice").textContent = `KES ${selectedItem.price.toLocaleString()}`;
  document.getElementById("sumQty").textContent = quantity;
  document.getElementById("sumSubtotal").textContent = `KES ${subtotal.toLocaleString()}`;
  document.getElementById("sumDelivery").textContent = `KES ${deliveryFee.toLocaleString()}`;
  document.getElementById("sumTotal").textContent = `KES ${totalCost.toLocaleString()}`;
}

// ===== BOOKING SUBMISSION =====
function handleBooking(e) {
  e.preventDefault();

  const firstName = document.getElementById("firstName").value.trim();
  const surname = document.getElementById("surname").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const category = document.getElementById("itemCategory").value;
  const itemId = document.getElementById("itemOption").value;
  const quantity = parseInt(document.getElementById("quantity").value);
  const zoneKey = document.getElementById("deliveryZone").value;
  const deliveryAddress = document.getElementById("deliveryAddress").value.trim();
  const notes = document.getElementById("notes").value.trim();

  // Validate stock levels
  const inventory = getInventory();
  const invItemIndex = inventory.findIndex(i => i.id === itemId);
  if (invItemIndex === -1) return;
  
  const selectedItem = inventory[invItemIndex];
  if (selectedItem.stock < quantity) {
    alert(`⚠️ Insufficient stock. Only ${selectedItem.stock} units of ${selectedItem.name} left.`);
    return;
  }

  const subtotal = selectedItem.price * quantity;
  const deliveryFee = DELIVERY_FEES[zoneKey]?.fee || 0;
  const totalCost = subtotal + deliveryFee;

  const randNum = Math.floor(1000 + Math.random() * 9000);
  const orderNumber = `ORD-2026-${randNum}`;

  const order = {
    id: Date.now(),
    orderNumber,
    clientName: `${firstName} ${surname}`,
    email,
    phone,
    categoryName: category === "service" ? "Service" : "Product",
    itemName: selectedItem.name,
    itemId,
    quantity,
    subtotal,
    deliveryFee,
    deliveryZone: DELIVERY_FEES[zoneKey]?.name || "Pickup",
    deliveryAddress: deliveryAddress || "N/A",
    totalCost,
    status: "pending",
    notes: notes || "None",
    date: new Date().toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" })
  };

  // 1. Save order to local storage
  const orders = getOrders();
  orders.push(order);
  localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));

  // 2. Decrement stock
  inventory[invItemIndex].stock -= quantity;
  saveInventory(inventory);

  // 3. Show success modal
  document.getElementById("modalName").textContent = order.clientName;
  document.getElementById("modalOrderNo").textContent = orderNumber;
  document.getElementById("modalItem").textContent = `${order.itemName} (x${quantity})`;
  document.getElementById("modalCost").textContent = `KES ${totalCost.toLocaleString()}`;
  document.getElementById("modalPhone").textContent = phone;
  document.getElementById("successModal").classList.add("active");

  // 4. Reset views
  document.getElementById("bookingForm").reset();
  renderStorefront();
  updateItemOptions();
}

function getOrders() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_ORDERS_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function closeModal() {
  document.getElementById("successModal").classList.remove("active");
}

// ===== ADMIN PORTAL CONTROLS =====
function openManager() {
  document.getElementById("managerOverlay").classList.add("active");
  document.getElementById("managerLogin").style.display = "block";
  document.getElementById("managerDashboard").style.display = "none";
  document.getElementById("loginError").textContent = "";
  document.getElementById("mgPassword").value = "";
}

function closeManager() {
  document.getElementById("managerOverlay").classList.remove("active");
}

function managerLogin() {
  const enteredPass = document.getElementById("mgPassword").value.trim();
  const errorEl = document.getElementById("loginError");

  if (enteredPass === ADMIN_PASSCODE) {
    errorEl.textContent = "";
    document.getElementById("managerLogin").style.display = "none";
    document.getElementById("managerDashboard").style.display = "block";
    switchTab('orders');
  } else {
    errorEl.textContent = "❌ Incorrect password. Try again.";
  }
}

// Tabs Controller
function switchTab(tabName) {
  document.getElementById("tabOrdersBtn").classList.remove("active");
  document.getElementById("tabInventoryBtn").classList.remove("active");
  document.getElementById("tabOrders").style.display = "none";
  document.getElementById("tabInventory").style.display = "none";

  if (tabName === "orders") {
    document.getElementById("tabOrdersBtn").classList.add("active");
    document.getElementById("tabOrders").style.display = "block";
    loadOrdersDashboard();
  } else if (tabName === "inventory") {
    document.getElementById("tabInventoryBtn").classList.add("active");
    document.getElementById("tabInventory").style.display = "block";
    loadInventoryDashboard();
  }
}

// Tab 1: Orders Database Listing
function loadOrdersDashboard(filter = "") {
  let orders = getOrders();
  
  if (filter) {
    const q = filter.toLowerCase();
    orders = orders.filter(o =>
      o.clientName.toLowerCase().includes(q) ||
      o.orderNumber.toLowerCase().includes(q) ||
      o.itemName.toLowerCase().includes(q) ||
      o.email.toLowerCase().includes(q)
    );
  }

  const allOrders = getOrders();
  const totalItems = allOrders.reduce((sum, o) => sum + o.quantity, 0);
  const totalRev = allOrders.reduce((sum, o) => sum + o.totalCost, 0);

  document.getElementById("totalBookings").textContent = allOrders.length;
  document.getElementById("totalItemsOrdered").textContent = totalItems;
  document.getElementById("totalRevenue").textContent = `KES ${totalRev.toLocaleString()}`;

  const tbody = document.getElementById("bookingsBody");
  const emptyState = document.getElementById("emptyState");
  tbody.innerHTML = "";

  if (orders.length === 0) {
    emptyState.style.display = "block";
    document.getElementById("bookingsTable").style.display = "none";
  } else {
    emptyState.style.display = "none";
    document.getElementById("bookingsTable").style.display = "table";

    orders.forEach((o, i) => {
      const tr = document.createElement("tr");
      const statusSelect = `
        <select onchange="updateOrderStatus(${o.id}, this.value)" class="status-pill ${getStatusClass(o.status)}">
          <option value="pending" ${o.status === "pending" ? "selected" : ""}>Pending</option>
          <option value="confirmed" ${o.status === "confirmed" ? "selected" : ""}>Confirmed</option>
          <option value="completed" ${o.status === "completed" ? "selected" : ""}>Completed</option>
        </select>
      `;

      tr.innerHTML = `
        <td>${i + 1}</td>
        <td><strong>${o.clientName}</strong></td>
        <td>
          <span style="font-size:0.8rem;display:block;">📞 ${o.phone}</span>
          <span style="font-size:0.8rem;color:#64748b;display:block;">✉️ ${o.email}</span>
        </td>
        <td>
          <strong>${o.itemName}</strong>
          <span style="font-size:0.75rem;color:#8892a4;display:block;">Cat: ${o.categoryName}</span>
          <span style="font-size:0.75rem;color:#b91c1c;display:block;max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${o.notes}">Notes: ${o.notes}</span>
        </td>
        <td><strong>${o.quantity}</strong></td>
        <td>KES ${o.subtotal.toLocaleString()}</td>
        <td>
          <span style="font-size:0.8rem;display:block;">Zone: ${o.deliveryZone}</span>
          <span style="font-size:0.75rem;color:#64748b;display:block;max-width:160px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${o.deliveryAddress}">Addr: ${o.deliveryAddress}</span>
        </td>
        <td><strong>KES ${o.totalCost.toLocaleString()}</strong></td>
        <td>${statusSelect}</td>
        <td><button class="delete-row" onclick="deleteOrder(${o.id})" title="Delete">🗑</button></td>
      `;
      tbody.appendChild(tr);
    });
  }
}

function getStatusClass(status) {
  if (status === "confirmed") return "status-confirmed";
  if (status === "completed") return "status-completed";
  return "status-pending";
}

function updateOrderStatus(orderId, newStatus) {
  const orders = getOrders();
  const idx = orders.findIndex(o => o.id === orderId);
  if (idx !== -1) {
    orders[idx].status = newStatus;
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
    loadOrdersDashboard();
  }
}

function filterBookings() {
  const q = document.getElementById("searchInput").value;
  loadOrdersDashboard(q);
}

function deleteOrder(id) {
  if (!confirm("Are you sure you want to delete this order? This cannot be undone.")) return;
  const updated = getOrders().filter(o => o.id !== id);
  localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(updated));
  loadOrdersDashboard(document.getElementById("searchInput").value);
}

function clearAllData() {
  if (!confirm("⚠️ Warning: Delete ALL logged orders? This cannot be undone!")) return;
  localStorage.removeItem(STORAGE_ORDERS_KEY);
  loadOrdersDashboard();
}

function exportCSV() {
  const bookings = getOrders();
  if (bookings.length === 0) {
    alert("No orders available to export.");
    return;
  }

  const headers = ["#", "Order Number", "Client Name", "Email", "Phone", "Category", "Item Ordered", "Quantity", "Subtotal (KES)", "Delivery Zone", "Delivery Address", "Total Cost (KES)", "Status", "Date"];
  const rows = bookings.map((o, idx) => [
    idx + 1,
    o.orderNumber,
    o.clientName,
    o.email,
    o.phone,
    o.categoryName,
    o.itemName,
    o.quantity,
    o.subtotal,
    o.deliveryZone,
    `"${o.deliveryAddress}"`,
    o.totalCost,
    o.status,
    o.date
  ]);

  const csvContent = [headers, ...rows].map(r => r.join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `milax-orders-${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Tab 2: Inventory Management Listing & Alerts
function loadInventoryDashboard() {
  const inventory = getInventory();
  const tbody = document.getElementById("inventoryBody");
  tbody.innerHTML = "";

  inventory.forEach(item => {
    const isLow = item.stock <= item.threshold;
    const statusText = isLow ? `<span class="alert-low">LOW STOCK</span>` : `<span class="alert-ok">HEALTHY</span>`;
    const visibilityText = item.visible ? "Visible" : "Hidden";
    const visibilityClass = item.visible ? "" : "hidden-item";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <input type="text" class="name-input" value="${item.name}" onchange="updateItemName('${item.id}', this.value)" style="width:180px; border:1px solid #cbd5e1; padding:0.35rem 0.5rem; border-radius:6px; font-weight: 600;" />
      </td>
      <td>
        <select onchange="updateItemCategory('${item.id}', this.value)" style="border:1px solid #cbd5e1; padding:0.35rem 0.5rem; border-radius:6px; font-weight: 500;">
          <option value="product" ${item.category === "product" ? "selected" : ""}>Product</option>
          <option value="service" ${item.category === "service" ? "selected" : ""}>Service</option>
        </select>
      </td>
      <td>
        <span style="font-weight: 500; font-size: 0.8rem; color:#64748b; margin-right: 2px;">KES</span>
        <input type="number" class="price-input" value="${item.price}" min="0" onchange="updateItemPrice('${item.id}', this.value)" style="width:100px; border:1px solid #cbd5e1; padding:0.35rem 0.5rem; border-radius:6px; font-weight: 600;" />
      </td>
      <td>
        <input type="number" class="stock-input" value="${item.stock}" min="0" onchange="updateItemStock('${item.id}', this.value)" style="width:80px; border:1px solid #cbd5e1; padding:0.35rem 0.5rem; border-radius:6px; font-weight: 600;" />
      </td>
      <td>
        <input type="number" class="threshold-input" value="${item.threshold}" min="0" onchange="updateItemThreshold('${item.id}', this.value)" style="width:80px; border:1px solid #cbd5e1; padding:0.35rem 0.5rem; border-radius:6px; font-weight: 600;" />
      </td>
      <td>${statusText}</td>
      <td>
        <button class="visibility-toggle ${visibilityClass}" onclick="toggleItemVisibility('${item.id}')">${visibilityText}</button>
      </td>
      <td>
        <button class="delete-row" onclick="deleteInventoryItem('${item.id}')" title="Delete">🗑</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// Add New Product/Service Handler
function handleAddNewItem(e) {
  e.preventDefault();

  const name = document.getElementById("addName").value.trim();
  const category = document.getElementById("addCategory").value;
  const price = parseFloat(document.getElementById("addPrice").value) || 0;
  const stock = parseInt(document.getElementById("addStock").value) || 0;
  const threshold = parseInt(document.getElementById("addThreshold").value) || 0;

  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();

  const newItem = {
    id,
    name,
    category,
    price,
    stock,
    threshold,
    visible: true,
    icon: category === "service" ? "⚙️" : "📦",
    description: category === "service" ? "Custom professional service offered by Milax." : "Quality supply item from Milax stationery catalog."
  };

  const inventory = getInventory();
  inventory.push(newItem);
  saveInventory(inventory);

  document.getElementById("addItemForm").reset();

  renderStorefront();
  updateItemOptions();
  loadInventoryDashboard();
}

function updateItemName(itemId, newName) {
  const inventory = getInventory();
  const idx = inventory.findIndex(i => i.id === itemId);
  if (idx !== -1) {
    inventory[idx].name = newName.trim();
    saveInventory(inventory);
    renderStorefront();
    updateItemOptions();
    loadInventoryDashboard();
  }
}

function updateItemCategory(itemId, newCat) {
  const inventory = getInventory();
  const idx = inventory.findIndex(i => i.id === itemId);
  if (idx !== -1) {
    inventory[idx].category = newCat;
    saveInventory(inventory);
    renderStorefront();
    updateItemOptions();
    loadInventoryDashboard();
  }
}

function updateItemPrice(itemId, newPrice) {
  const inventory = getInventory();
  const idx = inventory.findIndex(i => i.id === itemId);
  if (idx !== -1) {
    inventory[idx].price = Math.max(0, parseFloat(newPrice) || 0);
    saveInventory(inventory);
    renderStorefront();
    updateItemOptions();
    loadInventoryDashboard();
  }
}

function updateItemStock(itemId, quantity) {
  const inventory = getInventory();
  const idx = inventory.findIndex(i => i.id === itemId);
  if (idx !== -1) {
    inventory[idx].stock = Math.max(0, parseInt(quantity) || 0);
    saveInventory(inventory);
    renderStorefront();
    updateItemOptions();
    loadInventoryDashboard();
  }
}

function updateItemThreshold(itemId, newThreshold) {
  const inventory = getInventory();
  const idx = inventory.findIndex(i => i.id === itemId);
  if (idx !== -1) {
    inventory[idx].threshold = Math.max(0, parseInt(newThreshold) || 0);
    saveInventory(inventory);
    renderStorefront();
    updateItemOptions();
    loadInventoryDashboard();
  }
}

function toggleItemVisibility(itemId) {
  const inventory = getInventory();
  const idx = inventory.findIndex(i => i.id === itemId);
  if (idx !== -1) {
    inventory[idx].visible = !inventory[idx].visible;
    saveInventory(inventory);
    renderStorefront();
    updateItemOptions();
    loadInventoryDashboard();
  }
}

function deleteInventoryItem(itemId) {
  if (!confirm("Are you sure you want to delete this catalog item? It will be removed from products/services listing.")) return;
  const inventory = getInventory().filter(i => i.id !== itemId);
  saveInventory(inventory);
  renderStorefront();
  updateItemOptions();
  loadInventoryDashboard();
}

// ===== NAVBAR SCROLL HIGHLIGHT =====
function highlightNavOnScroll() {
  const sections = document.querySelectorAll("section[id]");
  const links = document.querySelectorAll(".nav-link");
  window.addEventListener("scroll", () => {
    let current = "";
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 120) {
        current = sec.id;
      }
    });
    links.forEach(l => {
      l.classList.remove("active");
      if (l.getAttribute("href") === `#${current}`) {
        l.classList.add("active");
      }
    });
  });
}

// ===== MOBILE NAV TOGGLE =====
function toggleMenu() {
  document.querySelector(".nav-links").classList.toggle("open");
}

document.getElementById("successModal").addEventListener("click", function(e) {
  if (e.target === this) closeModal();
});
document.getElementById("managerOverlay").addEventListener("click", function(e) {
  if (e.target === this) closeManager();
});

const STORAGE_KEY = "tdlg-cart";

function readCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function writeCart(cart) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function upsertCart(slug) {
  const cart = readCart();
  const existing = cart.find((item) => item.slug === slug);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ slug, quantity: 1 });
  }
  writeCart(cart);
  return cart;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN").format(value) + " ₫";
}

function formatDuration(totalSeconds) {
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  return days > 0 ? `${days}d ${hh}:${mm}:${ss}` : `${hh}:${mm}:${ss}`;
}

function setFeedback(node, message, ok = true) {
  if (!node) return;
  node.textContent = message;
  node.classList.toggle("is-error", !ok);
}

function bindCartButtons() {
  document.querySelectorAll("[data-add-to-cart]").forEach((button) => {
    button.addEventListener("click", () => {
      const slug = button.getAttribute("data-add-to-cart");
      upsertCart(slug);
      button.textContent = "Đã thêm";
      setTimeout(() => {
        button.textContent = button.classList.contains("ghost-button") ? "Thêm giỏ" : "Thêm vào giỏ";
      }, 1200);
    });
  });
}

function bindFlashScroller() {
  const rail = document.querySelector("#flash-rail");
  const prev = document.querySelector("#flash-prev");
  const next = document.querySelector("#flash-next");
  if (!rail || !prev || !next) return;
  prev.addEventListener("click", () => rail.scrollBy({ left: -320, behavior: "smooth" }));
  next.addEventListener("click", () => rail.scrollBy({ left: 320, behavior: "smooth" }));
}

function tickTimers() {
  document.querySelectorAll(".deal-timer").forEach((timer) => {
    const current = Number(timer.dataset.seconds || 0);
    const next = current > 0 ? current - 1 : 0;
    timer.dataset.seconds = String(next);
    timer.textContent = formatDuration(next);
  });
}

function bindNewsletterForm() {
  const form = document.querySelector("[data-newsletter-form]");
  const feedback = document.querySelector("[data-newsletter-feedback]");
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const email = String(formData.get("email") || "").trim();
    const response = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await response.json();
    setFeedback(feedback, data.message || data.error, response.ok);
    if (response.ok) form.reset();
  });
}

function bindCustomForm() {
  const form = document.querySelector("[data-custom-form]");
  const feedback = document.querySelector("[data-custom-feedback]");
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());
    const response = await fetch("/api/custom-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    setFeedback(feedback, data.message || data.error, response.ok);
    if (response.ok) form.reset();
  });
}

async function renderCheckoutSummary(voucherCode = "") {
  const itemsNode = document.querySelector("[data-cart-items]");
  const summaryNode = document.querySelector("[data-cart-summary]");
  if (!itemsNode || !summaryNode) return null;

  const cart = readCart();
  if (!cart.length) {
    itemsNode.innerHTML = "<p>Giỏ hàng đang trống. Hãy thêm sản phẩm từ catalog hoặc trang chi tiết.</p>";
    summaryNode.innerHTML = "";
    return null;
  }

  const response = await fetch("/api/cart/quote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: cart, voucherCode }),
  });
  const quote = await response.json();

  itemsNode.innerHTML = quote.items
    .map(
      (item) => `
        <div class="cart-line">
          <div>
            <strong>${item.name}</strong>
            <p>Số lượng: ${item.quantity}</p>
          </div>
          <span>${formatCurrency(item.lineTotal)}</span>
        </div>
      `
    )
    .join("");

  summaryNode.innerHTML = `
    <div class="cart-line"><span>Tạm tính</span><strong>${formatCurrency(quote.subtotal)}</strong></div>
    <div class="cart-line"><span>Giảm giá</span><strong>- ${formatCurrency(quote.discount)}</strong></div>
    <div class="cart-line"><span>Vận chuyển</span><strong>${formatCurrency(quote.shipping)}</strong></div>
    <div class="cart-line total"><span>Tổng</span><strong>${formatCurrency(quote.total)}</strong></div>
    ${quote.appliedVoucher ? `<p class="chip">Đã áp mã ${quote.appliedVoucher}</p>` : ""}
  `;

  return quote;
}

function bindCheckoutForm() {
  const form = document.querySelector("[data-checkout-form]");
  const feedback = document.querySelector("[data-checkout-feedback]");
  if (!form) return;

  const voucherInput = form.querySelector('input[name="voucherCode"]');
  if (voucherInput) {
    voucherInput.addEventListener("input", () => {
      renderCheckoutSummary(voucherInput.value);
    });
  }

  renderCheckoutSummary(voucherInput ? voucherInput.value : "");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const cart = readCart();
    const formData = new FormData(form);
    const payload = {
      customer: {
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        address: formData.get("address"),
      },
      voucherCode: formData.get("voucherCode"),
      items: cart,
    };

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      setFeedback(feedback, data.error || "Không thể tạo đơn hàng.", false);
      return;
    }

    writeCart([]);
    await renderCheckoutSummary("");
    setFeedback(feedback, `Đặt hàng thành công. Mã đơn: ${data.orderId}`, true);
    form.reset();
  });
}

function bindMinigame() {
  const result = document.querySelector("[data-minigame-result]");
  if (!result) return;
  const vouchers = window.__SITE__?.vouchers || [];
  document.querySelectorAll("[data-crate]").forEach((button) => {
    button.addEventListener("click", () => {
      const picked = vouchers[Math.floor(Math.random() * vouchers.length)];
      result.textContent = `Bạn mở ${button.textContent} và nhận ${picked.code}: ${picked.description}`;
    });
  });
}

function bindAdminLoginForm() {
  const form = document.querySelector("[data-admin-login-form]");
  const feedback = document.querySelector("[data-admin-login-feedback]");
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      setFeedback(feedback, data.error || "Không thể đăng nhập admin.", false);
      return;
    }
    window.location.href = data.next || "/admin";
  });
}

function bindAdminProductForm() {
  const form = document.querySelector("[data-admin-product-form]");
  const feedback = document.querySelector("[data-admin-product-feedback]");
  const resetButton = document.querySelector("[data-admin-product-reset]");
  if (!form) return;
  if (resetButton) {
    resetButton.addEventListener("click", () => {
      fillProductForm();
      setFeedback(feedback, "");
    });
  }
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const payload = adminProductPayloadFromForm(form);
    const isEdit = payload.mode === "edit" && payload.originalSlug;
    const response = await fetch(isEdit ? `/api/admin/products/${payload.originalSlug}` : "/api/admin/products", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      setFeedback(feedback, data.error || "Không thể lưu sản phẩm.", false);
      return;
    }
    fillProductForm();
    setFeedback(feedback, isEdit ? "Đã cập nhật sản phẩm." : "Đã tạo sản phẩm.");
    loadAdmin();
  });
}

function adminStatusSelect(options, current) {
  return `
    <select data-status-select>
      ${options.map((status) => `<option value="${status}" ${status === current ? "selected" : ""}>${status}</option>`).join("")}
    </select>
  `;
}

function adminProductPayloadFromForm(form) {
  const formData = new FormData(form);
  return {
    mode: formData.get("mode"),
    originalSlug: formData.get("originalSlug"),
    name: String(formData.get("name") || "").trim(),
    slug: String(formData.get("slug") || "").trim(),
    category: String(formData.get("category") || "").trim(),
    categorySlug: String(formData.get("categorySlug") || "").trim(),
    price: Number(formData.get("price") || 0),
    compareAt: Number(formData.get("compareAt") || 0),
    stock: Number(formData.get("stock") || 0),
    image: String(formData.get("image") || "").trim(),
    summary: String(formData.get("summary") || "").trim(),
    gallery: String(formData.get("galleryText") || "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    featured: formData.get("featured") === "on",
    isActive: formData.get("isActive") === "on",
  };
}

function fillProductForm(product = null) {
  const form = document.querySelector("[data-admin-product-form]");
  if (!form) return;
  form.reset();
  form.elements.mode.value = product ? "edit" : "create";
  form.elements.originalSlug.value = product?.slug || "";
  form.elements.name.value = product?.name || "";
  form.elements.slug.value = product?.slug || "";
  form.elements.category.value = product?.category || "";
  form.elements.categorySlug.value = product?.categorySlug || "";
  form.elements.price.value = product?.price ?? "";
  form.elements.compareAt.value = product?.compareAt ?? "";
  form.elements.stock.value = product?.stock ?? 0;
  form.elements.image.value = product?.image || "";
  form.elements.summary.value = product?.summary || "";
  form.elements.galleryText.value = Array.isArray(product?.gallery) ? product.gallery.join("\n") : "";
  form.elements.featured.checked = Boolean(product?.featured);
  form.elements.isActive.checked = product ? product.isActive !== false : true;
}

async function loadAdmin() {
  const metricsNode = document.querySelector("[data-admin-metrics]");
  if (!metricsNode) return;

  const response = await fetch("/api/admin/summary");
  if (response.status === 401) {
    window.location.href = "/admin/login";
    return;
  }
  const data = await response.json();

  metricsNode.innerHTML = `
    <article class="metric-card"><strong>${data.metrics.products}</strong><span>Products</span></article>
    <article class="metric-card"><strong>${data.metrics.activeProducts}</strong><span>Active products</span></article>
    <article class="metric-card"><strong>${data.metrics.orders}</strong><span>Orders</span></article>
    <article class="metric-card"><strong>${data.metrics.users}</strong><span>Users</span></article>
  `;

  const productsNode = document.querySelector("[data-admin-products]");
  if (productsNode) {
    productsNode.innerHTML = data.products.length
      ? data.products.map((product) => `
        <tr>
          <td><strong>${product.name}</strong><div class="cell-sub">${product.slug}</div><div class="cell-sub">${product.category}</div></td>
          <td>${formatCurrency(product.price)}<div class="cell-sub">So sánh: ${formatCurrency(product.compareAt)}</div></td>
          <td>${product.stock}</td>
          <td><span class="status-pill ${product.isActive !== false ? "status-done" : "status-cancelled"}">${product.isActive !== false ? "active" : "hidden"}</span>${product.featured ? '<div class="cell-sub">featured</div>' : ""}</td>
          <td><img class="admin-thumb" src="${product.image}" alt="${product.name}" /></td>
          <td><div class="admin-inline-actions"><button class="ghost-button admin-action" type="button" data-edit-product="${product.slug}">Sửa</button><button class="ghost-button admin-action" type="button" data-delete-product="${product.slug}">Xóa</button></div></td>
        </tr>`).join("")
      : '<tr><td colspan="6">Chưa có sản phẩm.</td></tr>';
  }

  const ordersNode = document.querySelector("[data-admin-orders]");
  ordersNode.innerHTML = data.orders.length
    ? data.orders.map((order) => `
      <tr>
        <td><strong>${order.id}</strong><div class="cell-sub">${new Date(order.createdAt).toLocaleString("vi-VN")}</div></td>
        <td>${order.customer.name}<div class="cell-sub">${order.customer.phone}</div></td>
        <td>${formatCurrency(order.quote.total)}</td>
        <td><span class="status-pill status-${order.status}">${order.status}</span></td>
        <td>
          <div class="admin-inline-actions">
            ${adminStatusSelect(["pending", "processing", "done", "cancelled"], order.status)}
            <button class="ghost-button admin-action" type="button" data-update-order="${order.id}">Lưu</button>
          </div>
        </td>
      </tr>`).join("")
    : '<tr><td colspan="5">Chưa có đơn hàng.</td></tr>';

  const customNode = document.querySelector("[data-admin-custom]");
  customNode.innerHTML = data.customRequests.length
    ? data.customRequests.map((item) => `
      <tr>
        <td>${item.name}<div class="cell-sub">${item.email}</div></td>
        <td>${item.productType}<div class="cell-sub">${item.details}</div></td>
        <td>${item.budget || "Chưa ghi"}</td>
        <td><span class="status-pill status-${item.status || "new"}">${item.status || "new"}</span></td>
        <td>
          <div class="admin-inline-actions">
            ${adminStatusSelect(["new", "reviewing", "quoted", "done", "cancelled"], item.status || "new")}
            <button class="ghost-button admin-action" type="button" data-update-custom="${item.id}">Lưu</button>
          </div>
        </td>
      </tr>`).join("")
    : '<tr><td colspan="5">Chưa có yêu cầu custom.</td></tr>';

  const newsletterNode = document.querySelector("[data-admin-newsletter]");
  newsletterNode.innerHTML = data.newsletter.length
    ? data.newsletter.map((item) => `
      <tr>
        <td>${item.email}</td>
        <td>${new Date(item.createdAt).toLocaleString("vi-VN")}</td>
      </tr>`).join("")
    : '<tr><td colspan="2">Chưa có email đăng ký.</td></tr>';

  const accountsNode = document.querySelector("[data-admin-accounts]");
  if (accountsNode) {
    accountsNode.innerHTML = data.accounts.length
      ? data.accounts.map((item) => `<tr><td>${item.username}</td><td>${item.email}</td><td>${item.role}</td></tr>`).join("")
      : '<tr><td colspan="3">Chưa có tài khoản admin.</td></tr>';
  }

  const usersNode = document.querySelector("[data-admin-users]");
  if (usersNode) {
    usersNode.innerHTML = data.users.length
      ? data.users.map((item) => `<tr><td>${item.name}</td><td>${item.source}</td><td>${item.email}${item.phone ? `<div class="cell-sub">${item.phone}</div>` : ""}</td></tr>`).join("")
      : '<tr><td colspan="3">Chưa có user phát sinh.</td></tr>';
  }

  const overviewNode = document.querySelector("[data-admin-overview]");
  overviewNode.innerHTML = `
    <div class="overview-group">
      <h3>Public routes</h3>
      <div class="overview-tags">${data.overview.publicRoutes.map((route) => `<span class="chip">${route}</span>`).join("")}</div>
    </div>
    <div class="overview-group">
      <h3>API routes</h3>
      <div class="overview-tags">${data.overview.apiRoutes.map((route) => `<span class="chip">${route}</span>`).join("")}</div>
    </div>
    <div class="overview-group">
      <button class="ghost-button admin-action" type="button" data-admin-logout>Đăng xuất</button>
    </div>
  `;

  document.querySelectorAll("[data-update-order]").forEach((button) => {
    button.addEventListener("click", async () => {
      const status = button.parentElement.querySelector("[data-status-select]").value;
      const response = await fetch(`/api/admin/orders/${button.getAttribute("data-update-order")}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) {
        alert(data.error || "Không thể cập nhật đơn hàng.");
        return;
      }
      loadAdmin();
    });
  });

  document.querySelectorAll("[data-update-custom]").forEach((button) => {
    button.addEventListener("click", async () => {
      const status = button.parentElement.querySelector("[data-status-select]").value;
      const response = await fetch(`/api/admin/custom-requests/${button.getAttribute("data-update-custom")}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) {
        alert(data.error || "Không thể cập nhật yêu cầu custom.");
        return;
      }
      loadAdmin();
    });
  });

  document.querySelectorAll("[data-edit-product]").forEach((button) => {
    button.addEventListener("click", () => {
      const product = data.products.find((item) => item.slug === button.getAttribute("data-edit-product"));
      fillProductForm(product);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  document.querySelectorAll("[data-delete-product]").forEach((button) => {
    button.addEventListener("click", async () => {
      const slug = button.getAttribute("data-delete-product");
      if (!confirm(`Xóa sản phẩm ${slug}?`)) return;
      const response = await fetch(`/api/admin/products/${slug}`, { method: "DELETE" });
      const payload = await response.json();
      if (!response.ok) {
        alert(payload.error || "Không thể xóa sản phẩm.");
        return;
      }
      fillProductForm();
      loadAdmin();
    });
  });

  const logoutButton = document.querySelector("[data-admin-logout]");
  if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
      await fetch("/api/admin/logout", { method: "POST" });
      window.location.href = "/admin/login";
    });
  }
}

bindCartButtons();
bindFlashScroller();
bindNewsletterForm();
bindCustomForm();
bindCheckoutForm();
bindMinigame();
bindAdminLoginForm();
bindAdminProductForm();
loadAdmin();
tickTimers();
setInterval(tickTimers, 1000);

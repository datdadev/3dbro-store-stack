import express from "express";
import path from "node:path";
import fs from "node:fs/promises";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import {
  site,
  categories,
  products,
  guides,
  videos,
  vouchers,
  policies,
  flashDeals,
  featuredCollections,
} from "./src/data/site.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = Number(process.env.PORT || 4173);
const runtimeDir = path.join(__dirname, "data", "runtime");
const newsletterFile = path.join(runtimeDir, "newsletter.json");
const customFile = path.join(runtimeDir, "custom-requests.json");
const ordersFile = path.join(runtimeDir, "orders.json");
const accountsFile = path.join(runtimeDir, "accounts.json");
const productsFile = path.join(runtimeDir, "products.json");
const adminSessions = new Map();

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/assets", express.static(path.join(__dirname, "public")));

function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN").format(value) + " ₫";
}

function hashPassword(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  return Object.fromEntries(
    header
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf("=");
        return [part.slice(0, index), decodeURIComponent(part.slice(index + 1))];
      })
  );
}

function getSessionAccount(req) {
  const token = parseCookies(req).admin_session;
  return token ? adminSessions.get(token) || null : null;
}

function requireAdminPage(req, res, next) {
  if (getSessionAccount(req)) {
    next();
    return;
  }
  res.redirect(`/admin/login?next=${encodeURIComponent(req.originalUrl || "/admin")}`);
}

function requireAdminApi(req, res, next) {
  if (getSessionAccount(req)) {
    next();
    return;
  }
  res.status(401).json({ error: "Bạn cần đăng nhập admin." });
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function productUrl(product) {
  return `/product/${product.slug}`;
}

function isActivePath(currentPath, href) {
  if (href === "/") return currentPath === "/";
  return currentPath.startsWith(href);
}

function queryProducts({ category, q }) {
  return products.filter((product) => {
    if (product.isActive === false) return false;
    const okCategory = !category || product.categorySlug === category;
    const haystack = `${product.name} ${product.category} ${product.summary}`.toLowerCase();
    const okQuery = !q || haystack.includes(q.toLowerCase());
    return okCategory && okQuery;
  });
}

function normalizeProduct(product) {
  return {
    ...product,
    stock: Number(product.stock ?? product.quantity ?? 12),
    isActive: product.isActive !== false,
    featured: Boolean(product.featured),
    gallery: Array.isArray(product.gallery) ? product.gallery.filter(Boolean) : [product.image].filter(Boolean),
    highlights: Array.isArray(product.highlights) ? product.highlights : [],
    story: Array.isArray(product.story) ? product.story : [],
    specs: product.specs && typeof product.specs === "object" ? product.specs : {},
  };
}

async function syncProductsFromRuntime() {
  const raw = JSON.parse(await fs.readFile(productsFile, "utf8"));
  const normalized = raw.map(normalizeProduct);
  products.splice(0, products.length, ...normalized);
}

async function saveProductsRuntime() {
  await fs.writeFile(productsFile, JSON.stringify(products, null, 2), "utf8");
}

function buildMeta({ title, description, image = site.shareImage, path = "/" }) {
  const url = `${site.origin}${path}`;
  return `
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(url)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(image)}" />
    <link rel="canonical" href="${escapeHtml(url)}" />
  `;
}

function header(currentPath) {
  const nav = [
    ["/minigame", "miniGame"],
    ["/product", "Danh mục"],
    ["/custom", "Custom"],
    ["/guide", "Tra cứu đơn"],
    ["/guide", "Trung Tâm Bảo Hành"],
  ];

  return `
    <header class="site-header">
      <div class="container nav-shell">
        <a class="brand" href="/">${escapeHtml(site.brand)}</a>
        <nav class="main-nav" aria-label="Điều hướng chính">
          ${nav
            .map(
              ([href, label]) =>
                `<a class="${isActivePath(currentPath, href) ? "is-active" : ""}" href="${href}">${label}</a>`
            )
            .join("")}
        </nav>
        <div class="nav-actions">
          <a class="nav-mini" href="/product?q=ak">Tìm kiếm</a>
          <a class="nav-mini" href="/checkout">Giỏ hàng</a>
          <a href="/guide">Hướng dẫn</a>
          <a href="/custom">Yêu cầu custom</a>
          <a href="/admin">Admin</a>
        </div>
      </div>
    </header>
  `;
}

function footer() {
  return `
    <footer class="site-footer">
      <div class="container footer-grid">
        <div>
          <a class="brand footer-brand" href="/">${escapeHtml(site.brand)}</a>
          <p>${escapeHtml(site.description)}</p>
          <p>${escapeHtml(site.address)}</p>
        </div>
        <div>
          <h3>Liên hệ</h3>
          <ul>
            <li>Hotline: ${escapeHtml(site.hotline)}</li>
            <li>Email: ${escapeHtml(site.email)}</li>
            <li><a href="${escapeHtml(site.socials.shopee)}">Shopee</a></li>
            <li><a href="${escapeHtml(site.socials.youtube)}">YouTube</a></li>
          </ul>
        </div>
        <div>
          <h3>Nội dung</h3>
          <ul>
            <li><a href="/hotdeal">Hot deal</a></li>
            <li><a href="/voucher">Voucher</a></li>
            <li><a href="/minigame">Minigame</a></li>
            <li><a href="/guide">Guide</a></li>
          </ul>
        </div>
        <div>
          <h3>Nhận cập nhật</h3>
          <p>Nhận thông tin ra mắt mô hình mới và ưu đãi theo tuần.</p>
          <form class="subscribe-form" data-newsletter-form>
            <input name="email" type="email" placeholder="Nhập email của bạn" aria-label="Email của bạn" required />
            <button type="submit">Đăng ký</button>
          </form>
          <p class="form-feedback" data-newsletter-feedback></p>
        </div>
      </div>
    </footer>
  `;
}

function adminCard(title, subtitle, body) {
  return `
    <section class="panel-card admin-card">
      <div class="admin-card-head">
        <div>
          <h2>${escapeHtml(title)}</h2>
          <p>${escapeHtml(subtitle)}</p>
        </div>
      </div>
      ${body}
    </section>
  `;
}

function sectionTitle(eyebrow, title, actionHtml = "") {
  return `
    <div class="section-head">
      <div>
        <p class="eyebrow">${escapeHtml(eyebrow)}</p>
        <h2>${escapeHtml(title)}</h2>
      </div>
      ${actionHtml}
    </div>
  `;
}

function dealCard(deal, index) {
  const product = products.find((item) => item.slug === deal.productSlug);
  if (!product) return "";
  return `
    <article class="deal-card">
      <div class="deal-timer" data-seconds="${deal.refreshSeconds + index * 247}">00:00:00</div>
      <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" />
      <div class="deal-body">
        <div class="deal-index">#0${index + 1}</div>
        <div class="deal-tag">Mega Discount</div>
        <div class="discount"><strong>${deal.discountPercent}%</strong><span>OFF</span></div>
        <h3 class="deal-name">${escapeHtml(product.name)}</h3>
        <div class="price-row">
          <strong>${formatCurrency(product.price)}</strong>
          <s>${formatCurrency(product.compareAt)}</s>
        </div>
        <div class="button-row">
          <a class="pill-button" href="${productUrl(product)}">Xem sản phẩm</a>
          <button class="ghost-button" type="button" data-add-to-cart="${escapeHtml(product.slug)}">Thêm vào giỏ</button>
        </div>
      </div>
    </article>
  `;
}

function productCard(product) {
  return `
    <article class="product-card">
      <a href="${productUrl(product)}"><img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" /></a>
      <div class="product-body">
        <span class="product-category">${escapeHtml(product.category)}</span>
        <h3 class="product-name"><a href="${productUrl(product)}">${escapeHtml(product.name)}</a></h3>
        <p class="product-summary">${escapeHtml(product.summary)}</p>
        <div class="price-row">
          <strong>${formatCurrency(product.price)}</strong>
          <s>${formatCurrency(product.compareAt)}</s>
        </div>
        <div class="button-row">
          <a class="pill-button" href="${productUrl(product)}">Chi tiết</a>
          <button class="ghost-button" type="button" data-add-to-cart="${escapeHtml(product.slug)}">Thêm giỏ</button>
        </div>
      </div>
    </article>
  `;
}

function guideCard(guide) {
  return `
    <article class="guide-card">
      <span class="chip">${escapeHtml(guide.category)}</span>
      <h3><a href="/guide/${guide.slug}">${escapeHtml(guide.title)}</a></h3>
      <p>${escapeHtml(guide.excerpt)}</p>
      <a class="text-link" href="/guide/${guide.slug}">Xem hướng dẫn</a>
    </article>
  `;
}

function videoCard(video) {
  return `
    <article class="video-card">
      <a href="${escapeHtml(video.watchUrl)}"><img src="${escapeHtml(video.thumbnail)}" alt="${escapeHtml(video.title)}" /></a>
      <div class="video-body">
        <h3><a href="${escapeHtml(video.watchUrl)}">${escapeHtml(video.title)}</a></h3>
        <p>${escapeHtml(video.durationLabel)} • ${escapeHtml(video.viewsLabel)}</p>
      </div>
    </article>
  `;
}

function categoryCard(category, large = false) {
  return `
    <article class="category-card ${large ? "is-large" : ""}">
      <img src="${escapeHtml(category.image)}" alt="${escapeHtml(category.label)}" />
      <div class="overlay"></div>
      <div class="category-copy">
        <h3>${escapeHtml(category.label)}</h3>
        <p>${escapeHtml(category.description)}</p>
        <a class="text-link" href="/product?category=${escapeHtml(category.slug)}">Xem danh mục</a>
      </div>
    </article>
  `;
}

function voucherCard(voucher) {
  return `
    <article class="voucher-card">
      <span class="chip">${escapeHtml(voucher.scope)}</span>
      <h3>${escapeHtml(voucher.code)}</h3>
      <p>${escapeHtml(voucher.description)}</p>
      <div class="voucher-meta">
        <strong>${voucher.type === "percentage" ? voucher.value + "%" : formatCurrency(voucher.value)}</strong>
        <span>Đơn từ ${formatCurrency(voucher.minOrderValue)}</span>
      </div>
    </article>
  `;
}

function baseLayout({ currentPath, title, description, body, image, path: canonicalPath = currentPath }) {
  return `<!DOCTYPE html>
  <html lang="vi">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      ${buildMeta({ title, description, image, path: canonicalPath })}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
      <link href="https://fonts.googleapis.com/css2?family=Barlow:ital,wght@0,400;0,500;0,700;0,900;1,700;1,900&family=Montserrat:ital,wght@0,600;0,700;0,900;1,700;1,900&display=swap" rel="stylesheet" />
      <link rel="stylesheet" href="/assets/styles.css" />
      <script>window.__SITE__ = ${JSON.stringify({
        origin: site.origin,
        brand: site.brand,
        products: products.map((product) => ({
          slug: product.slug,
          name: product.name,
          price: product.price,
          image: product.image,
        })),
        vouchers,
      })};</script>
    </head>
    <body>
      ${header(currentPath)}
      ${body}
      ${footer()}
      <script src="/assets/client.js" defer></script>
    </body>
  </html>`;
}

function homePage(currentPath) {
  const featuredProducts = products.filter((product) => product.featured).slice(0, 8);
  return baseLayout({
    currentPath,
    title: `${site.brand} | Mô hình, custom và trưng bày in 3D`,
    description: site.description,
    body: `
      <main>
        <section class="hero-section">
          <div class="container hero-shell">
            <div class="hero-copy">
              <p class="eyebrow">Vũ trụ ưu đãi cực hạn</p>
              <h1><span>FAST</span><span class="accent">DEALS</span></h1>
              <div class="hero-panel">
                <h2>Deal ngon <span>mỗi ngày</span></h2>
                <p>Dữ liệu seed bám theo sitemap và nội dung public đã crawl, đồng thời thêm backend hợp lý cho bán hàng và nội dung.</p>
                <div class="hero-actions">
                  <a class="pill-button" href="/hotdeal">Mở hot deal</a>
                  <a class="ghost-button" href="/product">Xem catalog</a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="content-section">
          <div class="container">
            ${sectionTitle("Flash picks", "Ưu đãi nổi bật", '<div class="scroller-actions"><button id="flash-prev" type="button">←</button><button id="flash-next" type="button">→</button></div>')}
            <div class="flash-rail" id="flash-rail">
              ${flashDeals.map((deal, index) => dealCard(deal, index)).join("")}
            </div>
          </div>
        </section>

        <section class="content-section feature-section">
          <div class="container feature-shell">
            <div class="feature-copy">
              <p class="eyebrow">Newest series</p>
              <h2>Pegboard trưng bày phụ kiện</h2>
              <span class="flag">NEW</span>
              <p class="feature-text">Bản rebuild dùng cùng tinh thần thị giác của site gốc: nền đen, chữ nghiêng đậm, nhấn cam đỏ và card bo lớn; đồng thời thêm các route thật cho bán hàng, nội dung và checkout.</p>
              <div class="feature-price">
                <strong>${formatCurrency(48380)}</strong>
                <span>-18%</span>
              </div>
              <a class="pill-button" href="/custom">Yêu cầu custom</a>
            </div>
            <div class="feature-media">
              <img src="https://res.cloudinary.com/dzxmgkzim/image/upload/v1772691951/thiendanglamgi/hlp7uv2c3hkzkgrcrswn.jpg" alt="Pegboard trưng bày phụ kiện" />
              <div class="coords">LOC 10.7626° N, 106.6602° E</div>
            </div>
          </div>
        </section>

        <section class="content-section">
          <div class="container">
            ${sectionTitle(site.brand, "Kênh video và nội dung mới", `<a class="text-link" href="${site.socials.shopee}">Mở Shopee</a>`)}
            <div class="channel-banner">
              <div class="channel-meta">
                <img src="${escapeHtml(site.youtubeAvatar)}" alt="${escapeHtml(site.brand)}" />
                <div>
                  <h3>${escapeHtml(site.brand)}</h3>
                  <p>${escapeHtml(site.youtubeStats)}</p>
                </div>
              </div>
              <p>Khối video lấy lại nhịp nhận diện cá nhân từ trang gốc, nhưng được gắn vào cấu trúc nội dung có thể mở rộng bằng API và guide detail.</p>
            </div>
            <div class="video-grid">
              ${videos.map(videoCard).join("")}
            </div>
          </div>
        </section>

        <section class="content-section">
          <div class="container">
            ${sectionTitle("Danh mục", "Cụm danh mục nổi bật")}
            <div class="category-grid">
              ${categories.map((category, index) => categoryCard(category, index === 0)).join("")}
            </div>
          </div>
        </section>

        <section class="content-section">
          <div class="container">
            ${sectionTitle("Selected products", "Sản phẩm được chọn", '<a class="text-link" href="/product">Xem toàn bộ catalog</a>')}
            <div class="product-grid">
              ${featuredProducts.map(productCard).join("")}
            </div>
          </div>
        </section>

        <section class="content-section">
          <div class="container">
            ${sectionTitle("Guides", "Hướng dẫn mua hàng và bảo hành")}
            <div class="guide-grid">
              ${guides.slice(0, 4).map(guideCard).join("")}
            </div>
          </div>
        </section>
      </main>
    `,
  });
}

function productListPage(currentPath, categorySlug, q) {
  const filtered = queryProducts({ category: categorySlug, q });
  const title = categorySlug
    ? `Danh mục ${categories.find((item) => item.slug === categorySlug)?.label || ""} | ${site.brand}`
    : `Tất cả sản phẩm | ${site.brand}`;

  return baseLayout({
    currentPath,
    title,
    description: "Danh sách sản phẩm, filter theo danh mục và tìm kiếm.",
    body: `
      <main class="page-shell">
        <section class="page-hero">
          <div class="container">
            <p class="eyebrow">Catalog</p>
            <h1>Tất cả sản phẩm</h1>
            <p class="page-summary">Dữ liệu catalog được tái cấu trúc từ sitemap public, sau đó chuẩn hóa thành backend seed để chạy ổn định trong Docker.</p>
          </div>
        </section>
        <section class="content-section">
          <div class="container two-col-shell">
            <aside class="sidebar-card">
              <form class="stack-gap" method="get" action="/product">
                <label>
                  <span>Tìm kiếm</span>
                  <input name="q" value="${escapeHtml(q || "")}" placeholder="Ví dụ: AK, tank, RPG" />
                </label>
                <label>
                  <span>Danh mục</span>
                  <select name="category">
                    <option value="">Tất cả</option>
                    ${categories
                      .map(
                        (category) =>
                          `<option value="${category.slug}" ${category.slug === categorySlug ? "selected" : ""}>${escapeHtml(category.label)}</option>`
                      )
                      .join("")}
                  </select>
                </label>
                <button class="pill-button" type="submit">Lọc sản phẩm</button>
              </form>
              <div class="filter-links">
                ${categories
                  .map(
                    (category) =>
                      `<a href="/product?category=${category.slug}" class="chip-link">${escapeHtml(category.label)}</a>`
                  )
                  .join("")}
              </div>
            </aside>
            <div>
              <div class="listing-meta">
                <strong>${filtered.length}</strong>
                <span>sản phẩm phù hợp</span>
              </div>
              <div class="product-grid">
                ${filtered.map(productCard).join("")}
              </div>
            </div>
          </div>
        </section>
      </main>
    `,
  });
}

function productDetailPage(currentPath, product) {
  const related = products
    .filter((item) => item.slug !== product.slug && item.categorySlug === product.categorySlug)
    .slice(0, 4);

  return baseLayout({
    currentPath,
    title: `${product.name} | ${site.brand}`,
    description: product.summary,
    image: product.image,
    body: `
      <main class="page-shell">
        <section class="content-section">
          <div class="container product-detail">
            <div class="product-gallery">
              <img class="product-main-image" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" />
              <div class="thumb-grid">
                ${product.gallery
                  .map((image) => `<img src="${escapeHtml(image)}" alt="${escapeHtml(product.name)}" />`)
                  .join("")}
              </div>
            </div>
            <div class="product-content">
              <span class="chip">${escapeHtml(product.category)}</span>
              <h1>${escapeHtml(product.name)}</h1>
              <p class="product-summary detail-summary">${escapeHtml(product.summary)}</p>
              <div class="price-row detail-price">
                <strong>${formatCurrency(product.price)}</strong>
                <s>${formatCurrency(product.compareAt)}</s>
              </div>
              <div class="button-row">
                <button class="pill-button" type="button" data-add-to-cart="${escapeHtml(product.slug)}">Thêm vào giỏ</button>
                <a class="ghost-button" href="/checkout">Đi tới checkout</a>
              </div>
              <div class="info-grid">
                <div class="info-card">
                  <h3>Điểm nổi bật</h3>
                  <ul>${product.highlights.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
                </div>
                <div class="info-card">
                  <h3>Thông số</h3>
                  <ul>${Object.entries(product.specs)
                    .map(([key, value]) => `<li><strong>${escapeHtml(key)}:</strong> ${escapeHtml(value)}</li>`)
                    .join("")}</ul>
                </div>
              </div>
              <article class="rich-copy">
                <h2>Mô tả</h2>
                ${product.story.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}
              </article>
            </div>
          </div>
        </section>
        <section class="content-section">
          <div class="container">
            ${sectionTitle("Related", "Sản phẩm cùng nhóm")}
            <div class="product-grid">${related.map(productCard).join("")}</div>
          </div>
        </section>
      </main>
    `,
  });
}

function customPage(currentPath) {
  return baseLayout({
    currentPath,
    title: `Custom Workshop | ${site.brand}`,
    description: "Nhận yêu cầu custom mô hình, phụ kiện và trưng bày.",
    body: `
      <main class="page-shell">
        <section class="page-hero">
          <div class="container">
            <p class="eyebrow">Custom</p>
            <h1>Custom workshop</h1>
            <p class="page-summary">Nếu backend gốc không lộ ra, bản rebuild này vẫn có luồng nhận yêu cầu custom hoàn chỉnh, lưu request phía server và sẵn sàng mở rộng sang CRM hoặc ERP.</p>
          </div>
        </section>
        <section class="content-section">
          <div class="container two-col-shell">
            <div class="rich-copy">
              <h2>Quy trình hợp lý</h2>
              <p>Gửi brief, ngân sách, mốc thời gian và ảnh tham chiếu. Hệ thống sẽ lưu lại request trên server, sau đó phản hồi bằng luồng tư vấn thủ công hoặc tích hợp worker sau.</p>
              <p>Luồng này phù hợp khi cần thay thế backend kín nhưng vẫn phải giao được một website full stack hoàn chỉnh và có thể chạy Docker ngay.</p>
            </div>
            <form class="stack-gap panel-card" data-custom-form>
              <label><span>Họ tên</span><input name="name" required /></label>
              <label><span>Email</span><input name="email" type="email" required /></label>
              <label><span>Số điện thoại</span><input name="phone" required /></label>
              <label><span>Loại sản phẩm</span><input name="productType" placeholder="Ví dụ: tank, rifle, pegboard" required /></label>
              <label><span>Ngân sách dự kiến</span><input name="budget" placeholder="Ví dụ: 500000 - 1500000" /></label>
              <label><span>Mô tả yêu cầu</span><textarea name="details" rows="6" required></textarea></label>
              <button class="pill-button" type="submit">Gửi yêu cầu</button>
              <p class="form-feedback" data-custom-feedback></p>
            </form>
          </div>
        </section>
      </main>
    `,
  });
}

function guideListPage(currentPath) {
  return baseLayout({
    currentPath,
    title: `Guide | ${site.brand}`,
    description: "Hướng dẫn đặt hàng, thanh toán, đổi trả và theo dõi đơn.",
    body: `
      <main class="page-shell">
        <section class="page-hero">
          <div class="container">
            <p class="eyebrow">Guide Center</p>
            <h1>Hướng dẫn và chính sách</h1>
            <p class="page-summary">Nhóm route này tái tạo phần nội dung trợ giúp, đồng thời tách thành guide index và detail để quản trị nội dung dễ hơn.</p>
          </div>
        </section>
        <section class="content-section">
          <div class="container guide-grid">
            ${guides.map(guideCard).join("")}
          </div>
        </section>
      </main>
    `,
  });
}

function guideDetailPage(currentPath, guide) {
  return baseLayout({
    currentPath,
    title: `${guide.title} | ${site.brand}`,
    description: guide.excerpt,
    body: `
      <main class="page-shell">
        <section class="content-section">
          <div class="container article-shell">
            <p class="eyebrow">${escapeHtml(guide.category)}</p>
            <h1>${escapeHtml(guide.title)}</h1>
            <p class="page-summary">${escapeHtml(guide.excerpt)}</p>
            <article class="rich-copy">
              ${guide.content.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}
            </article>
          </div>
        </section>
      </main>
    `,
  });
}

function voucherPage(currentPath) {
  return baseLayout({
    currentPath,
    title: `Voucher | ${site.brand}`,
    description: "Bộ voucher công khai để kích hoạt mua hàng.",
    body: `
      <main class="page-shell">
        <section class="page-hero">
          <div class="container">
            <p class="eyebrow">Voucher</p>
            <h1>Mã giảm giá đang mở</h1>
            <p class="page-summary">Voucher là phần backend hợp lý nên được dựng thành dataset và API riêng để checkout có thể tính giá thật.</p>
          </div>
        </section>
        <section class="content-section">
          <div class="container voucher-grid">
            ${vouchers.map(voucherCard).join("")}
          </div>
        </section>
      </main>
    `,
  });
}

function hotdealPage(currentPath) {
  return baseLayout({
    currentPath,
    title: `Hot Deal | ${site.brand}`,
    description: "Trang chuyên cho flash sale và deal nổi bật.",
    body: `
      <main class="page-shell">
        <section class="page-hero">
          <div class="container">
            <p class="eyebrow">Hot deal</p>
            <h1>Deal chạy theo nhịp flash</h1>
            <p class="page-summary">Trang hotdeal tách riêng để đúng với sitemap gốc và phục vụ các chiến dịch sale độc lập.</p>
          </div>
        </section>
        <section class="content-section">
          <div class="container">
            <div class="product-grid">
              ${flashDeals.map((deal, index) => dealCard(deal, index)).join("")}
            </div>
          </div>
        </section>
      </main>
    `,
  });
}

function minigamePage(currentPath) {
  return baseLayout({
    currentPath,
    title: `Minigame | ${site.brand}`,
    description: "Minigame đơn giản để giữ nhịp community như site gốc.",
    body: `
      <main class="page-shell">
        <section class="page-hero">
          <div class="container">
            <p class="eyebrow">MiniGame</p>
            <h1>Mở hòm nhận voucher</h1>
            <p class="page-summary">Người dùng chọn một hòm, hệ thống client sẽ rút ngẫu nhiên một trong các voucher công khai. Đây là cách thay backend ẩn bằng cơ chế hợp lý nhưng vẫn có trải nghiệm tương tác thật.</p>
          </div>
        </section>
        <section class="content-section">
          <div class="container">
            <div class="minigame-shell">
              <div class="crate-grid">
                ${Array.from({ length: 6 }, (_, index) => `<button class="crate-card" type="button" data-crate="${index + 1}">Hòm ${index + 1}</button>`).join("")}
              </div>
              <div class="panel-card">
                <h2>Kết quả</h2>
                <p data-minigame-result>Chọn một hòm để nhận mã ưu đãi.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    `,
  });
}

function checkoutPage(currentPath) {
  return baseLayout({
    currentPath,
    title: `Checkout | ${site.brand}`,
    description: "Trang checkout chạy với cart local và API order.",
    body: `
      <main class="page-shell">
        <section class="page-hero">
          <div class="container">
            <p class="eyebrow">Checkout</p>
            <h1>Hoàn tất đơn hàng</h1>
            <p class="page-summary">Cart giữ ở client để thao tác nhanh, còn quote và order được xử lý qua API server để app vẫn là full stack đúng nghĩa.</p>
          </div>
        </section>
        <section class="content-section">
          <div class="container checkout-grid">
            <form class="stack-gap panel-card" data-checkout-form>
              <label><span>Họ tên</span><input name="name" required /></label>
              <label><span>Email</span><input name="email" type="email" required /></label>
              <label><span>Số điện thoại</span><input name="phone" required /></label>
              <label><span>Địa chỉ giao hàng</span><textarea name="address" rows="4" required></textarea></label>
              <label><span>Mã voucher</span><input name="voucherCode" placeholder="Ví dụ: PROMOTION1" /></label>
              <button class="pill-button" type="submit">Đặt hàng</button>
              <p class="form-feedback" data-checkout-feedback></p>
            </form>
            <aside class="panel-card">
              <h2>Giỏ hàng</h2>
              <div data-cart-items class="cart-items"></div>
              <div class="cart-summary" data-cart-summary></div>
            </aside>
          </div>
        </section>
      </main>
    `,
  });
}

function adminPage(currentPath) {
  return baseLayout({
    currentPath,
    title: `Admin | ${site.brand}`,
    description: "Trang quản lý orders, custom requests và newsletter.",
    body: `
      <main class="page-shell">
        <section class="page-hero">
          <div class="container">
            <p class="eyebrow">Admin</p>
            <h1>Quản lý vận hành</h1>
            <p class="page-summary">Theo dõi đơn hàng, xử lý yêu cầu custom, đọc danh sách newsletter và nắm tổng quan dữ liệu của web.</p>
          </div>
        </section>
        <section class="content-section">
          <div class="container admin-shell">
            <div class="admin-metrics" data-admin-metrics></div>
            ${adminCard(
              "Sản phẩm",
              "Thêm, sửa, ẩn hiện, đổi giá, số lượng tồn và ảnh đại diện của catalog.",
              `
                <div class="admin-product-editor panel-subcard">
                  <form class="stack-gap" data-admin-product-form>
                    <input type="hidden" name="mode" value="create" />
                    <input type="hidden" name="originalSlug" value="" />
                    <div class="admin-form-grid">
                      <label><span>Tên sản phẩm</span><input name="name" required /></label>
                      <label><span>Slug</span><input name="slug" required /></label>
                      <label><span>Danh mục</span><input name="category" required /></label>
                      <label><span>Category slug</span><input name="categorySlug" required /></label>
                      <label><span>Giá bán</span><input name="price" type="number" min="0" required /></label>
                      <label><span>Giá so sánh</span><input name="compareAt" type="number" min="0" required /></label>
                      <label><span>Tồn kho</span><input name="stock" type="number" min="0" required /></label>
                      <label><span>Ảnh đại diện</span><input name="image" type="url" required /></label>
                    </div>
                    <label><span>Tóm tắt</span><textarea name="summary" rows="3" required></textarea></label>
                    <label><span>Gallery ảnh, mỗi dòng một URL</span><textarea name="galleryText" rows="4"></textarea></label>
                    <div class="admin-checks">
                      <label class="check-row"><input type="checkbox" name="featured" /> <span>Featured</span></label>
                      <label class="check-row"><input type="checkbox" name="isActive" checked /> <span>Đang hiển thị</span></label>
                    </div>
                    <div class="admin-inline-actions">
                      <button class="pill-button admin-action" type="submit">Lưu sản phẩm</button>
                      <button class="ghost-button admin-action" type="button" data-admin-product-reset>Làm mới form</button>
                    </div>
                    <p class="form-feedback" data-admin-product-feedback></p>
                  </form>
                </div>
                <div class="admin-table-wrap">
                  <table class="admin-table">
                    <thead>
                      <tr><th>Sản phẩm</th><th>Giá</th><th>Tồn kho</th><th>Trạng thái</th><th>Ảnh</th><th>Hành động</th></tr>
                    </thead>
                    <tbody data-admin-products></tbody>
                  </table>
                </div>
              `
            )}
            ${adminCard(
              "Đơn hàng",
              "Xem đơn mới và cập nhật trạng thái xử lý.",
              '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Tổng</th><th>Trạng thái</th><th>Cập nhật</th></tr></thead><tbody data-admin-orders></tbody></table></div>'
            )}
            ${adminCard(
              "Yêu cầu custom",
              "Xử lý brief khách gửi, đổi trạng thái theo tiến độ.",
              '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Khách hàng</th><th>Yêu cầu</th><th>Ngân sách</th><th>Trạng thái</th><th>Cập nhật</th></tr></thead><tbody data-admin-custom></tbody></table></div>'
            )}
            ${adminCard(
              "Newsletter",
              "Danh sách email đã đăng ký nhận tin.",
              '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Email</th><th>Ngày đăng ký</th></tr></thead><tbody data-admin-newsletter></tbody></table></div>'
            )}
            ${adminCard(
              "Users",
              "Danh sách tài khoản quản trị và người dùng phát sinh từ order, custom, newsletter.",
              '<div class="admin-users-grid"><div><h3>Admin accounts</h3><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>User</th><th>Email</th><th>Role</th></tr></thead><tbody data-admin-accounts></tbody></table></div></div><div><h3>Leads và customers</h3><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Người dùng</th><th>Nguồn</th><th>Liên hệ</th></tr></thead><tbody data-admin-users></tbody></table></div></div></div>'
            )}
            ${adminCard(
              "Tổng quan dữ liệu",
              "Nhìn nhanh các route và nhóm dữ liệu đang phục vụ website.",
              '<div class="admin-overview" data-admin-overview></div>'
            )}
          </div>
        </section>
      </main>
    `,
  });
}

function adminLoginPage(currentPath, next = "/admin") {
  return baseLayout({
    currentPath,
    title: `Admin Login | ${site.brand}`,
    description: "Đăng nhập quản trị.",
    body: `
      <main class="page-shell">
        <section class="page-hero">
          <div class="container article-shell">
            <p class="eyebrow">Admin</p>
            <h1>Đăng nhập quản trị</h1>
            <p class="page-summary">Đăng nhập để quản lý đơn hàng, newsletter, yêu cầu custom và dữ liệu vận hành của ${escapeHtml(site.brand)}.</p>
          </div>
        </section>
        <section class="content-section">
          <div class="container article-shell">
            <form class="stack-gap panel-card" data-admin-login-form>
              <input type="hidden" name="next" value="${escapeHtml(next)}" />
              <label><span>Tài khoản</span><input name="username" required /></label>
              <label><span>Mật khẩu</span><input name="password" type="password" required /></label>
              <button class="pill-button" type="submit">Đăng nhập</button>
              <p class="form-feedback" data-admin-login-feedback></p>
            </form>
          </div>
        </section>
      </main>
    `,
  });
}

function policyPage(currentPath, key) {
  const policy = policies[key];
  return baseLayout({
    currentPath,
    title: `${policy.title} | ${site.brand}`,
    description: policy.summary,
    body: `
      <main class="page-shell">
        <section class="content-section">
          <div class="container article-shell">
            <p class="eyebrow">Policy</p>
            <h1>${escapeHtml(policy.title)}</h1>
            <p class="page-summary">${escapeHtml(policy.summary)}</p>
            <article class="rich-copy">
              ${policy.content.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}
            </article>
          </div>
        </section>
      </main>
    `,
  });
}

function notFoundPage(currentPath) {
  return baseLayout({
    currentPath,
    title: `Không tìm thấy trang | ${site.brand}`,
    description: "Trang bạn yêu cầu không tồn tại.",
    body: `
      <main class="page-shell">
        <section class="content-section">
          <div class="container article-shell">
            <p class="eyebrow">404</p>
            <h1>Không tìm thấy trang</h1>
            <p class="page-summary">Route này không có trong bản rebuild. Bạn có thể quay về trang chủ hoặc vào catalog.</p>
            <div class="button-row">
              <a class="pill-button" href="/">Về trang chủ</a>
              <a class="ghost-button" href="/product">Mở catalog</a>
            </div>
          </div>
        </section>
      </main>
    `,
  });
}

async function ensureRuntimeFiles() {
  await fs.mkdir(runtimeDir, { recursive: true });
  for (const file of [newsletterFile, customFile, ordersFile, accountsFile, productsFile]) {
    try {
      await fs.access(file);
    } catch {
      if (file === accountsFile) {
        await fs.writeFile(
          file,
          JSON.stringify(
            [
              {
                id: "admin_default",
                username: "admin",
                email: site.email,
                role: "admin",
                passwordHash: hashPassword("3dbro123"),
                createdAt: new Date().toISOString(),
              },
            ],
            null,
            2
          ),
          "utf8"
        );
      } else if (file === productsFile) {
        await fs.writeFile(
          file,
          JSON.stringify(
            products.map((product) =>
              normalizeProduct({
                ...product,
                stock: 12,
                isActive: true,
              })
            ),
            null,
            2
          ),
          "utf8"
        );
      } else {
        await fs.writeFile(file, "[]", "utf8");
      }
    }
  }
  await syncProductsFromRuntime();
}

async function readJsonArray(file) {
  await ensureRuntimeFiles();
  const raw = await fs.readFile(file, "utf8");
  return JSON.parse(raw);
}

async function appendJsonArray(file, entry) {
  const items = await readJsonArray(file);
  items.push(entry);
  await fs.writeFile(file, JSON.stringify(items, null, 2), "utf8");
  return entry;
}

async function updateJsonArrayItem(file, id, updater) {
  const items = await readJsonArray(file);
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;
  items[index] = updater(items[index]);
  await fs.writeFile(file, JSON.stringify(items, null, 2), "utf8");
  return items[index];
}

function buildQuote(items, voucherCode = "") {
  const normalizedItems = items
    .map((item) => {
      const product = products.find((entry) => entry.slug === item.slug);
      const quantity = Math.max(1, Number(item.quantity || 1));
      if (!product) return null;
      return {
        slug: product.slug,
        name: product.name,
        quantity,
        unitPrice: product.price,
        lineTotal: product.price * quantity,
      };
    })
    .filter(Boolean);

  const subtotal = normalizedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const voucher = vouchers.find((entry) => entry.code.toLowerCase() === String(voucherCode).trim().toLowerCase());
  let discount = 0;

  if (voucher && subtotal >= voucher.minOrderValue) {
    if (voucher.type === "percentage") {
      discount = Math.round((subtotal * voucher.value) / 100);
      if (voucher.maxDiscount) discount = Math.min(discount, voucher.maxDiscount);
    } else {
      discount = voucher.value;
    }
  }

  const shipping = subtotal > 800000 || subtotal === 0 ? 0 : 30000;
  const total = Math.max(0, subtotal - discount + shipping);

  return {
    items: normalizedItems,
    subtotal,
    discount,
    shipping,
    total,
    appliedVoucher: voucher && discount > 0 ? voucher.code : null,
  };
}

app.get("/", (req, res) => {
  res.send(homePage(req.path));
});

app.get("/product", (req, res) => {
  res.send(productListPage(req.path, req.query.category || "", req.query.q || ""));
});

app.get("/product/:slug", (req, res) => {
  const product = products.find((item) => item.slug === req.params.slug);
  if (!product) {
    res.status(404).send(notFoundPage(req.path));
    return;
  }
  res.send(productDetailPage(req.path, product));
});

app.get("/custom", (req, res) => res.send(customPage(req.path)));
app.get("/guide", (req, res) => res.send(guideListPage(req.path)));
app.get("/guide/:slug", (req, res) => {
  const guide = guides.find((item) => item.slug === req.params.slug);
  if (!guide) {
    res.status(404).send(notFoundPage(req.path));
    return;
  }
  res.send(guideDetailPage(req.path, guide));
});
app.get("/hotdeal", (req, res) => res.send(hotdealPage(req.path)));
app.get("/voucher", (req, res) => res.send(voucherPage(req.path)));
app.get("/minigame", (req, res) => res.send(minigamePage(req.path)));
app.get("/checkout", (req, res) => res.send(checkoutPage(req.path)));
app.get("/admin/login", (req, res) => {
  if (getSessionAccount(req)) {
    res.redirect("/admin");
    return;
  }
  res.send(adminLoginPage(req.path, String(req.query.next || "/admin")));
});
app.get("/admin", requireAdminPage, (req, res) => res.send(adminPage(req.path)));
app.get("/terms", (req, res) => res.send(policyPage(req.path, "terms")));
app.get("/privacy", (req, res) => res.send(policyPage(req.path, "privacy")));
app.get("/cookies", (req, res) => res.send(policyPage(req.path, "cookies")));

app.get("/api/home", (req, res) => {
  res.json({
    site,
    categories,
    flashDeals,
    featuredCollections,
    featuredProducts: products.filter((product) => product.featured),
    videos,
    guides,
  });
});

app.get("/api/products", (req, res) => {
  res.json(queryProducts({ category: req.query.category || "", q: req.query.q || "" }));
});

app.get("/api/products/:slug", (req, res) => {
  const product = products.find((item) => item.slug === req.params.slug);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(product);
});

app.get("/api/categories", (req, res) => res.json(categories));
app.get("/api/guides", (req, res) => res.json(guides));
app.get("/api/guides/:slug", (req, res) => {
  const guide = guides.find((item) => item.slug === req.params.slug);
  if (!guide) {
    res.status(404).json({ error: "Guide not found" });
    return;
  }
  res.json(guide);
});
app.get("/api/vouchers", (req, res) => res.json(vouchers));

app.get("/api/admin/me", (req, res) => {
  const account = getSessionAccount(req);
  if (!account) {
    res.status(401).json({ error: "Chưa đăng nhập admin." });
    return;
  }
  res.json({ ok: true, account });
});

app.get("/api/admin/summary", requireAdminApi, async (req, res) => {
  const [orders, customRequests, newsletter, accounts] = await Promise.all([
    readJsonArray(ordersFile),
    readJsonArray(customFile),
    readJsonArray(newsletterFile),
    readJsonArray(accountsFile),
  ]);

  const userMap = new Map();
  for (const order of orders) {
    if (order.customer?.email) {
      userMap.set(`order:${order.customer.email}`, {
        name: order.customer.name || "Khách hàng",
        source: "order",
        email: order.customer.email,
        phone: order.customer.phone || "",
      });
    }
  }
  for (const item of customRequests) {
    if (item.email) {
      userMap.set(`custom:${item.email}`, {
        name: item.name || "Custom request",
        source: "custom",
        email: item.email,
        phone: item.phone || "",
      });
    }
  }
  for (const item of newsletter) {
    if (item.email) {
      userMap.set(`newsletter:${item.email}`, {
        name: item.email,
        source: "newsletter",
        email: item.email,
        phone: "",
      });
    }
  }

  res.json({
    metrics: {
      products: products.length,
      activeProducts: products.filter((item) => item.isActive !== false).length,
      orders: orders.length,
      pendingOrders: orders.filter((item) => item.status === "pending").length,
      customRequests: customRequests.length,
      openCustomRequests: customRequests.filter((item) => !["done", "cancelled"].includes(item.status || "new")).length,
      newsletter: newsletter.length,
      guides: guides.length,
      accounts: accounts.length,
      users: userMap.size,
    },
    products,
    orders,
    customRequests,
    newsletter,
    accounts: accounts.map((item) => ({ id: item.id, username: item.username, email: item.email, role: item.role, createdAt: item.createdAt })),
    users: Array.from(userMap.values()),
    overview: {
      publicRoutes: ["/", "/product", "/product/:slug", "/custom", "/guide", "/guide/:slug", "/hotdeal", "/voucher", "/minigame", "/checkout", "/admin"],
      apiRoutes: ["/api/home", "/api/products", "/api/products/:slug", "/api/guides", "/api/vouchers", "/api/cart/quote", "/api/orders", "/api/custom-requests", "/api/newsletter", "/api/admin/me", "/api/admin/summary", "/api/admin/products", "/api/admin/products/:slug", "/api/admin/orders/:id", "/api/admin/custom-requests/:id"],
    },
  });
});

app.post("/api/cart/quote", (req, res) => {
  const { items = [], voucherCode = "" } = req.body || {};
  res.json(buildQuote(items, voucherCode));
});

app.post("/api/admin/login", async (req, res) => {
  const username = String(req.body.username || "").trim();
  const password = String(req.body.password || "");
  const next = String(req.body.next || "/admin");
  const accounts = await readJsonArray(accountsFile);
  const account = accounts.find((item) => item.username === username && item.passwordHash === hashPassword(password));
  if (!account) {
    res.status(401).json({ error: "Sai tài khoản hoặc mật khẩu." });
    return;
  }
  const token = crypto.randomBytes(24).toString("hex");
  const sessionAccount = { id: account.id, username: account.username, email: account.email, role: account.role };
  adminSessions.set(token, sessionAccount);
  res.setHeader("Set-Cookie", `admin_session=${token}; HttpOnly; Path=/; SameSite=Lax`);
  res.json({ ok: true, next, account: sessionAccount });
});

app.post("/api/admin/logout", requireAdminApi, (req, res) => {
  const cookies = parseCookies(req);
  if (cookies.admin_session) {
    adminSessions.delete(cookies.admin_session);
  }
  res.setHeader("Set-Cookie", "admin_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0");
  res.json({ ok: true });
});

app.post("/api/admin/products", requireAdminApi, async (req, res) => {
  const payload = normalizeProduct({
    ...req.body,
    price: Number(req.body.price || 0),
    compareAt: Number(req.body.compareAt || 0),
    stock: Number(req.body.stock || 0),
    featured: Boolean(req.body.featured),
    isActive: req.body.isActive !== false && req.body.isActive !== "false",
    gallery: Array.isArray(req.body.gallery) ? req.body.gallery : [],
  });
  if (!payload.name || !payload.slug || !payload.category || !payload.categorySlug || !payload.image) {
    res.status(400).json({ error: "Thiếu trường bắt buộc của sản phẩm." });
    return;
  }
  if (products.some((item) => item.slug === payload.slug)) {
    res.status(400).json({ error: "Slug sản phẩm đã tồn tại." });
    return;
  }
  products.push(payload);
  await saveProductsRuntime();
  res.json({ ok: true, item: payload });
});

app.patch("/api/admin/products/:slug", requireAdminApi, async (req, res) => {
  const index = products.findIndex((item) => item.slug === req.params.slug);
  if (index === -1) {
    res.status(404).json({ error: "Không tìm thấy sản phẩm." });
    return;
  }
  const nextSlug = String(req.body.slug || req.params.slug);
  if (nextSlug !== req.params.slug && products.some((item) => item.slug === nextSlug)) {
    res.status(400).json({ error: "Slug mới đã tồn tại." });
    return;
  }
  const updated = normalizeProduct({
    ...products[index],
    ...req.body,
    slug: nextSlug,
    price: Number(req.body.price ?? products[index].price),
    compareAt: Number(req.body.compareAt ?? products[index].compareAt),
    stock: Number(req.body.stock ?? products[index].stock),
    featured: req.body.featured === undefined ? products[index].featured : Boolean(req.body.featured),
    isActive: req.body.isActive === undefined ? products[index].isActive : req.body.isActive !== false && req.body.isActive !== "false",
    gallery: Array.isArray(req.body.gallery) ? req.body.gallery : products[index].gallery,
  });
  products[index] = updated;
  await saveProductsRuntime();
  res.json({ ok: true, item: updated });
});

app.delete("/api/admin/products/:slug", requireAdminApi, async (req, res) => {
  const index = products.findIndex((item) => item.slug === req.params.slug);
  if (index === -1) {
    res.status(404).json({ error: "Không tìm thấy sản phẩm." });
    return;
  }
  const [removed] = products.splice(index, 1);
  await saveProductsRuntime();
  res.json({ ok: true, item: removed });
});

app.post("/api/newsletter", async (req, res) => {
  const email = String(req.body.email || "").trim();
  if (!email || !email.includes("@")) {
    res.status(400).json({ error: "Email không hợp lệ." });
    return;
  }
  await appendJsonArray(newsletterFile, {
    id: `newsletter_${Date.now()}`,
    email,
    createdAt: new Date().toISOString(),
  });
  res.json({ ok: true, message: "Đăng ký thành công." });
});

app.post("/api/custom-requests", async (req, res) => {
  const { name, email, phone, productType, budget, details } = req.body || {};
  if (!name || !email || !phone || !productType || !details) {
    res.status(400).json({ error: "Thiếu thông tin bắt buộc." });
    return;
  }
  const entry = await appendJsonArray(customFile, {
    id: `custom_${Date.now()}`,
    name,
    email,
    phone,
    productType,
    budget,
    details,
    status: "new",
    createdAt: new Date().toISOString(),
  });
  res.json({ ok: true, item: entry, message: "Đã ghi nhận yêu cầu custom." });
});

app.post("/api/orders", async (req, res) => {
  const { customer = {}, items = [], voucherCode = "" } = req.body || {};
  if (!customer.name || !customer.email || !customer.phone || !customer.address) {
    res.status(400).json({ error: "Thiếu thông tin khách hàng." });
    return;
  }

  const quote = buildQuote(items, voucherCode);
  if (!quote.items.length) {
    res.status(400).json({ error: "Giỏ hàng đang trống." });
    return;
  }

  const order = await appendJsonArray(ordersFile, {
    id: `TDLG-${Date.now()}`,
    customer,
    quote,
    createdAt: new Date().toISOString(),
    status: "pending",
  });

  res.json({ ok: true, orderId: order.id, quote: order.quote });
});

app.patch("/api/admin/orders/:id", requireAdminApi, async (req, res) => {
  const status = String(req.body.status || "");
  if (!["pending", "processing", "done", "cancelled"].includes(status)) {
    res.status(400).json({ error: "Trạng thái đơn hàng không hợp lệ." });
    return;
  }
  const updated = await updateJsonArrayItem(ordersFile, req.params.id, (item) => ({
    ...item,
    status,
    updatedAt: new Date().toISOString(),
  }));
  if (!updated) {
    res.status(404).json({ error: "Không tìm thấy đơn hàng." });
    return;
  }
  res.json({ ok: true, item: updated });
});

app.patch("/api/admin/custom-requests/:id", requireAdminApi, async (req, res) => {
  const status = String(req.body.status || "");
  if (!["new", "reviewing", "quoted", "done", "cancelled"].includes(status)) {
    res.status(400).json({ error: "Trạng thái yêu cầu không hợp lệ." });
    return;
  }
  const updated = await updateJsonArrayItem(customFile, req.params.id, (item) => ({
    ...item,
    status,
    updatedAt: new Date().toISOString(),
  }));
  if (!updated) {
    res.status(404).json({ error: "Không tìm thấy yêu cầu custom." });
    return;
  }
  res.json({ ok: true, item: updated });
});

app.use((req, res) => {
  res.status(404).send(notFoundPage(req.path));
});

ensureRuntimeFiles().then(() => {
  app.listen(PORT, () => {
    console.log(`${site.brand} app running at http://0.0.0.0:${PORT}`);
  });
});

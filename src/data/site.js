export const site = {
  brand: "3DBro",
  origin: "http://127.0.0.1:4173",
  shareImage: "https://thiendanglamgi.com/thumb.jpg",
  description:
    "3DBro - Xưởng mô hình và đồ chơi in 3D tại TPHCM, tập trung vào sản phẩm trưng bày, quà tặng và các đơn custom gọn, mạnh, dễ bán.",
  address: "TPHCM",
  hotline: "0932564896",
  email: "datdadev@gmail.com",
  socials: {
    shopee: "https://shopee.vn/3dbro",
    youtube: "https://www.youtube.com/",
    tiktok: "https://www.tiktok.com/",
  },
  youtubeAvatar:
    "https://yt3.ggpht.com/e-pw-Ke8lKpUvV7SsWaCkKGdZPacjielXtsgRvsQ8h80FF5RF3hhDhTKkqRuJa4vmqg8vhO67w=s800-c-k-c0x00ffffff-no-rj",
  youtubeStats: "3DBro studio • custom, display, collectibles",
};

export const categories = [
  {
    slug: "trang-bi-bo-binh",
    label: "Trang bị bộ binh",
    description: "Các mô hình đồ chơi thuộc về trang bị tác chiến cá nhân, từ súng ngắn tới súng trường mini.",
    image: "https://res.cloudinary.com/dzxmgkzim/image/upload/v1772691930/thiendanglamgi/hihbwiajnf2tpbtykybj.jpg",
  },
  {
    slug: "phuong-tien-chien-dau-mat-dat",
    label: "Phương tiện chiến đấu mặt đất",
    description: "Tank, pháo kéo và tổ hợp hỗ trợ hỏa lực với tỷ lệ mini dễ trưng bày.",
    image: "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/1773755438655-02c3462afc0d27b9.webp",
  },
  {
    slug: "crossbow",
    label: "Crossbow",
    description: "Nhóm sản phẩm cơ khí mini mang tinh thần thử nghiệm, gọn và có tính chơi cao.",
    image: "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/1773755869241-ec2f81b9a60e51bb.webp",
  },
  {
    slug: "phu-kien-tiep-te",
    label: "Phụ kiện, tiếp tế",
    description: "Hộp tiếp tế, pegboard, bia tập bắn và phụ kiện hỗ trợ trưng bày hoặc chơi mô hình.",
    image: "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/categories/image-1773976918827-727d7a4a9a82.webp",
  },
];

export const products = [
  {
    slug: "ak-47",
    name: "AK-47",
    category: "Trang bị bộ binh",
    categorySlug: "trang-bi-bo-binh",
    price: 56880,
    compareAt: 79000,
    image: "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/image-1775014767907-99b8464ee246.webp",
    gallery: [
      "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/image-1775014767907-99b8464ee246.webp",
      "https://res.cloudinary.com/dzxmgkzim/image/upload/v1772693109/thiendanglamgi/hke519l6qhyotlkfmk5z.jpg",
      "https://res.cloudinary.com/dzxmgkzim/image/upload/v1772693137/thiendanglamgi/rmee4goz2olwpq0uachu.jpg"
    ],
    summary: "Mẫu rifle mini có hình khối chắc, hợp trang trí bàn làm việc và quay clip shorts.",
    highlights: ["Chi tiết in 3D sắc", "Tỷ lệ gọn dễ trưng", "Phù hợp set pegboard"],
    specs: { "Chất liệu": "Nhựa in 3D", "Độ khó": "Dễ chơi", "Bảo hành": "30 ngày", "Màu": "Đen phối gỗ" },
    story: [
      "AK-47 trong bản rebuild được giữ như một sản phẩm chủ lực vì slug này xuất hiện rõ trong sitemap và hero card của trang sale.",
      "Phần backend seed đặt thêm thông số, đoạn mô tả và dữ liệu gallery để trang chi tiết có đủ nội dung, dù không truy cập được backend thật của site gốc."
    ],
    featured: true
  },
  {
    slug: "xe-tank-kv-2",
    name: "Xe tank KV-2",
    category: "Phương tiện chiến đấu mặt đất",
    categorySlug: "phuong-tien-chien-dau-mat-dat",
    price: 90350,
    compareAt: 139000,
    image: "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/1773754986494-6e0245bc709fd030.webp",
    gallery: [
      "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/1773754986494-6e0245bc709fd030.webp",
      "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/1773754591205-80ee5716da077b59.jpg",
      "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/1773754607409-74d652d917a34505.jpg"
    ],
    summary: "Mẫu tank mini cho fan quân sự thích sản phẩm nặng hình, có chất trưng bày rõ ràng.",
    highlights: ["Thân xe chắc", "Màu olive dễ phối", "Hợp set phương tiện"],
    specs: { "Chất liệu": "Nhựa in 3D", "Kích thước": "15 x 9 cm", "Bảo hành": "30 ngày", "Màu": "Olive" },
    story: [
      "KV-2 được đưa vào block hotdeal của site gốc nên được ưu tiên tái dựng với card sale và route detail riêng.",
      "Sản phẩm này thường được ghép với các danh mục tank hoặc pháo kéo để tạo cụm trưng bày thống nhất."
    ],
    featured: true
  },
  {
    slug: "mo-hinh-phao-keo-m101",
    name: "Mô hình Pháo kéo M101",
    category: "Phương tiện chiến đấu mặt đất",
    categorySlug: "phuong-tien-chien-dau-mat-dat",
    price: 167400,
    compareAt: 279000,
    image: "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/1773755416124-8972bad873ec2ea4.webp",
    gallery: [
      "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/1773755416124-8972bad873ec2ea4.webp",
      "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/1773755438655-02c3462afc0d27b9.webp"
    ],
    summary: "Mẫu pháo kéo có thân hình dài, phù hợp setup góc bàn theo chủ đề chiến trường mini.",
    highlights: ["Độ nhận diện mạnh", "Hợp quay close-up", "Có phụ kiện tiếp tế đi kèm"],
    specs: { "Chất liệu": "Nhựa in 3D", "Kích thước": "18 x 8 cm", "Bảo hành": "30 ngày", "Màu": "Olive" },
    story: [
      "Slug sản phẩm này xuất hiện trong sitemap và banner sale nên được tái tạo thành một page detail hoàn chỉnh.",
      "Trong bản rebuild, M101 cũng đóng vai trò mẫu để mở rộng sang các combo và event gift về sau."
    ],
    featured: true
  },
  {
    slug: "m134-minigun",
    name: "Mô hình Minigun 6 nòng",
    category: "Trang bị bộ binh",
    categorySlug: "trang-bi-bo-binh",
    price: 52139,
    compareAt: 79000,
    image: "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/1773755827633-51b7346c5e7f4622.webp",
    gallery: [
      "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/1773755827633-51b7346c5e7f4622.webp",
      "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/1773755812406-06a43d942de110db.webp"
    ],
    summary: "Minigun 6 nòng là một trong các hình ảnh nổi bật nhất ở vùng đầu trang gốc.",
    highlights: ["Dễ nhận diện", "Hình khối mạnh", "Hợp quay short content"],
    specs: { "Chất liệu": "Nhựa in 3D", "Kích thước": "12 x 6 cm", "Bảo hành": "30 ngày", "Màu": "Xám olive" },
    story: [
      "Sản phẩm này được dùng để giữ cảm giác nối mạch giữa bản rebuild và trải nghiệm nhận diện của site gốc.",
      "Phần giao diện chi tiết cho phép thêm vào giỏ, hiển thị gallery và thông số mà không cần backend riêng của nhà gốc."
    ],
    featured: true
  },
  {
    slug: "cung",
    name: "Mô hình Cung",
    category: "Crossbow",
    categorySlug: "crossbow",
    price: 48380,
    compareAt: 59000,
    image: "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/1773755812406-06a43d942de110db.webp",
    gallery: [
      "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/1773755812406-06a43d942de110db.webp",
      "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/1773755869241-ec2f81b9a60e51bb.webp"
    ],
    summary: "Mẫu cung mini gọn, dễ chụp, hợp nhóm sản phẩm giải trí có thiên hướng cơ khí.",
    highlights: ["Nhỏ gọn", "Dễ trưng", "Có thể phối set crossbow"],
    specs: { "Chất liệu": "Nhựa in 3D", "Kích thước": "11 x 7 cm", "Bảo hành": "30 ngày", "Màu": "Xám nhạt" },
    story: [
      "Cung là sản phẩm được hiển thị rõ trong vùng giữa trang chủ gốc nên được giữ làm item featured.",
      "Route này cũng giúp minh họa cho nhóm category crossbow trong bộ lọc catalog."
    ],
    featured: true
  },
  {
    slug: "mo-hinh-m1911",
    name: "Mô hình M1911",
    category: "Trang bị bộ binh",
    categorySlug: "trang-bi-bo-binh",
    price: 59860,
    compareAt: 72000,
    image: "https://res.cloudinary.com/dzxmgkzim/image/upload/v1772693109/thiendanglamgi/hke519l6qhyotlkfmk5z.jpg",
    gallery: [
      "https://res.cloudinary.com/dzxmgkzim/image/upload/v1772693109/thiendanglamgi/hke519l6qhyotlkfmk5z.jpg",
      "https://res.cloudinary.com/dzxmgkzim/image/upload/v1772693137/thiendanglamgi/rmee4goz2olwpq0uachu.jpg"
    ],
    summary: "M1911 mini có kiểu dáng gọn, phù hợp người thích layout bàn làm việc sắc nét.",
    highlights: ["Tỷ lệ nhỏ", "Dễ phối phụ kiện", "Hợp sưu tầm"],
    specs: { "Chất liệu": "Nhựa in 3D", "Kích thước": "10 x 5 cm", "Bảo hành": "30 ngày", "Màu": "Đen bạc" },
    story: [
      "Slug m1911 là một phần rõ ràng của sitemap nên được đưa vào seed như sản phẩm chi tiết hoàn chỉnh.",
      "Cấu trúc dữ liệu này giúp dễ mở rộng thêm biến thể hoặc accessory bundle sau."
    ],
    featured: true
  },
  {
    slug: "mo-hinh-glock",
    name: "Mô hình Glock",
    category: "Trang bị bộ binh",
    categorySlug: "trang-bi-bo-binh",
    price: 67240,
    compareAt: 82000,
    image: "https://i.ytimg.com/vi/3UAfQCQMbU4/oardefault.jpg",
    gallery: [
      "https://i.ytimg.com/vi/3UAfQCQMbU4/oardefault.jpg",
      "https://res.cloudinary.com/dzxmgkzim/image/upload/v1772693183/thiendanglamgi/dziyv7godeoqkm0utg9t.jpg"
    ],
    summary: "Glock mini có hình đơn giản nhưng rất hợp với mảng content ngắn và layout pegboard.",
    highlights: ["Đậm tính nhận diện", "Dễ quay clip", "Hợp người mới chơi"],
    specs: { "Chất liệu": "Nhựa in 3D", "Kích thước": "10 x 5 cm", "Bảo hành": "30 ngày", "Màu": "Đen" },
    story: [
      "Trong bản rebuild, hình ảnh thumbnail từ YouTube được dùng như một phương án fallback hợp lý khi không có gallery backend công khai cho mọi item.",
      "Điểm quan trọng là trải nghiệm người dùng vẫn đầy đủ: có detail, price, cart và checkout."
    ],
    featured: true
  },
  {
    slug: "mo-hinh-rpg-7-b41",
    name: "Mô hình RPG-7 B41",
    category: "Trang bị bộ binh",
    categorySlug: "trang-bi-bo-binh",
    price: 84120,
    compareAt: 99000,
    image: "https://res.cloudinary.com/dzxmgkzim/image/upload/v1772693160/thiendanglamgi/aozqzuilftw2iztebjew.jpg",
    gallery: [
      "https://res.cloudinary.com/dzxmgkzim/image/upload/v1772693160/thiendanglamgi/aozqzuilftw2iztebjew.jpg"
    ],
    summary: "RPG-7 B41 mini hợp nhóm sưu tầm có chất mạnh, trưng riêng hoặc phối cụm đều ổn.",
    highlights: ["Silhouette rõ", "Hợp set military", "Dễ trưng bày"],
    specs: { "Chất liệu": "Nhựa in 3D", "Kích thước": "14 x 5 cm", "Bảo hành": "30 ngày", "Màu": "Xanh olive" },
    story: [
      "RPG-7 B41 có trong cụm sản phẩm hiển thị ở trang chủ nên được đưa vào seed để hoàn chỉnh danh mục infantry.",
      "Các route chi tiết dạng này cho phép SEO tốt hơn so với chỉ giữ mọi thứ ở một landing page."
    ],
    featured: true
  },
  {
    slug: "barrett-m82",
    name: "Mô hình Barrett M82",
    category: "Trang bị bộ binh",
    categorySlug: "trang-bi-bo-binh",
    price: 112000,
    compareAt: 139000,
    image: "https://res.cloudinary.com/dzxmgkzim/image/upload/v1772693183/thiendanglamgi/dziyv7godeoqkm0utg9t.jpg",
    gallery: [
      "https://res.cloudinary.com/dzxmgkzim/image/upload/v1772693183/thiendanglamgi/dziyv7godeoqkm0utg9t.jpg"
    ],
    summary: "Barrett M82 mini là item dài, phù hợp set display thiên về hình khối và chiều ngang.",
    highlights: ["Dài và sắc", "Phối tốt với pegboard", "Phù hợp quay cận cảnh"],
    specs: { "Chất liệu": "Nhựa in 3D", "Kích thước": "18 x 4 cm", "Bảo hành": "30 ngày", "Màu": "Đen cát" },
    story: [
      "Item này giúp catalog có chiều sâu hơn và bám sát các slug public trong sitemap.",
      "Dữ liệu chi tiết đủ để dùng cho cả HTML page và API JSON."
    ],
    featured: false
  },
  {
    slug: "mp5",
    name: "Mô hình MP5",
    category: "Trang bị bộ binh",
    categorySlug: "trang-bi-bo-binh",
    price: 73450,
    compareAt: 92000,
    image: "https://res.cloudinary.com/dzxmgkzim/image/upload/v1772693137/thiendanglamgi/rmee4goz2olwpq0uachu.jpg",
    gallery: [
      "https://res.cloudinary.com/dzxmgkzim/image/upload/v1772693137/thiendanglamgi/rmee4goz2olwpq0uachu.jpg"
    ],
    summary: "MP5 mini gọn, dễ làm item đệm trong các bộ sưu tập súng tiểu liên và setup đứng.",
    highlights: ["Gọn nhẹ", "Tỷ lệ dễ nhìn", "Hợp người mới chơi"],
    specs: { "Chất liệu": "Nhựa in 3D", "Kích thước": "11 x 5 cm", "Bảo hành": "30 ngày", "Màu": "Đen" },
    story: [
      "MP5 giúp nhóm bộ binh không bị lệch về rifle nặng mà có thêm item compact.",
      "Nhóm này cũng là nơi phù hợp để sau này thêm bundle phụ kiện hoặc hộp tiếp tế."
    ],
    featured: false
  },
  {
    slug: "awm",
    name: "Mô hình AWM",
    category: "Trang bị bộ binh",
    categorySlug: "trang-bi-bo-binh",
    price: 95880,
    compareAt: 115000,
    image: "https://res.cloudinary.com/dzxmgkzim/image/upload/v1772691876/thiendanglamgi/unpc2inuuk8zr1iqhgy0.jpg",
    gallery: [
      "https://res.cloudinary.com/dzxmgkzim/image/upload/v1772691876/thiendanglamgi/unpc2inuuk8zr1iqhgy0.jpg"
    ],
    summary: "AWM mini thiên về chất trưng bày hơn là cơ chế, hợp người thích sniper silhouette dài.",
    highlights: ["Dáng dài", "Tông màu lạnh", "Hợp trưng đơn"],
    specs: { "Chất liệu": "Nhựa in 3D", "Kích thước": "17 x 4 cm", "Bảo hành": "30 ngày", "Màu": "Xám xanh" },
    story: [
      "Sitemap công khai có slug awm nên item này được thêm vào catalog rebuild để giữ mặt bằng route tương đồng.",
      "Khi cần mở rộng, có thể thêm biến thể sand hoặc olive bằng chính cấu trúc dữ liệu hiện tại."
    ],
    featured: false
  },
  {
    slug: "mo-hinh-shotgun",
    name: "Mô hình Shotgun",
    category: "Trang bị bộ binh",
    categorySlug: "trang-bi-bo-binh",
    price: 69390,
    compareAt: 86000,
    image: "https://res.cloudinary.com/dzxmgkzim/image/upload/v1772691909/thiendanglamgi/wb62m7okkof9fb8edznf.jpg",
    gallery: [
      "https://res.cloudinary.com/dzxmgkzim/image/upload/v1772691909/thiendanglamgi/wb62m7okkof9fb8edznf.jpg"
    ],
    summary: "Shotgun mini có khối ngắn, hợp với các set bàn làm việc hoặc hộp quà chủ đề quân sự.",
    highlights: ["Gọn và chắc", "Hợp gift set", "Dễ bảo quản"],
    specs: { "Chất liệu": "Nhựa in 3D", "Kích thước": "12 x 4 cm", "Bảo hành": "30 ngày", "Màu": "Đen nâu" },
    story: [
      "Shotgun là một trong những tên sản phẩm thấy rõ ở page home nên được ưu tiên seed đầy đủ.",
      "Nó giữ sự đa dạng cho lưới sản phẩm và hỗ trợ lọc catalog theo từ khóa."
    ],
    featured: false
  },
  {
    slug: "hop-tiep-te-6-vien",
    name: "Hộp tiếp tế 6 viên",
    category: "Phụ kiện, tiếp tế",
    categorySlug: "phu-kien-tiep-te",
    price: 30030,
    compareAt: 39000,
    image: "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/variants/image-1774002004289-37beaf791e49.webp",
    gallery: [
      "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/variants/image-1774002004289-37beaf791e49.webp"
    ],
    summary: "Hộp tiếp tế 6 viên là item sale dễ hiểu, hợp làm sản phẩm giá vào cửa cho khách mới.",
    highlights: ["Giá mềm", "Dễ mua kèm", "Hợp quà tặng nhỏ"],
    specs: { "Chất liệu": "Nhựa in 3D", "Loại": "Hộp tiếp tế", "Bảo hành": "30 ngày", "Tùy chọn": "Có và không móc khóa" },
    story: [
      "Sản phẩm này nằm trong top flash deal của trang chủ gốc, vì vậy được dùng làm item mở nhịp cho section sale ở bản rebuild.",
      "Trong backend thay thế, item này cũng phù hợp để test voucher, cart và checkout."
    ],
    featured: false
  },
  {
    slug: "hop-tiep-te-9-vien",
    name: "Hộp tiếp tế 9 viên",
    category: "Phụ kiện, tiếp tế",
    categorySlug: "phu-kien-tiep-te",
    price: 39000,
    compareAt: 49000,
    image: "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/image-1773931033390-02e174ef5f5e.webp",
    gallery: [
      "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/products/image-1773931033390-02e174ef5f5e.webp"
    ],
    summary: "Hộp tiếp tế 9 viên là bản nâng cấp gọn cho người thích phụ kiện trưng bày có công năng.",
    highlights: ["Nhiều ngăn hơn", "Hợp pegboard", "Giá dễ tiếp cận"],
    specs: { "Chất liệu": "Nhựa in 3D", "Loại": "Hộp tiếp tế", "Bảo hành": "30 ngày", "Tùy chọn": "Có và không móc khóa" },
    story: [
      "Dữ liệu sản phẩm này được suy luận hợp lý từ block JSON công khai ở trang chủ, nơi có xuất hiện tên và hình sản phẩm.",
      "Nhờ đó catalog rebuild không chỉ giống phần mặt tiền mà còn có chiều sâu dữ liệu."
    ],
    featured: false
  },
  {
    slug: "bia-tap-ban",
    name: "Bia tập bắn",
    category: "Phụ kiện, tiếp tế",
    categorySlug: "phu-kien-tiep-te",
    price: 22000,
    compareAt: 28000,
    image: "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/categories/image-1773977069628-97c30e459fc7.webp",
    gallery: [
      "https://thiendanglamgi-storage.s3.ap-southeast-1.amazonaws.com/categories/image-1773977069628-97c30e459fc7.webp"
    ],
    summary: "Bia tập bắn nhỏ gọn để hoàn thiện nhóm phụ kiện và tạo cảm giác shop bán hàng thật.",
    highlights: ["Phù hợp mua kèm", "Giá thấp", "Dễ tạo combo"],
    specs: { "Chất liệu": "Nhựa in 3D", "Loại": "Phụ kiện", "Bảo hành": "7 ngày", "Màu": "Đen" },
    story: [
      "Bia tập bắn được đưa vào để hoàn thiện nhóm sản phẩm hỗ trợ và nâng logic bán hàng tổng thể.",
      "Sự hiện diện của các item phụ kiện nhỏ giúp checkout, voucher và combo trông tự nhiên hơn."
    ],
    featured: false
  }
];

export const flashDeals = [
  { productSlug: "hop-tiep-te-6-vien", discountPercent: 23, refreshSeconds: 3600 },
  { productSlug: "ak-47", discountPercent: 28, refreshSeconds: 3600 },
  { productSlug: "m134-minigun", discountPercent: 34, refreshSeconds: 176400 },
  { productSlug: "xe-tank-kv-2", discountPercent: 35, refreshSeconds: 3600 },
  { productSlug: "mo-hinh-phao-keo-m101", discountPercent: 40, refreshSeconds: 176400 }
];

export const featuredCollections = [
  "newest-series",
  "flash-deals",
  "short-content",
  "custom-workshop"
];

export const videos = [
  {
    title: "#3dprinting #thiendanglamgi #in #3d #diy #m1 #abrams",
    thumbnail: "https://i.ytimg.com/vi/iVmTV4Gs_so/oardefault.jpg",
    durationLabel: "0:51",
    viewsLabel: "27.4K views",
    watchUrl: "https://www.youtube.com/watch?v=iVmTV4Gs_so"
  },
  {
    title: "#3dprinting #thiendanglamgi #in #3d #diy",
    thumbnail: "https://i.ytimg.com/vi/jBkRjAwCh_I/oardefault.jpg",
    durationLabel: "0:50",
    viewsLabel: "16.5K views",
    watchUrl: "https://www.youtube.com/watch?v=jBkRjAwCh_I"
  },
  {
    title: "#thiendanglamgi #3dprinting #30thang4",
    thumbnail: "https://i.ytimg.com/vi/ALxhoCrWnOM/oardefault.jpg",
    durationLabel: "0:38",
    viewsLabel: "4.5K views",
    watchUrl: "https://www.youtube.com/watch?v=ALxhoCrWnOM"
  },
  {
    title: "#3dprinting #tank #thiendanglamgi #30thang4",
    thumbnail: "https://i.ytimg.com/vi/dSRk2-3d7IQ/oardefault.jpg",
    durationLabel: "0:39",
    viewsLabel: "29.6K views",
    watchUrl: "https://www.youtube.com/watch?v=dSRk2-3d7IQ"
  }
];

export const guides = [
  {
    slug: "huong-dan-dat-hang",
    title: "Hướng dẫn đặt hàng",
    category: "Mua hàng",
    excerpt: "Chọn sản phẩm, thêm vào giỏ, áp voucher và hoàn tất checkout.",
    content: [
      "Bước một, chọn sản phẩm trong catalog hoặc từ trang hotdeal. Tại trang chi tiết, bấm Thêm vào giỏ để lưu sản phẩm ở client.",
      "Bước hai, mở trang checkout để xem lại giỏ hàng. Hệ thống sẽ gọi API quote để tính tổng tiền, phí vận chuyển và mức giảm nếu voucher hợp lệ.",
      "Bước ba, điền đầy đủ họ tên, email, số điện thoại và địa chỉ. Khi bấm đặt hàng, dữ liệu sẽ được lưu ở server dưới dạng order pending."
    ]
  },
  {
    slug: "huong-dan-thanh-toan",
    title: "Hướng dẫn thanh toán",
    category: "Thanh toán",
    excerpt: "Giải thích cách áp voucher, xác nhận quote và tạo đơn hàng pending.",
    content: [
      "Bản rebuild dùng cơ chế quote server-side để giữ logic tính toán ổn định, thay vì để toàn bộ ở trình duyệt.",
      "Nếu mã voucher hợp lệ và đạt ngưỡng tối thiểu, discount sẽ được trừ trực tiếp trước khi tổng đơn được lưu vào order.",
      "Trạng thái mặc định của đơn là pending, phù hợp với các hệ thống cần xác minh thủ công hoặc tích hợp thanh toán sau."
    ]
  },
  {
    slug: "chinh-sach-doi-tra",
    title: "Chính sách đổi trả",
    category: "Chính sách",
    excerpt: "Đổi trả khi sản phẩm lỗi in, lỗi lắp ráp hoặc khác mô tả đã công bố.",
    content: [
      "Khách hàng có thể yêu cầu đổi trả khi sản phẩm gặp lỗi sản xuất, thiếu chi tiết hoặc khác đáng kể so với mô tả công khai.",
      "Yêu cầu nên được gửi trong vòng bảy ngày kể từ thời điểm nhận hàng và kèm hình ảnh để đối soát nhanh.",
      "Với các sản phẩm custom, phạm vi đổi trả sẽ phụ thuộc vào thỏa thuận ở brief và mẫu đã duyệt."
    ]
  },
  {
    slug: "theo-doi-don-hang",
    title: "Theo dõi đơn hàng",
    category: "Hậu mãi",
    excerpt: "Cách tra cứu order code và xử lý các trạng thái pending, processing, done.",
    content: [
      "Mỗi đơn hàng tạo ra một mã order dạng TDLG-timestamp. Mã này có thể dùng để đối soát nội bộ hoặc mở rộng sang route tracking riêng.",
      "Ở phiên bản hiện tại, backend lưu trạng thái khởi tạo là pending. Đây là điểm hợp lý để tích hợp quy trình xử lý thực tế phía sau.",
      "Khi cần nâng cấp, có thể thêm route admin hoặc worker để cập nhật trạng thái, gửi email và đẩy thông báo."
    ]
  }
];

export const vouchers = [
  {
    code: "PROMOTION1",
    description: "Giảm 18% cho đa số sản phẩm đang mở bán, giới hạn mức giảm tối đa để giữ biên hợp lý.",
    type: "percentage",
    value: 18,
    maxDiscount: 200000,
    minOrderValue: 0,
    scope: "Toàn shop"
  },
  {
    code: "TANK10",
    description: "Giảm 10% cho đơn từ 300.000 ₫ thuộc nhóm phương tiện chiến đấu mặt đất.",
    type: "percentage",
    value: 10,
    maxDiscount: 120000,
    minOrderValue: 300000,
    scope: "Tank"
  },
  {
    code: "GEAR50000",
    description: "Giảm trực tiếp 50.000 ₫ cho đơn từ 600.000 ₫.",
    type: "fixed",
    value: 50000,
    minOrderValue: 600000,
    scope: "Toàn shop"
  }
];

export const policies = {
  terms: {
    title: "Điều khoản sử dụng",
    summary: "Điều khoản áp dụng cho việc sử dụng website, gửi form và tạo đơn hàng.",
    content: [
      "Khi sử dụng website, bạn đồng ý cung cấp thông tin chính xác cho các biểu mẫu mua hàng, newsletter hoặc custom request.",
      "Website có quyền điều chỉnh giá, nội dung và voucher khi cần thiết để bảo đảm tính nhất quán vận hành.",
      "Mọi dữ liệu order hoặc request được lưu nhằm phục vụ xử lý nghiệp vụ và chăm sóc khách hàng."
    ]
  },
  privacy: {
    title: "Chính sách riêng tư",
    summary: "Mô tả cách website lưu và dùng thông tin khách hàng.",
    content: [
      "Website lưu các dữ liệu như email đăng ký, yêu cầu custom và đơn hàng để phục vụ vận hành nội bộ.",
      "Thông tin này không được bán lại cho bên thứ ba; phạm vi sử dụng giới hạn trong chăm sóc khách hàng, xác minh đơn và nâng cấp dịch vụ.",
      "Khi cần tích hợp thêm hệ thống email hoặc CRM, người dùng nên được thông báo rõ về phạm vi chia sẻ dữ liệu."
    ]
  },
  cookies: {
    title: "Chính sách cookie",
    summary: "Cookie và local storage được dùng để giữ cart, trạng thái minigame và thao tác cơ bản.",
    content: [
      "Website dùng local storage để lưu giỏ hàng ở phía trình duyệt nhằm tạo trải nghiệm nhanh và ổn định.",
      "Cookie hoặc các cơ chế lưu tương tự có thể được dùng về sau để phục vụ đăng nhập, tracking đơn và cá nhân hóa trải nghiệm.",
      "Người dùng có thể xóa dữ liệu lưu cục bộ bất kỳ lúc nào trong trình duyệt của mình."
    ]
  }
};

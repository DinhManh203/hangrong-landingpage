import { createDefaultPages, createSectionPreset } from "./builder-presets";
import type { BuilderTemplateDTO } from "./builder-schema";
import type { SiteConfig } from "./site-config-schema";

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  schemaVersion: 2,
  theme: {
    skyFrom: "#0e4990",
    skyVia: "#2770b4",
    skyTo: "#8ac0dc",
    accentColor: "#fde68a",
    cardBg: "#fff8eb",
    cardInk: "#4a2511",
    mutedInk: "#6b4423",
    ctaBg: "#f59e0b",
    cardRadiusPx: 24,
    showLoadingScreen: true,
    showPaperPlane: true,
    showCornerBushes: true,
    colorMode: "light",
    fontFamily: "boris",
    fontSizeScale: 1,
    spacingScale: 1,
    containerWidthPx: 1024,
    shadowPreset: "cartoon",
    buttonPreset: "pill-cartoon",
    radiusPreset: "rounded",
  },
  header: {
    logoSrc: "/logo-images/header_logo.png",
    logoAlt: "Flavour Street",
    downloadLabel: "Tải xuống",
    downloadHref: "/#tai-xuong",
    navLinks: [
      { id: "nav-home", label: "Tổng quan", href: "/", visible: true },
      { id: "nav-news", label: "Tin tức", href: "/tin-tuc", visible: true },
      { id: "nav-about", label: "Về chúng tôi", href: "/ve-chung-toi", visible: true },
      { id: "nav-contact", label: "Liên hệ", href: "/lien-he", visible: true },
    ],
  },
  home: {
    playButtonLabel: "Xem Trailer",
    pauseOverlayLabel: "Tiếp tục phát",
    replayOverlayLabel: "Phát lại",
    trailerSrc: "/videos/rick_roll_.mp4",
    entranceDelayMs: 4500,
  },
  about: {
    sections: [
      { id: "hero", label: "Hero giới thiệu", visible: true },
      { id: "story", label: "Our Story (Câu chuyện)", visible: true },
      { id: "values", label: "Mission & Values", visible: true },
      { id: "showcase", label: "Games Showcase", visible: true },
      { id: "team", label: "Team (Đội ngũ)", visible: true },
      { id: "cta", label: "Contact CTA", visible: true },
    ],
    heroBadge: "Về Flavour Street",
    heroTitle: "Mang cả góc phố ẩm thực Việt lên hành trình giao hàng vui nhộn",
    heroSubtitle:
      "Chúng mình tạo nên Flavour Street từ tình yêu với những gánh hàng rong đầu ngõ, mùi khói bếp quen thuộc và năng lượng rộn ràng của đường phố mỗi buổi chiều.",
    heroPrimaryCtaLabel: "Khám phá game",
    heroSecondaryCtaLabel: "Kết nối đội ngũ",
    stats: [
      { id: "stat-year", value: "2024", label: "Năm khởi đầu" },
      { id: "stat-dishes", value: "30+", label: "Món đường phố" },
      { id: "stat-indie", value: "100%", label: "Indie Việt" },
    ],
    storyTag: "Our Story",
    storyTitle: "Từ ý tưởng nhỏ bên xe đẩy vỉa hè",
    storyParagraph1:
      "Dự án bắt đầu vào một buổi tối cuối năm tại Sài Gòn, khi cả nhóm tự hỏi: điều gì sẽ xảy ra nếu mọi khung cảnh quen thuộc từ tô hủ tiếu gõ đến anh shipper chạy ngược xuôi được đưa vào một tựa game hoạt họa đầy màu sắc?",
    storyParagraph2:
      "Sau nhiều tháng phác thảo tay và thử nghiệm cơ chế nấu ăn kết hợp chạy xe giao hàng, Flavour Street dần thành hình với mục tiêu mang lại trải nghiệm thư giãn nhưng luôn rộn rã tiếng cười.",
    storyLogoSrc: "/logo-images/header_logo.png",
    storyMascotSrc: "/gif/loading-rider-transparent.webp",
    valuesTag: "Mission & Values",
    valuesTitle: "Điều tụi mình luôn giữ trong từng sản phẩm",
    values: [
      {
        id: "val-identity",
        title: "Bản sắc gần gũi",
        description:
          "Tái hiện trọn vẹn âm thanh rộn rã, bảng hiệu mộc mạc và hương vị vỉa hè thân quen.",
        icon: "flame",
      },
      {
        id: "val-play",
        title: "Vui tay dễ chạm",
        description:
          "Nhịp độ nấu nướng và giao hàng mượt mà, dễ làm quen nhưng đầy thử thách lúc cao điểm.",
        icon: "sparkles",
      },
      {
        id: "val-community",
        title: "Cùng cộng đồng lớn lên",
        description:
          "Mỗi phản hồi của người chơi đều là chất liệu giúp khu phố ngày càng sống động hơn.",
        icon: "heart",
      },
    ],
    showcaseBadge: "Dự án chủ lực",
    showcaseTag: "Games Showcase",
    showcaseSubtitle: "Mô phỏng ẩm thực & giao hàng indie",
    showcaseTitle: "Flavour Street — Phố Hàng Rong",
    showcaseDescription:
      "Vào vai chủ quán nhỏ kiêm shipper lanh lợi: chuẩn bị nguyên liệu, canh lửa đúng lúc rồi phóng xe giao nóng đến từng thực khách đang chờ dọc khu phố.",
    showcaseCtaLabel: "Xem Trailer trên Tổng quan",
    showcaseLogoSrc: "/logo-images/header_logo.png",
    showcaseFeatures: [
      { id: "feat-cook", label: "Đứng bếp chế biến món", icon: "utensils" },
      { id: "feat-deliver", label: "Chạy xe giao hàng nhanh", icon: "bike" },
      { id: "feat-upgrade", label: "Mở rộng gánh hàng rong", icon: "store" },
      { id: "feat-explore", label: "Khám phá từng góc phố", icon: "compass" },
    ],
    teamTag: "Team",
    teamTitle: "Những thành viên đồng hành",
    teamLocation: "Nhóm phát triển mẫu tại TP. Hồ Chí Minh",
    teamMembers: [
      {
        id: "member-1",
        name: "Minh Anh",
        role: "Game Designer",
        bio: "Xây dựng vòng lặp lối chơi và cân bằng thử thách từng màn.",
        initials: "MA",
        icon: "gamepad",
      },
      {
        id: "member-2",
        name: "Gia Huy",
        role: "Lead Artist",
        bio: "Thổi hồn nét vẽ tay cho món ăn, nhân vật và phố phường.",
        initials: "GH",
        icon: "palette",
      },
      {
        id: "member-3",
        name: "Thảo Nguyên",
        role: "Gameplay Developer",
        bio: "Hoàn thiện chuyển động xe cộ và hiệu ứng mượt trên mọi máy.",
        initials: "TN",
        icon: "code",
      },
      {
        id: "member-4",
        name: "Đức Thịnh",
        role: "Sound & Story",
        bio: "Chăm chút tiếng rao, âm thanh đường phố và lời thoại dí dỏm.",
        initials: "ĐT",
        icon: "music",
      },
    ],
    ctaBadge: "Contact CTA",
    ctaTitle: "Cùng trò chuyện với đội ngũ Flavour Street",
    ctaSubtitle:
      "Bạn muốn góp ý tính năng mới, hợp tác phát triển hay chỉ đơn giản là gửi lời chào? Hãy ghé trang liên hệ của tụi mình nhé!",
    ctaPrimaryLabel: "Liên hệ ngay",
    ctaSecondaryLabel: "Về Tổng quan",
  },
  news: {
    sections: [
      { id: "catalog", label: "Bộ lọc & Lưới tin tức", visible: true },
      { id: "newsletter", label: "Bản tin & Cộng đồng", visible: true },
      { id: "footer", label: "Chân trang (Footer)", visible: true },
    ],
    filterHeading: "Chuyên mục",
    latestHeading: "Tin tức mới nhất",
    searchPlaceholder: "Tìm tin tức...",
    loadMoreLabel: "Xem thêm tin tức",
    pageBatch: 6,
    loadStep: 3,
    articles: [
      {
        id: "devlog-scooter-physics",
        title: "Devlog #04: Cảm giác lái xe máy giao hàng & hiệu ứng bánh xe",
        summary:
          "Cách tụi mình tinh chỉnh gia tốc mượt mà và vệt tia cam bật lên dưới bánh sau khi shipper tăng tốc.",
        content:
          "Để mỗi chuyến giao hàng tạo cảm giác lanh lợi mà vẫn dễ điều khiển bằng một tay, nhóm thiết kế đường cong tăng tốc riêng cho xe đẩy và thêm hiệu ứng tia cam đồng bộ theo vận tốc thực.",
        category: "Devlog",
        date: "05/12/2026",
        published: true,
      },
      {
        id: "update-menu-dishes",
        title: "Bổ sung 8 món ăn đường phố mới: Bánh mì chảo & Hủ tiếu gõ",
        summary:
          "Thêm nhiều combo topping phong phú đòi hỏi phản xạ ghép món nhanh tay hơn trong giờ tan tầm.",
        content:
          "Bản cập nhật nội dung tháng 12 mang đến loạt nguyên liệu tươi mới, tiếng xèo xèo khi áp chảo và hệ thống đánh giá độ hài lòng giúp khách quen quay lại nhiều hơn.",
        category: "Cập nhật",
        date: "01/12/2026",
        published: true,
      },
      {
        id: "announce-trailer-preview",
        title: "Hé lộ đoạn Trailer giới thiệu chính thức trên trang Tổng quan",
        summary:
          "Trải nghiệm nút Xem Trailer cùng trình phát video tùy chỉnh ngay giữa bầu trời Flavour Street.",
        content:
          "Từ hôm nay, bạn có thể nhấn nút Xem Trailer ngay tại trang chủ để thưởng thức video giới thiệu sau màn lượn vòng của chiếc máy bay giấy.",
        category: "Thông báo",
        date: "27/11/2026",
        published: true,
      },
      {
        id: "devlog-foliage-sway",
        title: "Devlog #03: Khi tán cây góc phố đung đưa theo con trỏ chuột",
        summary:
          "Chia sẻ kỹ thuật kết hợp sin đa tần để tạo hiệu ứng gió thổi tự nhiên trên bụi cây hoạt họa.",
        content:
          "Thay vì vòng lặp cứng nhắc, mỗi cụm bụi cây dùng hàm smoothstep kết hợp vận tốc con trỏ chuột để phản ứng êm ái mỗi khi bạn lướt qua góc màn hình.",
        category: "Devlog",
        date: "22/11/2026",
        published: true,
      },
      {
        id: "update-night-lighting",
        title: "Cân chỉnh ánh sáng khu phố chiều tà & biển hiệu gỗ nổi bật",
        summary:
          "Nâng độ tương phản cho quầy hàng rong và bảng chữ DFVN Boris dễ đọc trên cả điện thoại.",
        content:
          "Nhóm mỹ thuật đã rà soát toàn bộ sắc độ bầu trời, khung kính mờ và thẻ hoạt họa kem nâu để giữ chữ rõ nét ở mọi điều kiện ánh sáng màn hình.",
        category: "Cập nhật",
        date: "18/11/2026",
        published: true,
      },
      {
        id: "announce-community-test",
        title: "Mở đăng ký góp ý & thử nghiệm cùng cộng đồng indie Sài Gòn",
        summary:
          "Gửi ý tưởng món ăn quê hương bạn muốn xuất hiện trong khu phố qua trang Liên hệ.",
        content:
          "Mỗi góp ý về món đặc sản vùng miền hoặc nhiệm vụ giao hàng vui nhộn đều được tụi mình ghi nhận cho lộ trình phát triển quý tới.",
        category: "Thông báo",
        date: "12/11/2026",
        published: true,
      },
      {
        id: "update-sound-street",
        title: "Bản vá âm thanh vỉa hè: Thêm tiếng chuông xe và rao hàng",
        summary:
          "Tinh chỉnh âm lượng cân bằng hơn giữa tiếng bếp nấu, xe cộ và nhạc nền vui tươi.",
        content:
          "Bản vá nhỏ giúp các lớp hiệu ứng âm thanh tách bạch rõ ràng hơn khi nhiều đơn hàng đổ về cùng lúc.",
        category: "Cập nhật",
        date: "06/11/2026",
        published: true,
      },
      {
        id: "devlog-ui-cards",
        title: "Devlog #02: Thiết kế hệ thống thẻ hoạt họa viền nâu đặc trưng",
        summary:
          "Lý do tụi mình chọn bảng màu kem ấm #fff8eb kết hợp sắc vàng bơ #fde68a làm điểm nhấn.",
        content:
          "Ngôn ngữ thẻ bo tròn viền dày giúp giao diện vừa thân thiện như menu quán ăn, vừa nổi bật trên nền trời xanh chuyển sắc.",
        category: "Devlog",
        date: "29/10/2026",
        published: true,
      },
      {
        id: "announce-kickoff",
        title: "Nhật ký khởi động dự án Flavour Street — Hàng Rong Việt Nam",
        summary:
          "Cột mốc đầu tiên đánh dấu ngày đội ngũ chính thức bắt tay xây dựng khu phố ẩm thực.",
        content:
          "Từ vài bản vẽ nháp đầu tiên về chiếc xe máy giao đồ ăn, dự án giờ đã có website chính thức, bản dựng thử nghiệm và cộng đồng đồng hành.",
        category: "Thông báo",
        date: "15/10/2026",
        published: true,
      },
    ],
    newsletterBadge: "Stay Updated",
    newsletterTitle: "Nhận bản tin & gia nhập cộng đồng Flavour Street",
    newsletterSubtitle:
      "Đăng ký email để nhận thông báo bản cập nhật mới nhất hoặc kết nối cùng bạn chơi khác.",
    newsletterButtonLabel: "Đăng ký",
    discordHref: "https://discord.com",
    facebookHref: "https://facebook.com",
    footerBrand: "Flavour Street",
    footerTagline: "Phố Ẩm Thực Hàng Rong • Indie Game Studio",
    footerEmail: "hello@flavourstreet.vn",
    footerAddress: "Quận 1, TP. Hồ Chí Minh",
    footerCopyright: "© 2026 Flavour Street. Bảo lưu mọi quyền.",
  },
  contact: {
    heading: "Liên hệ với chúng tôi",
    subtitle: "Gửi góp ý, báo lỗi hoặc đề xuất hợp tác cùng tụi mình ngay tại đây.",
    infoTitle: "Thông tin kết nối",
    infoSubtitle: "Đội ngũ luôn sẵn sàng lắng nghe phản hồi từ người chơi và đối tác.",
    supportHours: "Hỗ trợ: Thứ 2 – Thứ 6 (09:00 – 18:00)",
    channels: [
      {
        id: "chan-email",
        label: "Email hỗ trợ",
        value: "hello@flavourstreet.vn",
        href: "mailto:hello@flavourstreet.vn",
        icon: "mail",
      },
      {
        id: "chan-discord",
        label: "Discord cộng đồng",
        value: "discord.gg/flavourstreet",
        href: "https://discord.com",
        icon: "message",
      },
      {
        id: "chan-fb",
        label: "Fanpage Facebook",
        value: "fb.com/flavourstreet",
        href: "https://facebook.com",
        icon: "globe",
      },
      {
        id: "chan-address",
        label: "Địa chỉ",
        value: "Quận 1, TP. Hồ Chí Minh",
        href: "",
        icon: "map",
      },
    ],
    formTitle: "Gửi tin nhắn",
    formSubtitle: "Điền thông tin bên dưới, đội ngũ sẽ liên hệ lại với bạn.",
    submitLabel: "Gửi tin nhắn",
  },
  pages: createDefaultPages(),
};

export const STARTER_TEMPLATES: Omit<BuilderTemplateDTO, "createdAt">[] = [
  {
    id: "tpl-game-launch",
    name: "Ra mắt Game / Event",
    category: "Landing",
    description: "Bố cục Hero banner nổi bật, lưới tính năng 3 cột, cảm nhận người chơi & CTA.",
    isSystem: true,
    ownerId: "system-admin",
    sections: [
      createSectionPreset("hero"),
      createSectionPreset("services"),
      createSectionPreset("testimonials"),
      createSectionPreset("cta"),
      createSectionPreset("footer"),
    ],
  },
  {
    id: "tpl-studio-showcase",
    name: "Indie Studio Showcase",
    category: "Studio",
    description: "Kể chuyện Studio, dự án bản đồ game, đội ngũ phát triển và lời kêu gọi liên hệ.",
    isSystem: true,
    ownerId: "system-admin",
    sections: [
      createSectionPreset("about"),
      createSectionPreset("projects"),
      createSectionPreset("team"),
      createSectionPreset("contact"),
    ],
  },
  {
    id: "tpl-devlog-hub",
    name: "Cổng thông tin & Tin tức",
    category: "Tin tức",
    description: "Giới thiệu bản tin nhanh, portfolio khu phố và chân trang đầy đủ.",
    isSystem: true,
    ownerId: "system-admin",
    sections: [
      createSectionPreset("hero"),
      createSectionPreset("news"),
      createSectionPreset("portfolio"),
      createSectionPreset("footer"),
    ],
  },
];

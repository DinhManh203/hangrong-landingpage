import type {
  BuilderElement,
  BuilderPage,
  BuilderSection,
  ElementType,
  SectionPresetType,
} from "./builder-schema";

let seqCounter = 0;

export function makeBuilderId(prefix: string): string {
  seqCounter = (seqCounter + 1) % 10000;
  return `${prefix}-${Date.now().toString(36)}-${seqCounter.toString(36)}`;
}

export function createElementPreset(type: ElementType): BuilderElement {
  const id = makeBuilderId(type);
  switch (type) {
    case "heading":
      return {
        id,
        name: "Tiêu đề",
        type: "heading",
        content: { text: "Tiêu đề nổi bật mới", headingLevel: "h2" },
        styles: {
          base: { fontSizePx: 32, fontWeight: "700", textAlign: "center", color: "#ffffff" },
          mobile: { fontSizePx: 24 },
        },
      };
    case "text":
      return {
        id,
        name: "Đoạn văn bản",
        type: "text",
        content: {
          text: "Viết đoạn giới thiệu ngắn gọn, rõ ràng và gần gũi với người chơi tại đây.",
        },
        styles: {
          base: { fontSizePx: 16, lineHeight: "relaxed", color: "#ffffff" },
        },
      };
    case "richtext":
      return {
        id,
        name: "Rich Text",
        type: "richtext",
        content: {
          richText:
            "Hỗ trợ định dạng **in đậm**, *in nghiêng* và [liên kết an toàn](/lien-he) trực tiếp trong trình chỉnh sửa.",
        },
        styles: { base: { fontSizePx: 16, lineHeight: "relaxed", color: "#ffffff" } },
      };
    case "badge":
      return {
        id,
        name: "Nhãn Badge",
        type: "badge",
        content: { text: "Mới cập nhật", iconName: "sparkles" },
        styles: {
          base: {
            backgroundColor: "#fde68a",
            color: "#4a2511",
            borderRadiusPx: 32,
            borderWidth: 2,
            borderColor: "#4a2511",
            fontSizePx: 13,
            fontWeight: "700",
            paddingX: 14,
            paddingY: 6,
          },
        },
      };
    case "button":
      return {
        id,
        name: "Nút CTA",
        type: "button",
        content: { buttonLabel: "Khám phá ngay", href: "/tin-tuc", buttonVariant: "primary" },
        styles: {
          base: {
            backgroundColor: "#f59e0b",
            color: "#4a2511",
            borderColor: "#4a2511",
            borderWidth: 3,
            borderRadiusPx: 32,
            boxShadow: "cartoon",
            fontWeight: "700",
            paddingX: 24,
            paddingY: 12,
          },
        },
      };
    case "image":
      return {
        id,
        name: "Hình ảnh",
        type: "image",
        content: { src: "/logo-images/header_logo.png", alt: "Hình minh họa Flavour Street" },
        styles: {
          base: { width: "auto", borderRadiusPx: 16 },
        },
      };
    case "media":
      return {
        id,
        name: "Media Player",
        type: "media",
        content: { src: "/videos/rick_roll_.mp4", mediaKind: "video", alt: "Media Preview" },
        styles: { base: { borderRadiusPx: 20, width: "full", overflow: "hidden" } },
      };
    case "icon":
      return {
        id,
        name: "Biểu tượng",
        type: "icon",
        content: { iconName: "flame", text: "Điểm nhấn" },
        styles: {
          base: {
            backgroundColor: "#fde68a",
            color: "#4a2511",
            borderWidth: 2,
            borderColor: "#4a2511",
            borderRadiusPx: 16,
            paddingX: 14,
            paddingY: 10,
          },
        },
      };
    case "card":
      return {
        id,
        name: "Thẻ nội dung",
        type: "card",
        content: {
          text: "Tính năng nổi bật",
          subtitle: "Mô tả lợi ích hoặc câu chuyện chi tiết trong một thẻ hoạt họa bo tròn.",
          iconName: "star",
          buttonLabel: "Xem thêm",
          href: "/ve-chung-toi",
        },
        styles: {
          base: {
            backgroundColor: "#fff8eb",
            color: "#4a2511",
            borderWidth: 3,
            borderColor: "#4a2511",
            borderRadiusPx: 24,
            boxShadow: "cartoon",
            paddingX: 24,
            paddingY: 24,
          },
        },
      };
    case "grid":
      return {
        id,
        name: "Lưới thẻ (Grid)",
        type: "grid",
        content: {
          columns: 3,
          items: [
            {
              id: makeBuilderId("item"),
              title: "Món ngon đường phố",
              description: "Chế biến nhanh tay, giữ trọn hương vị truyền thống.",
              badge: "Mới",
              iconName: "utensils",
            },
            {
              id: makeBuilderId("item"),
              title: "Giao hàng tốc độ",
              description: "Luồn lách qua mọi con hẻm để giao nóng đúng giờ.",
              badge: "Hot",
              iconName: "bike",
            },
            {
              id: makeBuilderId("item"),
              title: "Nâng cấp xe đẩy",
              description: "Mở rộng thực đơn và trang trí góc phố của riêng bạn.",
              badge: "Indie",
              iconName: "store",
            },
          ],
        },
        styles: {
          base: { display: "grid", gridCols: 3, gap: 20 },
          tablet: { gridCols: 2 },
          mobile: { gridCols: 1 },
        },
      };
    case "divider":
      return {
        id,
        name: "Đường kẻ / Khoảng trống",
        type: "divider",
        content: { text: "" },
        styles: { base: { marginTop: 12, marginBottom: 12, opacity: 0.3 } },
      };
  }
}

export function createSectionPreset(presetType: SectionPresetType): BuilderSection {
  const id = makeBuilderId(`sec-${presetType}`);

  const makeSection = (
    name: string,
    elements: BuilderElement[],
    styles: BuilderSection["styles"] = {
      base: { paddingX: 24, paddingY: 40, borderRadiusPx: 24, animation: "fade-in" },
      mobile: { paddingX: 16, paddingY: 28 },
    }
  ): BuilderSection => ({
    id,
    name,
    presetType,
    styles,
    elements,
  });

  switch (presetType) {
    case "hero":
      return makeSection("Hero Banner", [
        { ...createElementPreset("badge"), content: { text: "Phiên bản mới", iconName: "sparkles" } },
        {
          ...createElementPreset("heading"),
          content: { text: "Chào mừng đến khu phố Flavour Street", headingLevel: "h1" },
          styles: { base: { fontSizePx: 44, fontWeight: "700", textAlign: "center", color: "#ffffff" }, mobile: { fontSizePx: 30 } },
        },
        {
          ...createElementPreset("text"),
          content: { text: "Tựa game nấu ăn đường phố và giao hàng đầy tiếng cười từ đội ngũ indie Việt." },
          styles: { base: { fontSizePx: 18, textAlign: "center", color: "#ffffff" } },
        },
        {
          ...createElementPreset("button"),
          content: { buttonLabel: "Trải nghiệm ngay", href: "/#tai-xuong", buttonVariant: "primary" },
        },
      ], {
        base: { display: "flex", flexDirection: "column", alignItems: "center", gap: 16, paddingX: 24, paddingY: 48, borderRadiusPx: 24, animation: "slide-up" },
        mobile: { paddingX: 16, paddingY: 32 },
      });

    case "services":
      return makeSection("Services / Tính năng", [
        { ...createElementPreset("heading"), content: { text: "Điểm nhấn trải nghiệm", headingLevel: "h2" } },
        { ...createElementPreset("grid") },
      ], {
        base: { display: "flex", flexDirection: "column", gap: 20, paddingX: 24, paddingY: 36, animation: "fade-in" },
        mobile: { paddingX: 16, paddingY: 24 },
      });

    case "portfolio":
    case "projects":
      return makeSection(presetType === "portfolio" ? "Portfolio / Thư viện" : "Projects / Dự án", [
        { ...createElementPreset("heading"), content: { text: presetType === "portfolio" ? "Bộ sưu tập góc phố" : "Dự án đang phát triển", headingLevel: "h2" } },
        {
          ...createElementPreset("grid"),
          content: {
            columns: 2,
            items: [
              { id: makeBuilderId("p1"), title: "Khu Chợ Đêm Bến Thành", description: "Bản đồ rực rỡ ánh đèn với 12 quầy hàng rong đặc sản.", badge: "Map #1", iconName: "compass" },
              { id: makeBuilderId("p2"), title: "Hẻm Ăn Vặt Sài Gòn", description: "Đường hẻm uốn lượn thử thách tay lái giao hàng giờ tan tầm.", badge: "Map #2", iconName: "bike" },
            ],
          },
          styles: { base: { display: "grid", gridCols: 2, gap: 20 }, mobile: { gridCols: 1 } },
        },
      ], {
        base: { display: "flex", flexDirection: "column", gap: 20, paddingX: 24, paddingY: 36 },
      });

    case "testimonials":
      return makeSection("Testimonials / Cảm nhận", [
        { ...createElementPreset("heading"), content: { text: "Cộng đồng nói gì?", headingLevel: "h2" } },
        {
          ...createElementPreset("card"),
          content: {
            text: "“Nhịp chơi cực cuốn và tiếng rao hàng rất thân quen!”",
            subtitle: "— Minh Khoa, Game Tester tại TP.HCM",
            iconName: "heart",
          },
        },
      ], {
        base: { display: "flex", flexDirection: "column", gap: 18, paddingX: 24, paddingY: 36 },
      });

    case "cta":
      return makeSection("Call To Action", [
        {
          ...createElementPreset("card"),
          content: {
            text: "Sẵn sàng nhập vai shipper ẩm thực?",
            subtitle: "Theo dõi tin mới nhất hoặc gửi lời nhắn cho nhóm phát triển bất cứ lúc nào.",
            buttonLabel: "Liên hệ ngay",
            href: "/lien-he",
            iconName: "zap",
          },
        },
      ], {
        base: { paddingX: 24, paddingY: 32 },
      });

    case "footer":
      return makeSection("Footer chân trang", [
        {
          ...createElementPreset("richtext"),
          content: { richText: "**Flavour Street** • Phố Ẩm Thực Hàng Rong Indie • [Liên hệ](/lien-he) • [Tin tức](/tin-tuc)" },
          styles: { base: { textAlign: "center", fontSizePx: 14, color: "#ffffff" } },
        },
      ], {
        base: {
          backgroundColor: "#07264d",
          borderWidth: 1,
          borderColor: "var(--fs-accent)",
          borderRadiusPx: 24,
          paddingX: 24,
          paddingY: 24,
        },
      });

    case "about":
      return makeSection("About Block", [
        { ...createElementPreset("badge"), content: { text: "Câu chuyện Studio", iconName: "flame" } },
        { ...createElementPreset("heading"), content: { text: "Từ xe đẩy vỉa hè đến tựa game indie", headingLevel: "h2" } },
        { ...createElementPreset("richtext") },
      ], {
        base: { display: "flex", flexDirection: "column", alignItems: "center", gap: 14, backgroundColor: "#07264d", borderRadiusPx: 24, paddingX: 28, paddingY: 36 },
      });

    case "team":
      return makeSection("Team Block", [
        { ...createElementPreset("heading"), content: { text: "Thành viên đồng hành", headingLevel: "h2" } },
        {
          ...createElementPreset("grid"),
          content: {
            columns: 2,
            items: [
              { id: makeBuilderId("t1"), title: "Game Design & Art", description: "Xây dựng thế giới ẩm thực sinh động và vui tay.", badge: "Core", iconName: "sparkles" },
              { id: makeBuilderId("t2"), title: "Engineering & Audio", description: "Hoàn thiện chuyển động 60fps và âm thanh đường phố.", badge: "Tech", iconName: "award" },
            ],
          },
          styles: { base: { display: "grid", gridCols: 2, gap: 18 }, mobile: { gridCols: 1 } },
        },
      ], {
        base: { display: "flex", flexDirection: "column", gap: 18, paddingX: 24, paddingY: 32 },
      });

    case "news":
      return makeSection("News Highlight", [
        { ...createElementPreset("heading"), content: { text: "Bản tin nhanh", headingLevel: "h2" } },
        { ...createElementPreset("card"), content: { text: "Cập nhật phát triển mới", subtitle: "Xem toàn bộ nhật ký Devlog tại trang Tin tức.", buttonLabel: "Đọc tin tức", href: "/tin-tuc", iconName: "globe" } },
      ], { base: { display: "flex", flexDirection: "column", gap: 16, paddingX: 24, paddingY: 32 } });

    case "contact":
      return makeSection("Contact Block", [
        { ...createElementPreset("card"), content: { text: "Kết nối cùng đội ngũ", subtitle: "Gửi email tới hello@flavourstreet.vn hoặc ghé trang Liên hệ.", buttonLabel: "Mở form liên hệ", href: "/lien-he", iconName: "mail" } },
      ], { base: { paddingX: 24, paddingY: 32 } });

    default:
      return makeSection("Khối tùy chỉnh", [
        { ...createElementPreset("heading"), content: { text: "Khối nội dung mới", headingLevel: "h2" } },
        { ...createElementPreset("text") },
      ], {
        base: { display: "flex", flexDirection: "column", gap: 14, paddingX: 24, paddingY: 32 },
      });
  }
}

export function createDefaultPages(): BuilderPage[] {
  return [
    {
      id: "page-home",
      slug: "/",
      title: "Tổng quan",
      description: "Trang chủ giới thiệu Trailer Flavour Street.",
      isSystem: true,
      published: true,
      ownerId: "system-admin",
      sections: [
        {
          id: "sec-home-trailer",
          name: "Trình phát Trailer chính",
          presetType: "native-home",
          nativeModule: "trailer",
          styles: { base: { visible: true, zIndex: 30 } },
          elements: [],
        },
      ],
    },
    {
      id: "page-news",
      slug: "/tin-tuc",
      title: "Tin tức",
      description: "Tin tức nổi bật, devlog và cập nhật mới nhất.",
      isSystem: true,
      published: true,
      ownerId: "system-admin",
      sections: [
        {
          id: "sec-news-catalog",
          name: "Bộ lọc & Lưới bài viết",
          presetType: "native-news",
          nativeModule: "news-catalog",
          styles: { base: { visible: true } },
          elements: [],
        },
        {
          id: "sec-news-newsletter",
          name: "Đăng ký nhận tin",
          presetType: "native-news",
          nativeModule: "news-newsletter",
          styles: { base: { visible: true } },
          elements: [],
        },
        {
          id: "sec-news-footer",
          name: "Footer chân trang",
          presetType: "native-news",
          nativeModule: "news-footer",
          styles: { base: { visible: true } },
          elements: [],
        },
      ],
    },
    {
      id: "page-about",
      slug: "/ve-chung-toi",
      title: "Về chúng tôi",
      description: "Câu chuyện, sứ mệnh, trò chơi và đội ngũ Flavour Street.",
      isSystem: true,
      published: true,
      ownerId: "system-admin",
      sections: [
        {
          id: "sec-about-hero",
          name: "Hero giới thiệu",
          presetType: "native-about",
          nativeModule: "about-hero",
          styles: { base: { visible: true } },
          elements: [],
        },
        {
          id: "sec-about-story",
          name: "Our Story (Câu chuyện)",
          presetType: "native-about",
          nativeModule: "about-story",
          styles: { base: { visible: true } },
          elements: [],
        },
        {
          id: "sec-about-values",
          name: "Mission & Values",
          presetType: "native-about",
          nativeModule: "about-values",
          styles: { base: { visible: true } },
          elements: [],
        },
        {
          id: "sec-about-showcase",
          name: "Games Showcase",
          presetType: "native-about",
          nativeModule: "about-showcase",
          styles: { base: { visible: true } },
          elements: [],
        },
        {
          id: "sec-about-team",
          name: "Team (Đội ngũ)",
          presetType: "native-about",
          nativeModule: "about-team",
          styles: { base: { visible: true } },
          elements: [],
        },
        {
          id: "sec-about-cta",
          name: "Contact CTA",
          presetType: "native-about",
          nativeModule: "about-cta",
          styles: { base: { visible: true } },
          elements: [],
        },
      ],
    },
    {
      id: "page-contact",
      slug: "/lien-he",
      title: "Liên hệ",
      description: "Kênh kết nối và biểu mẫu gửi tin nhắn Flavour Street.",
      isSystem: true,
      published: true,
      ownerId: "system-admin",
      sections: [
        {
          id: "sec-contact-main",
          name: "Thông tin & Form liên hệ",
          presetType: "native-contact",
          nativeModule: "contact-main",
          styles: { base: { visible: true } },
          elements: [],
        },
      ],
    },
  ];
}

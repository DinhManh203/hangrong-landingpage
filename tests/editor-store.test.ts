import { describe, expect, it } from "vitest";
import { createElementPreset, createSectionPreset } from "@/lib/builder-presets";
import { DEFAULT_SITE_CONFIG } from "@/lib/default-site-config";
import {
  createInitialEditorState,
  editorReducer,
  MAX_HISTORY_SNAPSHOTS,
} from "@/lib/editor/editor-store";
import { isVisibleAtBreakpoint, resolveResponsiveStyle } from "@/lib/responsive-style";
import { migrateToSiteConfigV2 } from "@/lib/site-config-migration";

function makeStore() {
  return createInitialEditorState({
    draftConfig: DEFAULT_SITE_CONFIG,
    publishedConfig: DEFAULT_SITE_CONFIG,
    draftVersion: 1,
    publishedVersion: 1,
  });
}

describe("Editor Store — Pages, Sections, Elements, Undo/Redo & Responsive", () => {
  it("supports creating, renaming, duplicating, and deleting custom pages while protecting system pages", () => {
    let s = makeStore();
    const initialCount = s.document.pages.length;

    s = editorReducer(s, {
      type: "CREATE_PAGE",
      title: "Sự kiện Tết",
      slug: "/su-kien-tet",
      ownerId: "usr_admin",
    });
    expect(s.document.pages).toHaveLength(initialCount + 1);
    const created = s.document.pages[s.document.pages.length - 1];
    expect(created.slug).toBe("/su-kien-tet");

    s = editorReducer(s, {
      type: "RENAME_PAGE",
      pageId: created.id,
      title: "Sự kiện Mùa Xuân",
      slug: "/mua-xuan",
    });
    expect(s.document.pages.find((p) => p.id === created.id)?.slug).toBe("/mua-xuan");

    s = editorReducer(s, { type: "DUPLICATE_PAGE", pageId: created.id, ownerId: "usr_admin" });
    expect(s.document.pages).toHaveLength(initialCount + 2);

    // Attempt to delete system page `/` -> should remain untouched
    const beforeSysDelete = s.document.pages.length;
    s = editorReducer(s, { type: "DELETE_PAGE", pageId: "page-home" });
    expect(s.document.pages).toHaveLength(beforeSysDelete);

    // Delete custom page -> succeeds
    s = editorReducer(s, { type: "DELETE_PAGE", pageId: created.id });
    expect(s.document.pages).toHaveLength(beforeSysDelete - 1);
  });

  it("supports section add, duplicate, copy/paste, drag reorder, and element cross-section moves", () => {
    let s = makeStore();
    s = editorReducer(s, {
      type: "CREATE_PAGE",
      title: "Test Builder",
      slug: "/test-builder",
      ownerId: "usr_admin",
    });

    const secA = createSectionPreset("hero");
    const secB = createSectionPreset("services");
    s = editorReducer(s, { type: "ADD_SECTION", section: secA });
    s = editorReducer(s, { type: "ADD_SECTION", section: secB });

    const page = s.document.pages.find((p) => p.id === s.activePageId)!;
    expect(page.sections.length).toBeGreaterThanOrEqual(3);

    // Drag reorder secB ahead of secA
    const idxA = page.sections.findIndex((x) => x.id === secA.id);
    const idxB = page.sections.findIndex((x) => x.id === secB.id);
    s = editorReducer(s, { type: "MOVE_SECTION_INDEX", fromIndex: idxB, toIndex: idxA });
    const reordered = s.document.pages.find((p) => p.id === s.activePageId)!;
    expect(reordered.sections[idxA].id).toBe(secB.id);

    // Duplicate & Copy/Paste section
    s = editorReducer(s, { type: "COPY_SECTION", sectionId: secB.id });
    s = editorReducer(s, { type: "PASTE_SECTION", afterSectionId: secA.id });
    const afterPaste = s.document.pages.find((p) => p.id === s.activePageId)!;
    expect(afterPaste.sections.length).toBe(reordered.sections.length + 1);

    // Move element from secA into secB
    const newEl = createElementPreset("badge");
    s = editorReducer(s, { type: "ADD_ELEMENT", sectionId: secA.id, element: newEl });
    s = editorReducer(s, {
      type: "MOVE_ELEMENT",
      fromSectionId: secA.id,
      elementId: newEl.id,
      toSectionId: secB.id,
      toIndex: 0,
    });
    const finalPage = s.document.pages.find((p) => p.id === s.activePageId)!;
    expect(finalPage.sections.find((x) => x.id === secA.id)?.elements.some((e) => e.id === newEl.id)).toBe(false);
    expect(finalPage.sections.find((x) => x.id === secB.id)?.elements[0].id).toBe(newEl.id);
  });

  it("maintains accurate Undo / Redo history capped at MAX_HISTORY_SNAPSHOTS", () => {
    let s = makeStore();
    for (let i = 0; i < MAX_HISTORY_SNAPSHOTS + 10; i++) {
      s = editorReducer(s, {
        type: "UPDATE_THEME",
        patch: { cardRadiusPx: 10 + (i % 20) },
      });
    }
    expect(s.past).toHaveLength(MAX_HISTORY_SNAPSHOTS);
    expect(s.isDirty).toBe(true);

    const lastRadius = s.document.theme.cardRadiusPx;
    s = editorReducer(s, { type: "UNDO" });
    expect(s.document.theme.cardRadiusPx).not.toBe(lastRadius);
    expect(s.future).toHaveLength(1);

    s = editorReducer(s, { type: "REDO" });
    expect(s.document.theme.cardRadiusPx).toBe(lastRadius);
    expect(s.future).toHaveLength(0);
  });

  it("inherits desktop/tablet styles cleanly and isolates mobile edits from desktop", () => {
    let s = makeStore();
    const sec = createSectionPreset("custom");
    const heading = createElementPreset("heading");
    sec.elements = [heading];
    s = editorReducer(s, { type: "ADD_SECTION", section: sec });

    // Edit desktop font size -> 40
    s = editorReducer(s, { type: "SET_BREAKPOINT", breakpoint: "desktop" });
    s = editorReducer(s, {
      type: "UPDATE_ELEMENT_STYLES",
      sectionId: sec.id,
      elementId: heading.id,
      patch: { fontSizePx: 40, paddingX: 24 },
    });

    // Edit mobile font size -> 22 & hide on mobile
    s = editorReducer(s, { type: "SET_BREAKPOINT", breakpoint: "mobile" });
    s = editorReducer(s, {
      type: "UPDATE_ELEMENT_STYLES",
      sectionId: sec.id,
      elementId: heading.id,
      patch: { fontSizePx: 22, visible: false },
    });

    const editedPage = s.document.pages.find((p) => p.id === s.activePageId)!;
    const editedEl = editedPage.sections.find((x) => x.id === sec.id)!.elements[0];

    expect(resolveResponsiveStyle(editedEl.styles, "desktop").fontSizePx).toBe(40);
    expect(resolveResponsiveStyle(editedEl.styles, "tablet").fontSizePx).toBe(40);
    expect(resolveResponsiveStyle(editedEl.styles, "mobile").fontSizePx).toBe(22);
    expect(resolveResponsiveStyle(editedEl.styles, "mobile").paddingX).toBe(24); // inherited!
    expect(isVisibleAtBreakpoint(editedEl.styles, "desktop")).toBe(true);
    expect(isVisibleAtBreakpoint(editedEl.styles, "mobile")).toBe(false);

    // Clear mobile override -> restores desktop inheritance
    s = editorReducer(s, {
      type: "RESET_ELEMENT_BREAKPOINT",
      sectionId: sec.id,
      elementId: heading.id,
      breakpoint: "mobile",
    });
    const resetEl = s.document.pages
      .find((p) => p.id === s.activePageId)!
      .sections.find((x) => x.id === sec.id)!.elements[0];
    expect(resolveResponsiveStyle(resetEl.styles, "mobile").fontSizePx).toBe(40);
    expect(isVisibleAtBreakpoint(resetEl.styles, "mobile")).toBe(true);
  });

  it("migrates legacy v1 SiteConfig without pages cleanly into valid v2 schema", () => {
    const legacyV1 = {
      theme: {
        skyFrom: "#111111",
        skyVia: "#222222",
        skyTo: "#333333",
        accentColor: "#fde68a",
        cardBg: "#fff8eb",
        cardInk: "#4a2511",
        mutedInk: "#6b4423",
        ctaBg: "#f59e0b",
        cardRadiusPx: 20,
        showLoadingScreen: false,
        showPaperPlane: false,
        showCornerBushes: true,
      },
      header: DEFAULT_SITE_CONFIG.header,
      home: DEFAULT_SITE_CONFIG.home,
      about: DEFAULT_SITE_CONFIG.about,
      news: DEFAULT_SITE_CONFIG.news,
      contact: DEFAULT_SITE_CONFIG.contact,
    };

    const migrated = migrateToSiteConfigV2(legacyV1);
    expect(migrated.schemaVersion).toBe(2);
    expect(migrated.theme.skyFrom).toBe("#111111");
    expect(migrated.theme.colorMode).toBe("light");
    expect(migrated.pages.length).toBe(4);
    expect(migrated.pages.map((p) => p.slug)).toEqual([
      "/",
      "/tin-tuc",
      "/ve-chung-toi",
      "/lien-he",
    ]);
  });
});

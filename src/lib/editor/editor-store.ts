import { createSectionPreset, makeBuilderId } from "../builder-presets";
import type {
  Breakpoint,
  BuilderElement,
  BuilderPage,
  BuilderSection,
  SectionPresetType,
  StyleProps,
} from "../builder-schema";
import { clearBreakpointOverrides, patchResponsiveStyle } from "../responsive-style";
import { sanitizePageSlug } from "../sanitize";
import type {
  AboutConfig,
  ContactConfig,
  HeaderConfig,
  HomeConfig,
  NewsConfig,
  SiteConfig,
  ThemeConfig,
} from "../site-config-schema";

export type LeftSidebarTab = "pages" | "layers" | "components" | "templates";
export type RightInspectorTab = "content" | "style" | "layout" | "advanced" | "global";
export type SaveStatus = "idle" | "saving" | "saved" | "offline-queued" | "conflict" | "error";

export const MAX_HISTORY_SNAPSHOTS = 40;

export interface EditorState {
  document: SiteConfig;
  serverVersion: number;
  publishedVersion: number;
  activePageId: string;
  selectedSectionId: string | null;
  selectedElementId: string | null;
  copiedSection: BuilderSection | null;
  breakpoint: Breakpoint;
  leftTab: LeftSidebarTab;
  rightTab: RightInspectorTab;
  showOutlines: boolean;
  previewCleanMode: boolean;
  past: SiteConfig[];
  future: SiteConfig[];
  isDirty: boolean;
  hasUnpublishedChanges: boolean;
  lastSavedJson: string;
  lastPublishedJson: string;
  saveStatus: SaveStatus;
  saveError: string | null;
}

export type EditorAction =
  | { type: "UNDO" }
  | { type: "REDO" }
  | { type: "SET_DOCUMENT"; document: SiteConfig; recordHistory?: boolean }
  | { type: "UPDATE_THEME"; patch: Partial<ThemeConfig> }
  | { type: "UPDATE_HEADER"; patch: Partial<HeaderConfig> }
  | { type: "UPDATE_HOME"; patch: Partial<HomeConfig> }
  | { type: "UPDATE_ABOUT"; patch: Partial<AboutConfig> }
  | { type: "UPDATE_NEWS"; patch: Partial<NewsConfig> }
  | { type: "UPDATE_CONTACT"; patch: Partial<ContactConfig> }
  | { type: "SELECT_PAGE"; pageId: string }
  | { type: "SELECT_PAGE_BY_SLUG"; slug: string }
  | { type: "CREATE_PAGE"; title: string; slug: string; ownerId: string }
  | { type: "DUPLICATE_PAGE"; pageId: string; ownerId: string }
  | { type: "RENAME_PAGE"; pageId: string; title: string; slug?: string; published?: boolean }
  | { type: "DELETE_PAGE"; pageId: string }
  | { type: "SELECT_SECTION"; sectionId: string | null }
  | { type: "SELECT_ELEMENT"; sectionId: string; elementId: string | null }
  | { type: "ADD_SECTION"; section?: BuilderSection; presetType?: SectionPresetType; index?: number }
  | { type: "DELETE_SECTION"; sectionId: string }
  | { type: "DUPLICATE_SECTION"; sectionId: string }
  | { type: "REORDER_SECTION"; sectionId: string; delta: -1 | 1 }
  | { type: "MOVE_SECTION_INDEX"; fromIndex: number; toIndex: number }
  | { type: "RENAME_SECTION"; sectionId: string; name: string }
  | { type: "UPDATE_SECTION_STYLES"; sectionId: string; patch: Partial<StyleProps> }
  | { type: "COPY_SECTION"; sectionId: string }
  | { type: "PASTE_SECTION"; afterSectionId?: string | null }
  | { type: "ADD_ELEMENT"; sectionId: string; element: BuilderElement; index?: number }
  | { type: "DELETE_ELEMENT"; sectionId: string; elementId: string }
  | { type: "DUPLICATE_ELEMENT"; sectionId: string; elementId: string }
  | {
      type: "MOVE_ELEMENT";
      fromSectionId: string;
      elementId: string;
      toSectionId: string;
      toIndex: number;
    }
  | { type: "RENAME_ELEMENT"; sectionId: string; elementId: string; name: string }
  | {
      type: "UPDATE_ELEMENT_CONTENT";
      sectionId: string;
      elementId: string;
      patch: Partial<BuilderElement["content"]>;
    }
  | {
      type: "UPDATE_ELEMENT_STYLES";
      sectionId: string;
      elementId: string;
      patch: Partial<StyleProps>;
    }
  | { type: "RESET_ELEMENT_BREAKPOINT"; sectionId: string; elementId: string; breakpoint: Breakpoint }
  | { type: "APPLY_TEMPLATE"; sections: BuilderSection[]; mode: "replace" | "append" }
  | { type: "SET_BREAKPOINT"; breakpoint: Breakpoint }
  | { type: "SET_LEFT_TAB"; tab: LeftSidebarTab }
  | { type: "SET_RIGHT_TAB"; tab: RightInspectorTab }
  | { type: "TOGGLE_OUTLINES" }
  | { type: "TOGGLE_PREVIEW_CLEAN" }
  | { type: "SET_SAVE_STATUS"; status: SaveStatus; error?: string | null }
  | { type: "MARK_SAVED"; draftVersion: number; savedJson: string }
  | { type: "MARK_PUBLISHED"; draftVersion: number; publishedVersion: number; savedJson: string };

export function createInitialEditorState(params: {
  draftConfig: SiteConfig;
  publishedConfig: SiteConfig;
  draftVersion: number;
  publishedVersion: number;
}): EditorState {
  const savedJson = JSON.stringify(params.draftConfig);
  const pubJson = JSON.stringify(params.publishedConfig);
  const firstPage = params.draftConfig.pages[0];

  return {
    document: params.draftConfig,
    serverVersion: params.draftVersion,
    publishedVersion: params.publishedVersion,
    activePageId: firstPage?.id ?? "page-home",
    selectedSectionId: firstPage?.sections[0]?.id ?? null,
    selectedElementId: null,
    copiedSection: null,
    breakpoint: "desktop",
    leftTab: "pages",
    rightTab: "global",
    showOutlines: true,
    previewCleanMode: false,
    past: [],
    future: [],
    isDirty: false,
    hasUnpublishedChanges: savedJson !== pubJson,
    lastSavedJson: savedJson,
    lastPublishedJson: pubJson,
    saveStatus: "saved",
    saveError: null,
  };
}

function cloneSectionWithFreshIds(section: BuilderSection): BuilderSection {
  return {
    ...section,
    id: makeBuilderId(`sec-${section.presetType}`),
    name: `${section.name} (Bản sao)`,
    elements: section.elements.map((el) => ({
      ...el,
      id: makeBuilderId(el.type),
    })),
  };
}

function commitDocument(
  state: EditorState,
  nextDoc: SiteConfig,
  recordHistory = true,
  extra: Partial<EditorState> = {}
): EditorState {
  const nextJson = JSON.stringify(nextDoc);
  const nextPast = recordHistory
    ? [...state.past, state.document].slice(-MAX_HISTORY_SNAPSHOTS)
    : state.past;

  return {
    ...state,
    ...extra,
    document: nextDoc,
    past: nextPast,
    future: recordHistory ? [] : state.future,
    isDirty: nextJson !== state.lastSavedJson,
    hasUnpublishedChanges: nextJson !== state.lastPublishedJson,
    saveStatus: nextJson !== state.lastSavedJson ? "idle" : state.saveStatus,
  };
}

function updatePageSections(
  doc: SiteConfig,
  pageId: string,
  updater: (sections: BuilderSection[]) => BuilderSection[]
): SiteConfig {
  return {
    ...doc,
    pages: doc.pages.map((p) =>
      p.id === pageId ? { ...p, sections: updater(p.sections) } : p
    ),
  };
}

function getActivePage(state: EditorState): BuilderPage {
  return (
    state.document.pages.find((p) => p.id === state.activePageId) ??
    state.document.pages[0]
  );
}

export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case "UNDO": {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      const nextPast = state.past.slice(0, -1);
      const prevJson = JSON.stringify(previous);
      const stillValidPage = previous.pages.find((p) => p.id === state.activePageId) ?? previous.pages[0];
      return {
        ...state,
        document: previous,
        activePageId: stillValidPage.id,
        past: nextPast,
        future: [state.document, ...state.future].slice(0, MAX_HISTORY_SNAPSHOTS),
        isDirty: prevJson !== state.lastSavedJson,
        hasUnpublishedChanges: prevJson !== state.lastPublishedJson,
      };
    }

    case "REDO": {
      if (state.future.length === 0) return state;
      const [nextDoc, ...restFuture] = state.future;
      const nextJson = JSON.stringify(nextDoc);
      const stillValidPage = nextDoc.pages.find((p) => p.id === state.activePageId) ?? nextDoc.pages[0];
      return {
        ...state,
        document: nextDoc,
        activePageId: stillValidPage.id,
        past: [...state.past, state.document].slice(-MAX_HISTORY_SNAPSHOTS),
        future: restFuture,
        isDirty: nextJson !== state.lastSavedJson,
        hasUnpublishedChanges: nextJson !== state.lastPublishedJson,
      };
    }

    case "SET_DOCUMENT":
      return commitDocument(state, action.document, action.recordHistory !== false);

    case "UPDATE_THEME":
      return commitDocument(state, {
        ...state.document,
        theme: { ...state.document.theme, ...action.patch },
      });

    case "UPDATE_HEADER":
      return commitDocument(state, {
        ...state.document,
        header: { ...state.document.header, ...action.patch },
      });

    case "UPDATE_HOME":
      return commitDocument(state, {
        ...state.document,
        home: { ...state.document.home, ...action.patch },
      });

    case "UPDATE_ABOUT":
      return commitDocument(state, {
        ...state.document,
        about: { ...state.document.about, ...action.patch },
      });

    case "UPDATE_NEWS":
      return commitDocument(state, {
        ...state.document,
        news: { ...state.document.news, ...action.patch },
      });

    case "UPDATE_CONTACT":
      return commitDocument(state, {
        ...state.document,
        contact: { ...state.document.contact, ...action.patch },
      });

    case "SELECT_PAGE": {
      const target = state.document.pages.find((p) => p.id === action.pageId);
      if (!target) return state;
      return {
        ...state,
        activePageId: target.id,
        selectedSectionId: target.sections[0]?.id ?? null,
        selectedElementId: null,
      };
    }

    case "SELECT_PAGE_BY_SLUG": {
      const target = state.document.pages.find((p) => p.slug === action.slug);
      if (!target) return state;
      return {
        ...state,
        activePageId: target.id,
        selectedSectionId: target.sections[0]?.id ?? null,
        selectedElementId: null,
      };
    }

    case "CREATE_PAGE": {
      const newPageId = makeBuilderId("page");
      let slug = sanitizePageSlug(action.slug);
      if (state.document.pages.some((p) => p.slug === slug)) {
        slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
      }
      const initialSection = createSectionPreset("hero");
      const newPage: BuilderPage = {
        id: newPageId,
        slug,
        title: action.title.trim() || "Trang mới",
        description: "",
        isSystem: false,
        published: true,
        ownerId: action.ownerId,
        sections: [initialSection],
      };
      return commitDocument(
        state,
        { ...state.document, pages: [...state.document.pages, newPage] },
        true,
        {
          activePageId: newPageId,
          selectedSectionId: initialSection.id,
          selectedElementId: null,
        }
      );
    }

    case "DUPLICATE_PAGE": {
      const source = state.document.pages.find((p) => p.id === action.pageId);
      if (!source) return state;
      const newPageId = makeBuilderId("page");
      const baseSlug = source.slug === "/" ? "/ban-sao" : `${source.slug}-copy`;
      const slug = state.document.pages.some((p) => p.slug === baseSlug)
        ? `${baseSlug}-${Date.now().toString(36).slice(-3)}`
        : baseSlug;
      const copy: BuilderPage = {
        ...source,
        id: newPageId,
        title: `${source.title} (Bản sao)`,
        slug,
        isSystem: false,
        ownerId: action.ownerId,
        sections: source.sections.map((s) =>
          s.nativeModule
            ? { ...s, id: makeBuilderId(`sec-${s.presetType}`) }
            : cloneSectionWithFreshIds(s)
        ),
      };
      return commitDocument(
        state,
        { ...state.document, pages: [...state.document.pages, copy] },
        true,
        {
          activePageId: newPageId,
          selectedSectionId: copy.sections[0]?.id ?? null,
          selectedElementId: null,
        }
      );
    }

    case "RENAME_PAGE": {
      const target = state.document.pages.find((p) => p.id === action.pageId);
      if (!target) return state;
      const nextSlug =
        target.isSystem || typeof action.slug !== "string"
          ? target.slug
          : sanitizePageSlug(action.slug);
      return commitDocument(state, {
        ...state.document,
        pages: state.document.pages.map((p) =>
          p.id === action.pageId
            ? {
                ...p,
                title: action.title.trim() || p.title,
                slug: nextSlug,
                published: typeof action.published === "boolean" ? action.published : p.published,
              }
            : p
        ),
      });
    }

    case "DELETE_PAGE": {
      const target = state.document.pages.find((p) => p.id === action.pageId);
      if (!target || target.isSystem || state.document.pages.length <= 1) return state;
      const remaining = state.document.pages.filter((p) => p.id !== action.pageId);
      const nextActive =
        state.activePageId === action.pageId ? remaining[0] : getActivePage(state);
      return commitDocument(
        state,
        { ...state.document, pages: remaining },
        true,
        {
          activePageId: nextActive.id,
          selectedSectionId: nextActive.sections[0]?.id ?? null,
          selectedElementId: null,
        }
      );
    }

    case "SELECT_SECTION":
      return {
        ...state,
        selectedSectionId: action.sectionId,
        selectedElementId: null,
        rightTab:
          action.sectionId && state.rightTab === "global" ? "content" : state.rightTab,
      };

    case "SELECT_ELEMENT":
      return {
        ...state,
        selectedSectionId: action.sectionId,
        selectedElementId: action.elementId,
        rightTab: action.elementId && state.rightTab === "global" ? "content" : state.rightTab,
      };

    case "ADD_SECTION": {
      const newSec =
        action.section ?? createSectionPreset(action.presetType ?? "custom");
      const activePage = getActivePage(state);
      const nextDoc = updatePageSections(state.document, activePage.id, (sections) => {
        if (typeof action.index === "number" && action.index >= 0 && action.index <= sections.length) {
          const copy = [...sections];
          copy.splice(action.index, 0, newSec);
          return copy;
        }
        return [...sections, newSec];
      });
      return commitDocument(state, nextDoc, true, {
        selectedSectionId: newSec.id,
        selectedElementId: newSec.elements[0]?.id ?? null,
        rightTab: "content",
      });
    }

    case "DELETE_SECTION": {
      const activePage = getActivePage(state);
      const nextDoc = updatePageSections(state.document, activePage.id, (sections) =>
        sections.filter((s) => s.id !== action.sectionId)
      );
      return commitDocument(state, nextDoc, true, {
        selectedSectionId:
          state.selectedSectionId === action.sectionId ? null : state.selectedSectionId,
        selectedElementId:
          state.selectedSectionId === action.sectionId ? null : state.selectedElementId,
      });
    }

    case "DUPLICATE_SECTION": {
      const activePage = getActivePage(state);
      const idx = activePage.sections.findIndex((s) => s.id === action.sectionId);
      if (idx < 0) return state;
      const source = activePage.sections[idx];
      if (source.nativeModule) return state;
      const dup = cloneSectionWithFreshIds(source);
      const nextDoc = updatePageSections(state.document, activePage.id, (sections) => {
        const copy = [...sections];
        copy.splice(idx + 1, 0, dup);
        return copy;
      });
      return commitDocument(state, nextDoc, true, {
        selectedSectionId: dup.id,
        selectedElementId: null,
      });
    }

    case "REORDER_SECTION": {
      const activePage = getActivePage(state);
      const idx = activePage.sections.findIndex((s) => s.id === action.sectionId);
      const targetIdx = idx + action.delta;
      if (idx < 0 || targetIdx < 0 || targetIdx >= activePage.sections.length) return state;
      const nextDoc = updatePageSections(state.document, activePage.id, (sections) => {
        const copy = [...sections];
        const [moved] = copy.splice(idx, 1);
        copy.splice(targetIdx, 0, moved);
        return copy;
      });
      return commitDocument(state, nextDoc);
    }

    case "MOVE_SECTION_INDEX": {
      const activePage = getActivePage(state);
      if (
        action.fromIndex < 0 ||
        action.fromIndex >= activePage.sections.length ||
        action.toIndex < 0 ||
        action.toIndex >= activePage.sections.length ||
        action.fromIndex === action.toIndex
      ) {
        return state;
      }
      const nextDoc = updatePageSections(state.document, activePage.id, (sections) => {
        const copy = [...sections];
        const [moved] = copy.splice(action.fromIndex, 1);
        copy.splice(action.toIndex, 0, moved);
        return copy;
      });
      return commitDocument(state, nextDoc);
    }

    case "RENAME_SECTION": {
      const activePage = getActivePage(state);
      const nextDoc = updatePageSections(state.document, activePage.id, (sections) =>
        sections.map((s) => (s.id === action.sectionId ? { ...s, name: action.name } : s))
      );
      return commitDocument(state, nextDoc);
    }

    case "UPDATE_SECTION_STYLES": {
      const activePage = getActivePage(state);
      const nextDoc = updatePageSections(state.document, activePage.id, (sections) =>
        sections.map((s) =>
          s.id === action.sectionId
            ? {
                ...s,
                styles: patchResponsiveStyle(s.styles, state.breakpoint, action.patch),
              }
            : s
        )
      );
      return commitDocument(state, nextDoc);
    }

    case "COPY_SECTION": {
      const activePage = getActivePage(state);
      const target = activePage.sections.find((s) => s.id === action.sectionId);
      if (!target || target.nativeModule) return state;
      return { ...state, copiedSection: target };
    }

    case "PASTE_SECTION": {
      if (!state.copiedSection) return state;
      const activePage = getActivePage(state);
      const pasted = cloneSectionWithFreshIds(state.copiedSection);
      const nextDoc = updatePageSections(state.document, activePage.id, (sections) => {
        if (!action.afterSectionId) return [...sections, pasted];
        const idx = sections.findIndex((s) => s.id === action.afterSectionId);
        if (idx < 0) return [...sections, pasted];
        const copy = [...sections];
        copy.splice(idx + 1, 0, pasted);
        return copy;
      });
      return commitDocument(state, nextDoc, true, {
        selectedSectionId: pasted.id,
        selectedElementId: null,
      });
    }

    case "ADD_ELEMENT": {
      const activePage = getActivePage(state);
      const nextDoc = updatePageSections(state.document, activePage.id, (sections) =>
        sections.map((s) => {
          if (s.id !== action.sectionId || s.nativeModule) return s;
          const nextEls = [...s.elements];
          if (typeof action.index === "number" && action.index >= 0 && action.index <= nextEls.length) {
            nextEls.splice(action.index, 0, action.element);
          } else {
            nextEls.push(action.element);
          }
          return { ...s, elements: nextEls };
        })
      );
      return commitDocument(state, nextDoc, true, {
        selectedSectionId: action.sectionId,
        selectedElementId: action.element.id,
        rightTab: "content",
      });
    }

    case "DELETE_ELEMENT": {
      const activePage = getActivePage(state);
      const nextDoc = updatePageSections(state.document, activePage.id, (sections) =>
        sections.map((s) =>
          s.id === action.sectionId
            ? { ...s, elements: s.elements.filter((el) => el.id !== action.elementId) }
            : s
        )
      );
      return commitDocument(state, nextDoc, true, {
        selectedElementId:
          state.selectedElementId === action.elementId ? null : state.selectedElementId,
      });
    }

    case "DUPLICATE_ELEMENT": {
      const activePage = getActivePage(state);
      let duplicatedId: string | null = null;
      const nextDoc = updatePageSections(state.document, activePage.id, (sections) =>
        sections.map((s) => {
          if (s.id !== action.sectionId) return s;
          const idx = s.elements.findIndex((el) => el.id === action.elementId);
          if (idx < 0) return s;
          const dup: BuilderElement = {
            ...s.elements[idx],
            id: makeBuilderId(s.elements[idx].type),
            name: `${s.elements[idx].name} (Bản sao)`,
          };
          duplicatedId = dup.id;
          const nextEls = [...s.elements];
          nextEls.splice(idx + 1, 0, dup);
          return { ...s, elements: nextEls };
        })
      );
      return commitDocument(state, nextDoc, true, {
        selectedElementId: duplicatedId ?? state.selectedElementId,
      });
    }

    case "MOVE_ELEMENT": {
      const activePage = getActivePage(state);
      const sourceSec = activePage.sections.find((s) => s.id === action.fromSectionId);
      const movingEl = sourceSec?.elements.find((e) => e.id === action.elementId);
      if (!movingEl) return state;

      const nextDoc = updatePageSections(state.document, activePage.id, (sections) =>
        sections.map((s) => {
          if (s.id === action.fromSectionId && s.id === action.toSectionId) {
            const filtered = s.elements.filter((e) => e.id !== action.elementId);
            const clamped = Math.max(0, Math.min(filtered.length, action.toIndex));
            filtered.splice(clamped, 0, movingEl);
            return { ...s, elements: filtered };
          }
          if (s.id === action.fromSectionId) {
            return { ...s, elements: s.elements.filter((e) => e.id !== action.elementId) };
          }
          if (s.id === action.toSectionId && !s.nativeModule) {
            const nextEls = [...s.elements];
            const clamped = Math.max(0, Math.min(nextEls.length, action.toIndex));
            nextEls.splice(clamped, 0, movingEl);
            return { ...s, elements: nextEls };
          }
          return s;
        })
      );
      return commitDocument(state, nextDoc, true, {
        selectedSectionId: action.toSectionId,
        selectedElementId: movingEl.id,
      });
    }

    case "RENAME_ELEMENT": {
      const activePage = getActivePage(state);
      const nextDoc = updatePageSections(state.document, activePage.id, (sections) =>
        sections.map((s) =>
          s.id === action.sectionId
            ? {
                ...s,
                elements: s.elements.map((el) =>
                  el.id === action.elementId ? { ...el, name: action.name } : el
                ),
              }
            : s
        )
      );
      return commitDocument(state, nextDoc);
    }

    case "UPDATE_ELEMENT_CONTENT": {
      const activePage = getActivePage(state);
      const nextDoc = updatePageSections(state.document, activePage.id, (sections) =>
        sections.map((s) =>
          s.id === action.sectionId
            ? {
                ...s,
                elements: s.elements.map((el) =>
                  el.id === action.elementId
                    ? { ...el, content: { ...el.content, ...action.patch } }
                    : el
                ),
              }
            : s
        )
      );
      return commitDocument(state, nextDoc);
    }

    case "UPDATE_ELEMENT_STYLES": {
      const activePage = getActivePage(state);
      const nextDoc = updatePageSections(state.document, activePage.id, (sections) =>
        sections.map((s) =>
          s.id === action.sectionId
            ? {
                ...s,
                elements: s.elements.map((el) =>
                  el.id === action.elementId
                    ? {
                        ...el,
                        styles: patchResponsiveStyle(el.styles, state.breakpoint, action.patch),
                      }
                    : el
                ),
              }
            : s
        )
      );
      return commitDocument(state, nextDoc);
    }

    case "RESET_ELEMENT_BREAKPOINT": {
      const activePage = getActivePage(state);
      const nextDoc = updatePageSections(state.document, activePage.id, (sections) =>
        sections.map((s) =>
          s.id === action.sectionId
            ? {
                ...s,
                elements: s.elements.map((el) =>
                  el.id === action.elementId
                    ? {
                        ...el,
                        styles: clearBreakpointOverrides(el.styles, action.breakpoint),
                      }
                    : el
                ),
              }
            : s
        )
      );
      return commitDocument(state, nextDoc);
    }

    case "APPLY_TEMPLATE": {
      const activePage = getActivePage(state);
      const cloned = action.sections.map((s) =>
        s.nativeModule ? s : cloneSectionWithFreshIds(s)
      );
      const nextDoc = updatePageSections(state.document, activePage.id, (existing) => {
        if (action.mode === "append") return [...existing, ...cloned];
        const preservedNative = activePage.isSystem
          ? existing.filter((s) => Boolean(s.nativeModule))
          : [];
        return [...preservedNative, ...cloned];
      });
      return commitDocument(state, nextDoc, true, {
        selectedSectionId: cloned[0]?.id ?? null,
        selectedElementId: null,
      });
    }

    case "SET_BREAKPOINT":
      return { ...state, breakpoint: action.breakpoint };

    case "SET_LEFT_TAB":
      return { ...state, leftTab: action.tab };

    case "SET_RIGHT_TAB":
      return { ...state, rightTab: action.tab };

    case "TOGGLE_OUTLINES":
      return { ...state, showOutlines: !state.showOutlines };

    case "TOGGLE_PREVIEW_CLEAN":
      return { ...state, previewCleanMode: !state.previewCleanMode };

    case "SET_SAVE_STATUS":
      return { ...state, saveStatus: action.status, saveError: action.error ?? null };

    case "MARK_SAVED": {
      const currentJson = JSON.stringify(state.document);
      return {
        ...state,
        serverVersion: action.draftVersion,
        lastSavedJson: action.savedJson,
        isDirty: currentJson !== action.savedJson,
        saveStatus: currentJson === action.savedJson ? "saved" : "idle",
        saveError: null,
      };
    }

    case "MARK_PUBLISHED": {
      const currentJson = JSON.stringify(state.document);
      return {
        ...state,
        serverVersion: action.draftVersion,
        publishedVersion: action.publishedVersion,
        lastSavedJson: action.savedJson,
        lastPublishedJson: action.savedJson,
        isDirty: currentJson !== action.savedJson,
        hasUnpublishedChanges: currentJson !== action.savedJson,
        saveStatus: "saved",
        saveError: null,
      };
    }
  }
}

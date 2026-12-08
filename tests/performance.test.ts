import { describe, expect, it } from "vitest";
import { createElementPreset, createSectionPreset } from "@/lib/builder-presets";
import { DEFAULT_SITE_CONFIG } from "@/lib/default-site-config";
import {
  createInitialEditorState,
  editorReducer,
  MAX_HISTORY_SNAPSHOTS,
} from "@/lib/editor/editor-store";

describe("Performance Stress — Large Document & High-Frequency Updates", () => {
  it("handles large documents (25 sections, 250 elements) and 200 rapid mutations under budget", () => {
    const largeSections = Array.from({ length: 25 }, (_, sIdx) => {
      const sec = createSectionPreset("custom");
      sec.name = `Section #${sIdx + 1}`;
      sec.elements = Array.from({ length: 10 }, (__, eIdx) => {
        const el = createElementPreset(eIdx % 2 === 0 ? "heading" : "card");
        el.content.text = `Block ${sIdx}-${eIdx}`;
        return el;
      });
      return sec;
    });

    const largeConfig = {
      ...DEFAULT_SITE_CONFIG,
      pages: [
        ...DEFAULT_SITE_CONFIG.pages,
        {
          id: "page-stress",
          slug: "/stress",
          title: "Stress Test",
          description: "",
          isSystem: false,
          published: true,
          ownerId: "usr_admin",
          sections: largeSections,
        },
      ],
    };

    let state = createInitialEditorState({
      draftConfig: largeConfig,
      publishedConfig: largeConfig,
      draftVersion: 1,
      publishedVersion: 1,
    });
    state = editorReducer(state, { type: "SELECT_PAGE", pageId: "page-stress" });

    const start = performance.now();
    for (let i = 0; i < 200; i++) {
      const targetSec = largeSections[i % 25];
      const targetEl = targetSec.elements[i % 10];
      state = editorReducer(state, {
        type: "UPDATE_ELEMENT_STYLES",
        sectionId: targetSec.id,
        elementId: targetEl.id,
        patch: { paddingX: (i % 8) * 4 },
      });
    }
    const elapsedMs = performance.now() - start;

    expect(state.past.length).toBeLessThanOrEqual(MAX_HISTORY_SNAPSHOTS);
    expect(elapsedMs).toBeLessThan(1000);
  });
});

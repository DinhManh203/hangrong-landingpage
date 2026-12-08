import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ElementRenderer } from "@/components/builder/element-renderer";
import { PageBuilderView } from "@/components/builder/page-builder-view";
import { SectionErrorBoundary } from "@/components/builder/section-error-boundary";
import { createElementPreset, createSectionPreset } from "@/lib/builder-presets";
import { DEFAULT_SITE_CONFIG } from "@/lib/default-site-config";

function CrashWidget(): never {
  throw new Error("Simulated component crash");
}

describe("Frontend Builder Renderer & Error Boundary", () => {
  it("renders elements safely, blocks XSS rich-text tags/links, and adapts grid columns per breakpoint", () => {
    const rt = createElementPreset("richtext");
    rt.content.richText = 'Hi <script>alert(1)</script> **Pro** [Link](javascript:alert(1))';

    const onSelect = vi.fn();
    const { container } = render(
      <ElementRenderer
        element={rt}
        sectionId="sec-1"
        theme={DEFAULT_SITE_CONFIG.theme}
        breakpoint="desktop"
        editable
        onSelectElement={onSelect}
      />
    );

    expect(container.querySelector("script")).toBeNull();
    const anchor = screen.getByText("Link").closest("a");
    expect(anchor?.getAttribute("href")).toBe("#");

    fireEvent.click(screen.getByText("Pro"));
    expect(onSelect).toHaveBeenCalledWith("sec-1", rt.id);
  });

  it("switches Grid columns dynamically between desktop (3) and mobile (1)", () => {
    const grid = createElementPreset("grid");
    const { container, rerender } = render(
      <ElementRenderer
        element={grid}
        sectionId="sec-grid"
        theme={DEFAULT_SITE_CONFIG.theme}
        breakpoint="desktop"
      />
    );
    const desktopGrid = container.querySelector('[style*="grid"]') as HTMLElement;
    expect(desktopGrid.style.gridTemplateColumns).toContain("repeat(3");

    rerender(
      <ElementRenderer
        element={grid}
        sectionId="sec-grid"
        theme={DEFAULT_SITE_CONFIG.theme}
        breakpoint="mobile"
      />
    );
    const mobileGrid = container.querySelector('[style*="grid"]') as HTMLElement;
    expect(mobileGrid.style.gridTemplateColumns).toContain("repeat(1");
  });

  it("isolates failing section components inside SectionErrorBoundary without crashing siblings", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <div>
        <SectionErrorBoundary sectionName="Broken Block">
          <CrashWidget />
        </SectionErrorBoundary>
        <div>Healthy Sibling Section</div>
      </div>
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Broken Block");
    expect(screen.getByText("Healthy Sibling Section")).toBeInTheDocument();
    spy.mockRestore();
  });

  it("renders PageBuilderView interactively and selects clicked sections", () => {
    const hero = createSectionPreset("hero");
    const onSelectSection = vi.fn();

    render(
      <PageBuilderView
        config={DEFAULT_SITE_CONFIG}
        editable
        page={{
          id: "page-custom",
          slug: "/test",
          title: "Test",
          description: "",
          isSystem: false,
          published: true,
          ownerId: "usr_admin",
          sections: [hero],
        }}
        onSelectSection={onSelectSection}
      />
    );

    const heading = screen.getByText(/Chào mừng đến khu phố Flavour Street/i);
    fireEvent.click(heading.closest("section")!);
    expect(onSelectSection).toHaveBeenCalledWith(hero.id);
  });
});

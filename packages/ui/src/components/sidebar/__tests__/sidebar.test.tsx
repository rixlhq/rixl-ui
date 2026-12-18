import {describe, expect, it, vi} from "vitest";
import {act, fireEvent, render, screen} from "@testing-library/react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "../index";

function Shell() {
  return (
    <SidebarProvider defaultOpen>
      <Sidebar>
        <SidebarHeader data-testid="header">Header</SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel data-testid="group-label">General</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton data-testid="menu-button" isActive>
                    Dashboard
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    Settings
                    <SidebarMenuSub>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton data-testid="sub-button">Profile</SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <main>
          <SidebarTrigger data-testid="trigger" aria-label="Toggle Sidebar" />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

function Outside() {
  const {state, toggleSidebar} = useSidebar();
  return (
    <div data-testid="outside" data-state={state}>
      <button type="button" onClick={toggleSidebar} data-testid="toggle">
        toggle
      </button>
    </div>
  );
}

function OpenStateControls() {
  const {open, setOpen} = useSidebar();
  return (
    <>
      <span data-testid="open-state">{String(open)}</span>
      <button type="button" onClick={() => setOpen(false)} data-testid="close-sidebar">
        close
      </button>
      <button type="button" onClick={() => setOpen(true)} data-testid="open-sidebar">
        open
      </button>
    </>
  );
}

function PlainSidebar() {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>Nav</SidebarContent>
      </Sidebar>
    </SidebarProvider>
  );
}

describe("Sidebar", () => {
  it("still toggles when an uncontrolled provider reports changes", () => {
    const changes: boolean[] = [];
    render(
      <SidebarProvider onOpenChange={(open) => changes.push(open)}>
        <SidebarTrigger aria-label="Toggle" />
      </SidebarProvider>
    );
    const toggle = screen.getByRole("button");
    act(() => toggle.click());
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    act(() => toggle.click());
    expect(changes).toEqual([false, true]);
  });

  it("sets data-slot markers on the shell", () => {
    render(<Shell />);
    expect(document.querySelector("[data-slot='sidebar']")).toHaveAttribute("data-slot", "sidebar");
    expect(screen.getByTestId("header")).toHaveAttribute("data-slot", "sidebar-header");
    expect(screen.getByTestId("group-label")).toHaveAttribute("data-slot", "sidebar-group-label");
    expect(screen.getByTestId("menu-button")).toHaveAttribute("data-slot", "sidebar-menu-button");
    expect(screen.getByTestId("sub-button")).toHaveAttribute("data-slot", "sidebar-menu-sub-button");
  });

  it("keeps the provider wrapper a full-height flexible row", () => {
    render(<Shell />);
    const wrapper = document.querySelector("[data-slot='sidebar-wrapper']")!;

    expect(wrapper.className).toContain("min-h-svh");
    expect(wrapper.className).toContain("w-full");
    expect(wrapper.className).toContain("flex");
  });

  it("exposes the desktop and icon sidebar widths as custom properties", () => {
    render(<Shell />);
    const wrapper = document.querySelector<HTMLElement>("[data-slot='sidebar-wrapper']")!;

    expect(wrapper.style.getPropertyValue("--sidebar-width")).toBe("13rem");
    expect(wrapper.style.getPropertyValue("--sidebar-width-icon")).toBe("3rem");
  });

  it("applies rixl sidebar tokens to the shell", () => {
    render(<Shell />);
    const shell = document.querySelector("[data-slot='sidebar-inner']")!;
    expect(shell.className).toContain("bg-rixl-sidebar");
  });

  it("uses logical layout classes in RTL", () => {
    render(
      <div dir="rtl">
        <Shell />
      </div>
    );
    expect(document.querySelector("[data-slot='sidebar-container']")?.className).toContain("start-0");
    expect(screen.getByTestId("menu-button").className).toContain("text-start");
    expect(document.querySelector("[data-slot='sidebar-inset']")?.className).toContain("ms-0");
  });

  it("marks an active menu button via data-active", () => {
    render(<Shell />);
    expect(screen.getByTestId("menu-button")).toHaveAttribute("data-active");
  });

  it("marks an active sub-button via data-active", () => {
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuSubButton isActive data-testid="sub-active">
                Profile
              </SidebarMenuSubButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </Sidebar>
      </SidebarProvider>
    );
    expect(screen.getByTestId("sub-active")).toHaveAttribute("data-active");
  });

  it("renders SidebarMenuSubButton as an anchor", () => {
    render(<Shell />);
    expect(screen.getByTestId("sub-button").tagName).toBe("A");
  });

  it("defaults to the expanded state", () => {
    render(
      <SidebarProvider>
        <Outside />
      </SidebarProvider>
    );
    expect(screen.getByTestId("outside")).toHaveAttribute("data-state", "expanded");
  });

  it("toggles to collapsed on trigger click", () => {
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarTrigger data-testid="trigger" aria-label="Toggle Sidebar" />
        </Sidebar>
      </SidebarProvider>
    );
    act(() => screen.getByTestId("trigger").click());
    expect(document.querySelector("[data-slot='sidebar']")).toHaveAttribute("data-state", "collapsed");
  });

  it("toggles with Control+B and Command+B", () => {
    render(<PlainSidebar />);
    const sidebar = document.querySelector("[data-slot='sidebar']");

    expect(fireEvent.keyDown(window, {key: "b", ctrlKey: true})).toBe(false);
    expect(sidebar).toHaveAttribute("data-state", "collapsed");
    expect(fireEvent.keyDown(window, {key: "b", metaKey: true})).toBe(false);
    expect(sidebar).toHaveAttribute("data-state", "expanded");
  });

  it("ignores the sidebar key without Control or Command", () => {
    render(<PlainSidebar />);
    const sidebar = document.querySelector("[data-slot='sidebar']");

    fireEvent.keyDown(window, {key: "b"});

    expect(sidebar).toHaveAttribute("data-state", "expanded");
  });

  it("ignores a different key with Control", () => {
    render(<PlainSidebar />);
    const sidebar = document.querySelector("[data-slot='sidebar']");

    fireEvent.keyDown(window, {key: "x", ctrlKey: true});

    expect(sidebar).toHaveAttribute("data-state", "expanded");
  });

  it("ignores the sidebar key with only another modifier", () => {
    render(<PlainSidebar />);
    const sidebar = document.querySelector("[data-slot='sidebar']");

    fireEvent.keyDown(window, {key: "b", altKey: true});

    expect(sidebar).toHaveAttribute("data-state", "expanded");
  });

  it("removes its keyboard shortcut listener on unmount", () => {
    const removeEventListener = vi.spyOn(window, "removeEventListener");
    const {unmount} = render(<PlainSidebar />);

    unmount();

    expect(removeEventListener).toHaveBeenCalledWith("keydown", expect.any(Function));
  });

  it("persists sidebar state in a one-week root cookie", () => {
    const cookieSetter = vi.spyOn(document, "cookie", "set");
    render(
      <SidebarProvider>
        <SidebarTrigger aria-label="Toggle" />
      </SidebarProvider>
    );

    act(() => screen.getByRole("button").click());

    expect(cookieSetter).toHaveBeenCalledWith("sidebar_state=false; path=/; max-age=604800");
  });

  it("accepts a boolean state update in an uncontrolled provider", () => {
    render(
      <SidebarProvider defaultOpen>
        <OpenStateControls />
      </SidebarProvider>
    );

    act(() => screen.getByTestId("close-sidebar").click());

    expect(screen.getByTestId("open-state")).toHaveTextContent("false");
  });

  it("reports but does not adopt state updates in a controlled provider", () => {
    const onOpenChange = vi.fn();
    render(
      <SidebarProvider open={false} onOpenChange={onOpenChange}>
        <OpenStateControls />
      </SidebarProvider>
    );

    act(() => screen.getByTestId("open-sidebar").click());

    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.getByTestId("open-state")).toHaveTextContent("false");
  });

  it("throws when useSidebar is read outside a provider", () => {
    expect(() => render(<Outside />)).toThrow("useSidebar must be used within a SidebarProvider.");
  });

  it("exposes sidebarMenuButtonVariants for className merging", () => {
    render(<Shell />);
    const cls = screen.getByTestId("menu-button").className;
    expect(cls).toContain("rounded-full");
    expect(screen.getByTestId("menu-button")).toHaveClass("rixl-glass");
  });

  it("uses tokenized press scale and reduced-motion fallback on menu and sub-menu buttons", () => {
    render(<Shell />);
    const menuBtnCls = screen.getByTestId("menu-button").className;
    const subBtnCls = screen.getByTestId("sub-button").className;
    expect(menuBtnCls).toContain("active:scale-[var(--rixl-press-scale)]");
    expect(menuBtnCls).toContain("motion-reduce:active:scale-100");
    expect(menuBtnCls).not.toContain("will-change-transform");
    expect(subBtnCls).toContain("active:scale-[var(--rixl-press-scale)]");
    expect(subBtnCls).toContain("motion-reduce:active:scale-100");
    expect(subBtnCls).not.toContain("will-change-transform");
  });

  it("uses CSS variables directly (not wrapped in hsl()) for the outline menu button variant", () => {
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton variant="outline" data-testid="outline-btn">
                Outline
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </Sidebar>
      </SidebarProvider>
    );
    const cls = screen.getByTestId("outline-btn").className;
    expect(cls).toContain("shadow-[0_0_0_1px_var(--rixl-sidebar-border)]");
    expect(cls).not.toContain("hsl(");
  });

  it("paints the desktop edge in the sidebar-border token, not the text color", () => {
    render(<Shell />);
    const cls = document.querySelector("[data-slot='sidebar-container']")?.className ?? "";
    expect(cls).toContain("group-data-[side=left]:border-e");
    expect(cls).toContain("border-rixl-sidebar-border");
  });

  it("paints the right-side desktop edge in the same token", () => {
    render(
      <SidebarProvider>
        <Sidebar side="right">
          <SidebarContent>Nav</SidebarContent>
        </Sidebar>
        <SidebarInset>
          <div>Content</div>
        </SidebarInset>
      </SidebarProvider>
    );
    const cls = document.querySelector("[data-slot='sidebar-container']")?.className ?? "";
    expect(cls).toContain("group-data-[side=right]:border-s");
    expect(cls).toContain("border-rixl-sidebar-border");
  });

  it("gives the nav a thin tokenized scrollbar with a stable gutter", () => {
    render(<Shell />);
    const cls = document.querySelector("[data-slot='sidebar-content']")?.className ?? "";
    expect(cls).toContain("[scrollbar-width:thin]");
    expect(cls).toContain("[scrollbar-color:var(--rixl-border-strong)_transparent]");
    expect(cls).toContain("[scrollbar-gutter:stable]");
    expect(cls).toContain("[&::-webkit-scrollbar]:w-2");
    expect(cls).toContain("[&::-webkit-scrollbar-track]:bg-transparent");
    expect(cls).toContain("[&::-webkit-scrollbar-thumb]:bg-rixl-border-strong");
    expect(cls).toContain("[&::-webkit-scrollbar-thumb:hover]:bg-rixl-fg-subtle");
    expect(cls).not.toContain("scroll-smooth");
  });

  it("fades the group label on the sidebar motion tokens, in step with the collapse", () => {
    render(<Shell />);
    const cls = screen.getByTestId("group-label").className;
    expect(cls).toContain("duration-(--rixl-motion-sidebar)");
    expect(cls).toContain("ease-(--rixl-ease-drawer)");
    expect(cls).not.toContain("duration-200");
    expect(cls).not.toContain("ease-linear");
  });

  it("does not declare a transform transition on the group action, which has no transform to animate", () => {
    render(<SidebarGroupAction data-testid="group-action">+</SidebarGroupAction>);
    expect(screen.getByTestId("group-action").className).not.toContain("transition-transform");
  });
});

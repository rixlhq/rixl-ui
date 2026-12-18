import {afterEach, describe, expect, it} from "vitest";
import {page} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
} from "../index";

afterEach(cleanup);

async function renderEverything() {
  await page.viewport(1280, 800);
  render(
    <SidebarProvider defaultOpen>
      <Sidebar>
        <SidebarHeader>
          <SidebarInput aria-label="Search" />
          <SidebarTrigger />
        </SidebarHeader>
        <SidebarSeparator />
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Group</SidebarGroupLabel>
            <SidebarGroupAction aria-label="Add" />
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton data-testid="with-action">Item</SidebarMenuButton>
                  <SidebarMenuAction aria-label="More" />
                  <SidebarMenuBadge>3</SidebarMenuBadge>
                  <SidebarMenuSub>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#">Sub</SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton data-testid="without-action">Plain</SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuSkeleton showIcon />
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>Footer</SidebarFooter>
        <SidebarRail />
      </Sidebar>
    </SidebarProvider>
  );
}

describe("Sidebar slots", () => {
  it.each(["ltr", "rtl"])("keeps large row labels clear of the count in %s", (dir) => {
    const {getByText, getByLabelText} = render(
      <SidebarProvider>
        <div dir={dir} style={{width: 224}}>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg">Marketing performance reports</SidebarMenuButton>
              <SidebarMenuBadge>128</SidebarMenuBadge>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg">Projects</SidebarMenuButton>
              <SidebarMenuAction aria-label="Add" />
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" isActive>
                <svg aria-hidden="true" />
                All subscription reports
              </SidebarMenuButton>
              <SidebarMenuBadge>1234</SidebarMenuBadge>
              <SidebarMenuAction aria-label="Create" />
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarProvider>
    );
    const gap = (start: DOMRect, end: DOMRect) => (dir === "ltr" ? end.left - start.right : start.left - end.right);
    for (const [name, count] of [
      ["Marketing performance reports", "128"],
      ["All subscription reports", "1234"],
    ]) {
      const label = getByText(name);
      expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
      expect(gap(label.getBoundingClientRect(), getByText(count).getBoundingClientRect())).toBeGreaterThanOrEqual(8);
    }
    const row = getByText("128").parentElement!.getBoundingClientRect();
    const label = getByText("Marketing performance reports").getBoundingClientRect();
    const count = getByText("128").getBoundingClientRect();
    expect(dir === "ltr" ? label.left - row.left : row.right - label.right).toBe(16);
    expect(dir === "ltr" ? row.right - count.right : count.left - row.left).toBe(12);
    expect(gap(getByText("1234").getBoundingClientRect(), getByLabelText("Create").getBoundingClientRect())).toBeGreaterThanOrEqual(6);
    for (const trailing of [getByText("128"), getByLabelText("Add")]) {
      const box = trailing.getBoundingClientRect();
      const row = trailing.parentElement!.getBoundingClientRect();
      expect(box.top - row.top).toBe(row.bottom - box.bottom);
    }
  });

  it("marks every part with data-slot and none with data-sidebar", async () => {
    await renderEverything();
    expect(document.querySelectorAll("[data-sidebar]")).toHaveLength(0);
    expect(document.querySelectorAll("[data-slot^='sidebar-']").length).toBeGreaterThan(15);
  });

  it("gives a menu button end padding only when its item holds a menu action", async () => {
    await renderEverything();
    const padding = (id: string) => getComputedStyle(page.getByTestId(id).element()).paddingInlineEnd;
    expect(padding("with-action")).toBe("32px");
    expect(padding("without-action")).toBe("12px");
  });
});

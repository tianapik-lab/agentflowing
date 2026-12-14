import { act } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import i18n from "../../src/client/i18n";
import { PricingPage } from "../../src/client/pages/pricing-page";
import { SettingsPage } from "../../src/client/pages/settings-page";
import { WorkspaceContext, type WorkspaceContextValue } from "../../src/client/workspace";
import { createTestRoot, type TestRoot } from "./helpers";

vi.mock("../../src/client/auth-client", () => ({
  authClient: { useSession: () => ({ data: { user: { id: "payer" } } }) },
}));

let view: TestRoot;
const refreshWorkspace = vi.fn(async () => {});
const workspace: WorkspaceContextValue = {
  session: {
    user: { id: "payer", name: "Payer", email: "payer@example.com" },
    organization: { id: "active-workspace", name: "Active", slug: "active" },
    isPlatformAdmin: false,
    role: "member",
    organizations: [],
  },
  agents: [],
  refreshWorkspace,
};

beforeEach(async () => {
  await i18n.changeLanguage("en");
  refreshWorkspace.mockClear();
  view = createTestRoot();
});

afterEach(async () => {
  await view.unmount();
  vi.unstubAllGlobals();
});

async function input(label: string, value: string) {
  const field = view.container.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`);
  expect(field).not.toBeNull();
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field, value);
    field!.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

function settingsFetch(
  validate: () => Response,
  redeem: () => Response = () =>
    Response.json({ data: { credits: 7, balance: 107, ledgerId: "ledger" } }),
) {
  return vi.fn<typeof fetch>(async (url, init) => {
    if (url === "/api/billing/subscription") return Response.json({ data: null });
    if (url === "/api/files") return Response.json({ data: [] });
    if (url.endsWith("/validate")) return validate();
    if (url.endsWith("/redeem")) return redeem();
    return Response.json({ data: [] });
  });
}

it("previews and redeems a code into the active workspace, shows balance and refreshes workspace state", async () => {
  const writes: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn<typeof fetch>(async (url, init) => {
      if (init?.method === "POST") writes.push(String(url));
      if (url === "/api/billing/subscription") return Response.json({ data: null });
      if (url === "/api/files") return Response.json({ data: [] });
      if (url.endsWith("/validate"))
        return Response.json({ valid: true, credits: 7, expiresAt: "2030-01-01T00:00:00.000Z" });
      if (url.endsWith("/redeem"))
        return Response.json({ data: { credits: 7, balance: 107, ledgerId: "ledger" } });
      return Response.json({ data: [] });
    }),
  );

  await view.render(
    <MemoryRouter>
      <WorkspaceContext.Provider value={workspace}>
        <SettingsPage />
      </WorkspaceContext.Provider>
    </MemoryRouter>,
  );

  await input("Redemption code", "RCABCDEFGHJKLM");
  await act(async () => view.button("Redemption preview").click());
  expect(writes).toEqual(["/api/billing/redemption-codes/validate"]);
  expect(view.container.textContent).toContain("7");
  expect(view.container.textContent).toContain("2030");

  await act(async () => view.button("Redeem code").click());
  expect(writes).toEqual([
    "/api/billing/redemption-codes/validate",
    "/api/billing/redemption-codes/redeem",
  ]);
  expect(view.container.textContent).toContain("Redemption succeeded");
  expect(view.container.textContent).toContain("Balance updated: 107 credits");
  expect(refreshWorkspace).toHaveBeenCalledTimes(1);
});

it.each(["expired", "revoked", "already_used"])(
  "shows the server's bilingual %s redemption preview without redeeming",
  async (reason) => {
    await i18n.changeLanguage("zh-CN");
    const writes: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(async (url, init) => {
        if (init?.method === "POST") writes.push(String(url));
        if (url === "/api/billing/subscription") return Response.json({ data: null });
        if (url === "/api/files") return Response.json({ data: [] });
        if (url.endsWith("/validate"))
          return Response.json({
            valid: false,
            reason,
            messages: { en: reason, "zh-CN": `服务端：${reason}` },
          });
        return Response.json({ data: [] });
      }),
    );

    await view.render(
      <MemoryRouter>
        <WorkspaceContext.Provider value={workspace}>
          <SettingsPage />
        </WorkspaceContext.Provider>
      </MemoryRouter>,
    );
    await input("兑换码", "RCABCDEFGHJKLM");
    await act(async () => view.button("兑换码预览").click());

    expect(view.container.textContent).toContain(`服务端：${reason}`);
    expect(writes).toEqual(["/api/billing/redemption-codes/validate"]);
    expect(refreshWorkspace).not.toHaveBeenCalled();
  },
);

it("keeps paid checkout and coupon entry hidden while the platform is in free testing", async () => {
  const fetchMock = vi.fn<typeof fetch>();
  vi.stubGlobal("fetch", fetchMock);
  await view.render(
    <MemoryRouter>
      <PricingPage />
    </MemoryRouter>,
  );

  expect(view.container.textContent).toContain("Сейчас можно попробовать бесплатно");
  expect(view.container.querySelector(".direct-qr-action")).toBeNull();
  expect(view.container.querySelector('input[aria-label="Coupon code"]')).toBeNull();
  expect(fetchMock).not.toHaveBeenCalled();
});

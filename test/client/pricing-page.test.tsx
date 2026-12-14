import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import i18n from "../../src/client/i18n";
import { PricingPage } from "../../src/client/pages/pricing-page";
import { createTestRoot } from "./helpers";

vi.mock("../../src/client/auth-client", () => ({
  authClient: {
    useSession: () => ({ data: { user: { id: "payer" } } }),
  },
}));

let view: ReturnType<typeof createTestRoot>;

beforeEach(async () => {
  await i18n.changeLanguage("en");
  view = createTestRoot();
});

afterEach(async () => {
  await view.unmount();
  vi.unstubAllGlobals();
});

it("shows free testing and does not offer payment or credit purchases while billing is disabled", async () => {
  const fetchMock = vi.fn<typeof fetch>();
  vi.stubGlobal("fetch", fetchMock);

  await view.render(
    <MemoryRouter>
      <PricingPage />
    </MemoryRouter>,
  );

  expect(view.container.textContent).toContain("Сейчас можно попробовать бесплатно");
  expect(view.container.textContent).toContain("Тестовый доступ");
  expect(view.container.textContent).toContain("Бесплатно");
  expect(view.container.querySelector(".aim-pricing-cta")?.getAttribute("href")).toBe("/app/new");
  expect(view.container.querySelector(".price-card")).toBeNull();
  expect(view.container.querySelector(".direct-qr-action")).toBeNull();
  expect(view.container.querySelector('input[aria-label="Coupon code"]')).toBeNull();
  expect(fetchMock).not.toHaveBeenCalled();
});

import { expect, test } from "@playwright/test";
import { openCatalogAsAnna } from "../helpers/auth";
import { CatalogPage } from "../pages/catalog.page";

test('поиск тетрадь оставляет только нужные строки', async ({ page }) => {
    await openCatalogAsAnna(page);

    const catalog = new CatalogPage(page);

    await catalog.searchCatalog('тетрадь');

    await expect(page).toHaveURL(/q=/);

    const namesLocator = page.getByTestId('catalog-row');
    const names = await namesLocator.allTextContents();

    if (names.length === 0) return;

    const missing = names.filter(name => !name.toLowerCase().includes('тетрадь'));
    expect(missing).toHaveLength(0);
});
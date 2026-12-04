import { type Locator, type Page } from "@playwright/test";

export class CatalogPage {
    page: Page;
    search: Locator;
    category: Locator;
    sort: Locator;
    row: Locator;
    pagination: Locator;
    empty: Locator;

    constructor(page: Page) {
        this.page = page;
        this.search = page.getByTestId('catalog-search');
        this.category = page.getByTestId('catalog-category');
        this.sort = page.getByTestId('catalog-sort');
        this.row = page.getByTestId('catalog-row');
        this.pagination = page.getByTestId('catalog-pagination');
        this.empty = page.getByTestId('catalog-empty');
    }
    async searchCatalog(name: string) {
        await this.search.fill(name);
        await this.search.press('Enter');
    }
    async searchCategory(value: string) {
        await this.category.selectOption(value);
    }
    async sortCatalog(params: string) {
        await this.sort.selectOption(params);
    }
    rowPrice(row: Locator): Locator { // хелпер
        return row.getByTestId("catalog-price");
    }
};
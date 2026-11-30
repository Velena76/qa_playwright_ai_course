import { type Locator, type Page } from "@playwright/test";

export class ErrorModalPage {
    page: Page;
    root: Locator;
    code: Locator;
    message: Locator;
    closeButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.root = page.getByTestId('app-error');
        this.code = page.getByTestId('app-error-code');
        this.message = page.getByTestId('app-error-message');
        this.closeButton = page.getByTestId('app-error-close');
    }
    async close() {
        await this.closeButton.click();
    }
}
import { type Page, expect } from "@playwright/test";
import { LoginPage } from '../pages/login.page';

export async function openCatalogAsAnna(page: Page) {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.signIn("anna", "anna-pass");

    await expect(page).toHaveURL(/\/catalog/);
}
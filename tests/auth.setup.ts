import { expect, test as setup } from "@playwright/test";
import { LoginPage } from "./pages/login.page";

setup('сохpанить состояние Анны', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.signIn("anna", "anna-pass");

    await expect(page).toHaveURL(/\/catalog/);

    await page.context().storageState({
        path: 'playwright/.auth/anna.json',
    });
});

setup('сохpанить состояние Киры', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.signIn("kira", "kira-admin");

    await expect(page).toHaveURL(/\/catalog/);

    await page.context().storageState({
        path: 'playwright/.auth/kira.json',
    });
});


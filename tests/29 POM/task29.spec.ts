import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/login.page";

test("Успешный вход Анны", async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.signIn('anna', 'anna-pass');

    await expect(page).toHaveURL(/\/catalog/);
    await expect(page.getByTestId('role-badge')).toHaveText('user');
    await expect(page.getByTestId('nav-admin-products')).toHaveCount(0);
    await expect(page.getByTestId('app-arror')).toBeHidden();
});

test('Неверный пароль оставляет на странице входа ', async ({ page }) => {
    
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.signIn('anna', 'anna-pass-123');

    await expect(page.getByTestId('app-error')).toBeVisible();
    await expect(page.getByTestId('app-error-code')).toHaveText('UNAUTHORIZED');
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByTestId('role-badge')).toHaveCount(0);
});


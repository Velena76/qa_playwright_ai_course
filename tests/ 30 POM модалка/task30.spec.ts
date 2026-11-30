import {test,expect  } from "@playwright/test";
import {LoginPage} from "../pages/login.page";
import {ErrorModalPage} from "../pages/error.page";

test('401 на логине показывается общей модалкой и закрывается', async ({page})=> {
    const loginPage = new LoginPage(page);
    const errorModal = new ErrorModalPage(page);

    await loginPage.open();
    await loginPage.signIn('anna', 'anna-pass-123');

    await expect(errorModal.root).toBeVisible();
    await expect(errorModal.code).toHaveText('UNAUTHORIZED');

    await errorModal.close();

    await expect(errorModal.root).toBeHidden();
    await expect(page).toHaveURL(/\/login/);
})
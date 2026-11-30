import { type Locator, type Page } from "@playwright/test";

export class LoginPage {
    page: Page;

    form: Locator;
    loginInput: Locator;
    passwordInput: Locator;
    submitButton: Locator;

    constructor(page: Page) {
        this.page = page;

        this.form = page.getByTestId("login-form");
        this.loginInput = page.getByTestId("login-input");
        this.passwordInput = page.getByTestId("password-input");
        this.submitButton = page.getByTestId("login-submit");
    }

    async open() {
        await this.page.goto("/login");
    }

    async signIn(login: string, password: string) {
        await this.loginInput.fill(login);
        await this.passwordInput.fill(password);
        await this.submitButton.click();
    }
    async submitEmpty() {
        await this.submitButton.click();
    }
}
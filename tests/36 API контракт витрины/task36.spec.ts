import { expect, test, type APIRequestContext } from "@playwright/test";

async function loginAsAnna(request: APIRequestContext) {
    const login = await request.post('/api/login', {
        data: {
            login: 'anna',
            password: 'anna-pass',
        }
    });
    expect(login.status()).toBe(200);
}

test('вход Анны дает контракт', async ({ request }) => {
    await loginAsAnna(request);
});
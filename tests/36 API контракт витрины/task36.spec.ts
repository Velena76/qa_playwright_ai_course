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

    const response = await request.get('/api/products');
    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body).toHaveProperty('items');//проверяем, что ответ сод-т все заданные поля
    expect(body).toHaveProperty('page');
    expect(body).toHaveProperty('pageSize');
    expect(body).toHaveProperty('total');

    expect(body.pageSize).toBe(10);//
    expect(body.items.length).toBe(10);
    expect(body.total).toBeGreaterThanOrEqual(10);

    for (const item of body.items) {//
        expect(item).toHaveProperty("id");
        expect(item).toHaveProperty("name");
        expect(item).toHaveProperty("price");
        expect(item).toHaveProperty("category");
        expect(item).toHaveProperty("stock");

        expect(typeof item.price).toBe("number");

        expect(item).not.toHaveProperty("is_active");
    }

});
import { expect, test, type APIRequestContext } from "@playwright/test";

async function loginAsAnna(request: APIRequestContext) {
    const login = await request.post('/api/login', {//сохраняем об-т ответа в конст-ту
        //отправляем http з-с методом POST, метод принимает как арг-ты эндпоинт и об-т        
        data: {
            login: 'anna',
            password: 'anna-pass',
        }
    });
    expect(login.status()).toBe(200);
}

test('API:некорректные параметры каталога отвергаются валидацией', async ({ request }) => {
    await loginAsAnna(request);

    const response = await request.get('/api/products', {
        params: {
            category: 'food',
        }
    });

    expect(response.status()).toBe(422);

    const body = await response.json();

    expect(body).toHaveProperty('error');
    expect(body.items).toBeUndefined();//проверяет наличие значения св-ва в об-те
});

test('api:нулевой страницы не существует',async ({request})=> {
    await loginAsAnna(request);

    const response = await request.get('/api/products', {
        params: {
            page: 0,
        }
    })
    expect(response.status()).toBe(422);
    const body = await response.json();

    expect(body).toHaveProperty('error');
})
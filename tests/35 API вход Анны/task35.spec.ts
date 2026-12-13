import { expect, test } from "@playwright/test";

test('api:Анна входит, получает sid', async ({ request }) => {
    const response = await request.post('/api/login', {//сохраняем ответ сервера в переменную
        data: {
            login: 'anna',
            password: 'anna-pass',
        }
    });
    expect(response.status()).toBe(200);

    const setCookie = response.headers()['set-cookie'] ?? "";//извл-т заголовок set-cooki из ответа сервера
    expect(setCookie).toMatch(/sid=/);

    const body = await response.json();//читаем тело ответа, превращаем данные в JS-объект

    expect(body).toHaveProperty('user');// проверяем , что об-т содержит поле user
    expect(body.user.login).toBe('anna');

    expect(body.user).not.toHaveProperty('password');
    expect(body.user).not.toHaveProperty('password_hash');

    expect(JSON.stringify(body)).not.toContain('anna-pass');
});

test('api:вход с неверным паролем дает 401, сессии нет', async ({ request }) => {
    const response = await request.post('/api/login', {
        data: {
            login: 'anna',
            password: 'anna-pass-1223',
        },
    });
    expect(response.status()).toBe(401);

    const body = await response.json();
    expect(body).toHaveProperty('error');

    const setCookie = response.headers()['set-cookie'] ?? '';
    expect(setCookie).not.toMatch(/sid=/);
});


//request - спец-й об-т помощник. Он умеет делать НТТР-запросы.

//.post - метод, тип запроса. Логин всегда POST.

//api/login - адресс, куда звоним. api - просто соглашение, что дальше идет служебный вход для программ,не для людей

//data: - что передаем в запросе

//const response - сохраняем ответ от сервера в переменную

//*******************************************
//Когда сервер отвечает на запрос, он присылает не только тело ответа (JSON), но и заголовки (headers) — это служебная информация, "метаданные" ответа.
//Один из таких заголовков называется set - cookie.Через него сервер говорит браузеру: "Запомни вот эту куку, она понадобится в следующих запросах".

// response.headers() — получаем все заголовки ответа.
//["set-cookie"] — достаём конкретно заголовок с куками.
//?? "" — это оператор "если пусто, то подставь пустую строку".Если сервер почему - то не прислал куки(например, ошибка), то переменная setCookie станет просто пустой строкой "", а не undefined, чтобы дальше код не сломался.
//.toMatch(/sid=/) — "в этой строке есть подстрока sid=".
// Мы проверяем, что сервер выдал пользователю сессионный идентификатор(sid = session id).

//**********************************************

//     API - тестирование = проверка "кухни" напрямую, без браузера и красивых страниц.
//     request.post(...) = просто способ позвонить на сервер и отправить ему данные.
//     response = то, что сервер нам ответил(код ответа, куки, JSON с данными).
//     А вот expect(...) — это уже настоящие тестовые методы, которые сравнивают ответ с ожиданиями("а правда ли код 200?", "а правда ли нет пароля?").;
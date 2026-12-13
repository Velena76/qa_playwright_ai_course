# Справка: `type` vs `interface`

> Короткий ответ: **по умолчанию берём `interface`**, а `type` — когда нужно то, чего `interface` не умеет
> (объединения, кортежи, условные типы, `readonly` целиком).

Всё остальное — детали, которые объясняют, почему именно так.

---

## 1. Что вообще объявляет каждая конструкция

Обе объявляют **тип-алиас** — именованный контракт на форму данных. Разница не в том, *что* описывается,
а в том, **что компилятор умеет с этим делать** и как это читается глазами.

```ts
interface User {
    login: string;
    role: "user" | "admin";
}

type User = {
    login: string;
    role: "user" | "admin";
};
```

С точки зрения типизации объектов эти два варианта **эквивалентны**: оба описывают объект с двумя полями,
оба работают с `strict: true`, оба проверяются структурно (structurally typed).

Разница проявится, когда нам понадобится:

- расширить чужой тип;
- описать не объект, а объединение;
- запретить изменение полей;
- переиспользовать контракт в разных местах с разными ролями.

---

## 2. Расширение: `interface` умеет «дозаказывать», `type` — «склеивать»

Самая частая ситуация в реальных проектах: у Playwright есть свои типы (`Page`, `Locator`, `APIRequestContext`),
и нам нужно добавить к ним своё поле.

### `interface` — declaration merging

```ts
interface MyRequest extends APIRequestContext {
    userId: string;
}
```

Два объявления с одинаковым именем **сливаются** автоматически:

```ts
interface Catalog { page: Page; }
interface Catalog { empty: Locator; }   // второе объявление, а не ошибка

// итог: { page: Page; empty: Locator }
```

### `type` — intersection через `&`

```ts
type MyRequest = APIRequestContext & { userId: string };
```

Здесь мы не расширяем тип, а **берем пересечение**: тип состоит из всех полей обоих.
Повторное объявление того же имени — уже ошибка компиляции:

```ts
type Catalog = { page: Page };
type Catalog = { empty: Locator };   // ❌ Duplicate identifier 'Catalog'
```

**Практическое правило:** если тип может пополняться (модули, плагины, фикстуры, конфигурация) —
бери `interface`. Если тип собирается из кусков по месту — бери `type`.

---

## 3. Что умеет только `type`

| Возможность | `type` | `interface` | Пример |
|-------------|--------|-------------|--------|
| Объединение (union) | ✅ | ❌ | `type Status = "success" \| "error" \| "timeout"` |
| Пересечение (intersection) | ✅ | ❌ | `type WithMeta = User & { createdAt: string }` |
| Кортеж (tuple) | ✅ | ❌ | `type Pair = [string, number]` |
| Примитив / алиас | ✅ | ❌ | `type UserId = string` |
| Условный тип | ✅ | ❌ | `type Ok<T> = T extends Error ? never : T` |
| Маппинг полей | ✅ | ❌ | `type Partialish<T> = { [K in keyof T]?: T[K] }` |
| `readonly` на всю структуру | ✅ | ⚠️ только по полям | `type Config = readonly string[]` |
| Расширение (`extends`) | ⚠️ через `&` | ✅ нативно | см. п.2 |
| Declaration merging | ❌ | ✅ | см. п.2 |

Мини-примеры, которые стоит знать наизусть:

```ts
// union — интерфейс так не может
type LoginError = "UNAUTHORIZED" | "BLOCKED" | "VALIDATION";

// tuple — интерфейс так не может
type CatalogRow = [name: string, price: number];

// условный тип — так не может интерфейс
type Unwrap<T> = T extends Promise<infer U> ? U : T;

// псевдоним для примитива — интерфейс тоже не умеет
type TestId = string;
```

Обрати внимание на `readonly`: в `interface` его надо проставлять каждому полю отдельно,
в `type` можно повесить на весь объект через `Readonly<T>` или на массив целиком.

---

## 4. Ошибки в редакторе: что показывает VSCode

| | `interface` | `type` |
|---|-------------|--------|
| «Go to definition» | ведёт на объявление | ведёт на объявление |
| Quick info при наведении | показывает имя `interface X` | показывает имя `type X` + часто разворачивает тело |
| «Implementations» (CodeLens) | показывает всех, кто расширяет/реализует | обычно пусто |
| Автодополнение полей | работает | работает |

Единственное *существенное* отличие здесь — **CodeLens «Implementations»**. У `interface` он появляется,
если тип расширяют или реализуют классы (`implements`). Если по коду ходишь часто — это реально экономит время.

---

## 5. Практика на этом проекте

В проекте типы уже разложены по принципу «каждому своему делу свой тип»:

```ts
// tests/pages/catalog.page.ts
import { type Locator, type Page } from "@playwright/test";

export class CatalogPage {
    page: Page;          // это тип из Playwright, импортирован через `type`
    search: Locator;
    // ...
}
```

Здесь `type` в импорте (`import { type Locator }`) — это **не объявление**, а пометка «импортируй только как тип».
Она нужна, чтобы TS вырезал импорт при компиляции (важно для `isolatedModules` и сборки без рантайма).
Не путай с объявлением `type X = ...`.

Типы для фикстур и POM обычно строятся так:

```ts
// контракт на страницу логина
interface LoginPageContract {
    loginInput: Locator;
    passwordInput: Locator;
    submitButton: Locator;
}

// а вот статусы сервера — это union, тут только type
type ServerError = 429 | 500 | 502 | 503;

// данные пользователя из БД — интерфейс, потому что он расширяемый
interface DbUser {
    login: string;
    role: "user" | "admin";
    blocked: boolean;
}
```

Вывод из примера: **для объектов — `interface`, для перечислений/объединений/кортежей — `type`**.
Это не догма, а дефолт, который делает код предсказуемым.

---

## 6. Что говорит сообщество

- **TypeScript Handbook** прямо советует: `interface` — для публичных API и объектов, `type` — для всего остального.
- **eslint-плагин `@typescript-eslint`** предлагает правило `consistent-type-definitions`, но по умолчанию оно
  не включено — то есть «правильного» ответа у команды нет, есть согласованное соглашение.
- **@microsoft/strict-typescript** и гайды крупных OSS-репозиториев часто фиксируют `interface` как дефолт для
  публичных контрактов, а `type` — для внутренних хелперов.

Практический вывод: **договорись в команде и не спорь об этом на code review**. Любая из двух конвенций
нормальна, если она одна на весь проект.

---

## 7. Чеклист «что выбрать»

1. Описываешь **объект**, который могут расширять/дополнять → `interface`.
2. Описываешь **объединение, кортеж, примитив, условный тип** → `type`.
3. Описываешь **внутренний хелпер** (маппинг, utility) → `type`.
4. Сомневаешься → бери `interface`, он «расширяемее» и даёт CodeLens.
5. Главное — **не мешать оба в одном модуле без причины**. Единообразие важнее выбора.

---

## 8. Мини-шпаргалка

```ts
// interface — объекты, расширяемое, публичный контракт
interface CartItem { sku: string; qty: number; }
interface CartWithTotal extends CartItem { total: number; }

// type — union, tuple, utility, алиас
type Quantity = 1 | 2 | 5;
type SkuPrice = [sku: string, price: number];
type ReadonlyCart = readonly CartItem[];
type CartOrError = CartItem | { error: string };
```

Правило одной строкой: **`interface` описывает форму, `type` описывает значение.**
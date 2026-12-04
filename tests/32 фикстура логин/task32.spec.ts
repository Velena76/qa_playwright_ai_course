import {test,expect  } from "../fixtures/as-anna";
import { CatalogPage } from "../pages/catalog.page";

test('без фильтра каталог показывает первую страницу', async ({ asAnna }) => {
    const catalog = new CatalogPage(asAnna);
    
    await expect(catalog.row).toHaveCount(10);
});

test('поиск товара отсутствующего в каталоге дает пустой результат', async ({asAnna})=> {
    const catalog = new CatalogPage(asAnna);
    
    await catalog.searchCatalog('ластик');
    
    await expect(catalog.row).toHaveCount(0);
    await expect(catalog.empty).toBeVisible();

})
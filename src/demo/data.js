// Fictional fixtures for the demo build. Nothing here is real: names, phones, addresses and prices are invented.
const S = (id, de, ru, mass, diameter, persons) => ({ id, title_de: de, title_ru: ru, mass, diameter, persons });
export const sizes = [
  S(1, 'Klein', 'Малый', 1.0, 16, 6),
  S(2, 'Mittel', 'Средний', 1.8, 20, 10),
  S(3, 'Groß', 'Большой', 2.8, 24, 16),
  S(4, 'Box 6', 'Набор 6', 0.4, 14, 3),
  S(5, 'Box 12', 'Набор 12', 0.8, 18, 6),
];

const I = (id, de, ru, dde, dru) => ({ id, sizeid: null, title_de: de, title_ru: ru, description_de: dde, description_ru: dru, image_de: '', image_ru: '', isActive: true });
export const ingredients = [
  I(1, 'Vanille-Sahne', 'Ванильные сливки', 'Zarte Vanillecreme', 'Нежный ванильный крем'),
  I(2, 'Schokoladen-Ganache', 'Шоколадный ганаш', 'Dunkle Schokolade', 'Тёмный шоколад'),
  I(3, 'Erdbeer-Mascarpone', 'Клубника и маскарпоне', 'Frische Erdbeeren', 'Свежая клубника'),
  I(4, 'Pistazie', 'Фисташка', 'Pistaziencreme', 'Фисташковый крем'),
  I(5, 'Zitronen-Curd', 'Лимонный курд', 'Fruchtig-frisch', 'Свежий и фруктовый'),
  I(6, 'Salzkaramell-Nuss', 'Солёная карамель с орехом', 'Karamell mit Haselnuss', 'Карамель с фундуком'),
];

export const options = [
  { id: 1, title_de: 'Kerzen', title_ru: 'Свечи', description_de: '', description_ru: '', image: '', sizeId: null, price: 3, isActive: true },
  { id: 2, title_de: 'Beschriftung', title_ru: 'Надпись', description_de: '', description_ru: '', image: '', sizeId: null, price: 5, isActive: true },
  { id: 3, title_de: 'Essbare Blumen', title_ru: 'Съедобные цветы', description_de: '', description_ru: '', image: '', sizeId: null, price: 12, isActive: true },
  { id: 4, title_de: 'Geschenkbox', title_ru: 'Подарочная коробка', description_de: '', description_ru: '', image: '', sizeId: null, price: 4, isActive: true },
];

export const filters = [
  { id: 1, title_de: 'Vegan', title_ru: 'Веганское' },
  { id: 2, title_de: 'Glutenfrei', title_ru: 'Без глютена' },
  { id: 3, title_de: 'Ohne Zuckerzusatz', title_ru: 'Без добавленного сахара' },
  { id: 4, title_de: 'Laktosefrei', title_ru: 'Без лактозы' },
];

export const sections = [
  { id: 1, title_de: 'Torten & Gebäck', title_ru: 'Торты и выпечка', description_de: 'Alles auf Bestellung', description_ru: 'Всё на заказ', image: 'p1.svg', isActive: true },
  { id: 2, title_de: 'Saisonales', title_ru: 'Сезонное', description_de: 'Bald verfügbar', description_ru: 'Скоро', image: 'p6.svg', isActive: false },
];

const C = (id, de, ru, dde, dru, img) => ({ id, sectionid: 1, title_de: de, title_ru: ru, description_de: dde, description_ru: dru, image: img, isActive: true });
export const categories = [
  C(1, 'Geburtstagstorten', 'Торты на день рождения', 'Für jeden Anlass', 'На любой праздник', 'p1.svg'),
  C(2, 'Hochzeitstorten', 'Свадебные торты', 'Mehrstöckig', 'Многоярусные', 'p13.svg'),
  C(3, 'Cupcakes', 'Капкейки', 'Im Set', 'Наборами', 'p4.svg'),
  C(4, 'Macarons', 'Макарон', 'Bunte Mischung', 'Ассорти', 'p5.svg'),
  C(5, 'Desserts im Glas', 'Десерты в стакане', 'Einzelportionen', 'Порции', 'p6.svg'),
];

// [id, categoryId, titleDe, titleRu, descDe, descRu, basePrice, ingredientIds, filterIds, optionIds, sizeIds]
const P = [
  [1, 1, 'Himbeertraum', 'Малиновая мечта', 'Luftiger Biskuit mit Himbeeren.', 'Воздушный бисквит с малиной.', 38, [1, 3, 5], [4], [1, 2, 3], [1, 2, 3]],
  [2, 1, 'Schoko-Karamell', 'Шоколад и карамель', 'Dunkle Schokolade, Salzkaramell.', 'Тёмный шоколад и солёная карамель.', 42, [2, 6], [], [1, 2], [1, 2, 3]],
  [3, 1, 'Zitronenwolke', 'Лимонное облако', 'Frischer Zitronencreme-Kuchen.', 'Свежий торт с лимонным кремом.', 36, [5, 1], [4], [1, 2, 4], [1, 2, 3]],
  [7, 1, 'Pistazien-Erdbeer', 'Фисташка и клубника', 'Pistaziencreme und Erdbeeren.', 'Фисташковый крем и клубника.', 46, [4, 3], [2], [1, 2, 3], [1, 2, 3]],
  [8, 1, 'Veganer Waldbeer', 'Веганский лесные ягоды', 'Komplett pflanzlich.', 'Полностью растительный.', 40, [3, 5], [1, 4, 3], [1, 2], [1, 2, 3]],
  [9, 1, 'Klassiker Vanille', 'Классика ваниль', 'Der Klassiker für Kinder.', 'Классика для детей.', 32, [1], [], [1, 2, 4], [1, 2, 3]],
  [13, 2, 'Weiße Eleganz', 'Белая элегантность', 'Dreistöckig, Vanille & Zitrone.', 'Трёхъярусный, ваниль и лимон.', 120, [1, 5], [], [3, 2], [2, 3]],
  [14, 2, 'Rosé Garten', 'Розовый сад', 'Mit essbaren Blüten.', 'Со съедобными цветами.', 135, [3, 4], [], [3, 2], [2, 3]],
  [15, 2, 'Schokoladen-Turm', 'Шоколадная башня', 'Ganache und Haselnuss.', 'Ганаш и фундук.', 128, [2, 6], [], [3, 2], [2, 3]],
  [4, 3, 'Vanille-Cupcakes', 'Ванильные капкейки', 'Mit Frischkäse-Topping.', 'С кремом из сыра.', 14, [1], [], [4], [4, 5]],
  [10, 3, 'Schoko-Cupcakes', 'Шоколадные капкейки', 'Saftig und intensiv.', 'Сочные и насыщенные.', 15, [2], [4], [4], [4, 5]],
  [16, 3, 'Beeren-Cupcakes', 'Ягодные капкейки', 'Mit frischen Beeren.', 'Со свежими ягодами.', 16, [3], [1], [4], [4, 5]],
  [5, 4, 'Macarons Klassik', 'Макарон классика', 'Sechs Sorten gemischt.', 'Шесть вкусов в ассорти.', 16, [1, 2, 4], [2], [4], [4, 5]],
  [11, 4, 'Macarons Frucht', 'Макарон фруктовые', 'Himbeere, Zitrone, Mango.', 'Малина, лимон, манго.', 17, [3, 5], [2, 4], [4], [4, 5]],
  [17, 4, 'Macarons Nuss', 'Макарон ореховые', 'Pistazie und Haselnuss.', 'Фисташка и фундук.', 18, [4, 6], [2], [4], [4, 5]],
  [6, 5, 'Tiramisu im Glas', 'Тирамису в стакане', 'Mascarpone-Creme.', 'Крем маскарпоне.', 6, [1, 2], [], [4], [4, 5]],
  [12, 5, 'Panna Cotta Beere', 'Панна-котта с ягодами', 'Mit Beerensauce.', 'С ягодным соусом.', 5, [3], [2], [4], [4, 5]],
  [18, 5, 'Schoko-Mousse', 'Шоколадный мусс', 'Luftig und dunkel.', 'Воздушный и тёмный.', 6, [2], [2, 4], [4], [4, 5]],
];
const mult = { 1: 1, 2: 1.6, 3: 2.4, 4: 1, 5: 1.9 };
export const products = P.map(([id, cat, tde, tru, dde, dru, base, ing, fil, opt, sz]) => ({
  id, categoryid: cat, title_de: tde, title_ru: tru, description_de: dde, description_ru: dru, isActive: true,
  image: [{ id: id * 10, image: `p${id}.svg` }, { id: id * 10 + 1, image: `p${((id + 6) % 24) + 1}.svg` }],
  sizeprices: sz.map((sid) => {
    const s = sizes.find((x) => x.id === sid);
    return { sizeid: sid, title_de: s.title_de, title_ru: s.title_ru, diameter: s.diameter, persons: s.persons, price: Math.round(base * mult[sid] * 100) / 100 };
  }),
  ingredients: ing.map((i) => ingredients.find((x) => x.id === i)),
  bakeryoptionals: opt.map((i) => options.find((x) => x.id === i)),
  filters: fil.map((i) => filters.find((x) => x.id === i)),
}));

export const users = {
  admin: { id: 1, login: 'admin', role_Id: 1, firstName: 'Demo', lastName: 'Admin', email: 'admin@example.test', phone: '+4930000000001', birthdate: 631152000000, addresses: [] },
  customer: { id: 2, login: 'customer', role_Id: 2, firstName: 'Anna', lastName: 'Muster', email: 'anna@example.test', phone: '+4930000000002', birthdate: 757382400000, addresses: [] },
};

const cust = (id, fn, ln, phone) => ({ id, firstName: fn, lastName: ln, phone, email: `${fn.toLowerCase()}@example.test` });
const names = [['Lena', 'Beispiel', '+4930000000011'], ['Max', 'Mustermann', '+4930000000012'], ['Sofia', 'Probe', '+4930000000013'],
  ['Jonas', 'Testmann', '+4930000000014'], ['Mia', 'Fiktiv', '+4930000000015'], ['Paul', 'Demo', '+4930000000016'], ['Emma', 'Muster', '+4930000000017']];
const stat = ['Created', 'Created', 'Viewed', 'Agreed', 'InWork', 'InWork', 'Ready', 'InDelivery', 'Finished', 'Finished', 'HandOver', 'CanceledByUser'];

export function buildOrders(now = Date.now()) {
  return stat.map((st, i) => {
    const p1 = products[(i * 3) % products.length], p2 = products[(i * 5 + 2) % products.length];
    const mk = (p, n, q) => {
      const sp = p.sizeprices[Math.min(1, p.sizeprices.length - 1)];
      const s = sizes.find((x) => x.id === sp.sizeid);
      return { id: i * 10 + n, product: { id: p.id, title_de: p.title_de, title_ru: p.title_ru }, productId: p.id, size: s, sizeId: s.id, ingredient: p.ingredients[0], ingredientId: p.ingredients[0].id, optionIds: [], cost: sp.price, quantity: q, comment: '' };
    };
    const items = [mk(p1, 1, 1), mk(p2, 2, 1 + (i % 3))];
    const n = names[i % names.length];
    return {
      id: 1001 + i, date: new Date(now - (12 - i) * 86400000 * 0.7).toISOString(), orderstatus: { status: st },
      user: cust(100 + i, n[0], n[1], n[2]), address: { addressLine: `Beispielstraße ${i + 3}`, city: 'Berlin', postalCode: '10115', country: 'Germany' },
      comment: i % 4 === 0 ? 'Please add a short greeting card' : '', orderitems: items,
      total: items.reduce((a, x) => a + x.cost * x.quantity, 0),
    };
  });
}

export function buildClosedDates(now = new Date()) {
  const d = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n, 12).toISOString();
  return [{ id: 1, date: d(6) }, { id: 2, date: d(7) }, { id: 3, date: d(21) }];
}

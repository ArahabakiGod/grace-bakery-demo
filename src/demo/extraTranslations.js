// Demo only: strings that the original code renders through t('key', 'default') without a dictionary entry,
// plus texts of the demo-only home / about pages. Added after the dictionaries load (see i18n.js).
export const extra = {
  de: {
    catalog: {
      categories: 'Kategorien', foundProducts: 'Gefundene Produkte', search: 'Suchen', searchPlaceholder: 'Produkte suchen...',
      filters: 'Filter', filtersAndSort: 'Filter und Sortierung', ingredients: 'Füllungen', additionalOptions: 'Zusatzoptionen',
      resetAll: 'Alle zurücksetzen', apply: 'Anwenden', all: 'Alle', default: 'Standard', sortBy: 'Sortieren nach', sortedBy: 'Sortiert nach',
      sort: { priceAsc: 'Preis (aufsteigend)', priceDesc: 'Preis (absteigend)', nameAsc: 'Name (A–Z)', nameDesc: 'Name (Z–A)' },
    },
    cart: { addError: 'Artikel konnte nicht hinzugefügt werden', authPrompt: 'Möchten Sie sich anmelden? (Abbrechen = als Gast fortfahren)' },
    checkout: {
      deliveryDate: 'Lieferdatum', deliveryDateInfo: 'Wählen Sie ein Datum für Abholung oder Lieferung. Geschlossene Tage sind gesperrt.',
      loadingClosedDates: 'Geschlossene Tage werden geladen...',
    },
    orderConfirmation: {
      address: 'Lieferadresse', comments: 'Kommentar', continueShopping: 'Weiter einkaufen', deliveryInfo: 'Lieferinformationen', email: 'E-Mail',
      emailSent: 'Eine Bestätigung wurde an Sie gesendet.', items: 'Bestellte Artikel', loadError: 'Bestellung konnte nicht geladen werden',
      name: 'Name', noOrderId: 'Keine Bestellnummer angegeben', orderDate: 'Bestelldatum', orderDetails: 'Bestelldetails',
      orderNotFound: 'Bestellung nicht gefunden', orderNumber: 'Bestellnummer', orderStatus: 'Status', phone: 'Telefon',
      returnToHome: 'Zur Startseite', thankYou: 'Vielen Dank für Ihre Bestellung!', total: 'Gesamt',
    },
    demo: {
      cancel: 'Abbrechen',
      heroTitle: 'Torten und Gebäck auf Bestellung', heroText: 'Handgemachte Torten, Cupcakes, Macarons und Desserts – wählen Sie Größe, Füllung und Extras und bestellen Sie online.',
      toCatalog: 'Zum Katalog', popular: 'Beliebte Produkte', from: 'ab', details: 'Details',
      step1: 'Auswählen', step1t: 'Kategorie, Größe, Füllung und Zusatzoptionen im Katalog wählen.',
      step2: 'Bestellen', step2t: 'Als Gast in den Warenkorb legen – beim Anmelden lässt sich der Warenkorb zusammenführen.',
      step3: 'Abholen', step3t: 'Lieferdatum wählen; geschlossene Tage sind gesperrt.',
      aboutTitle: 'Über dieses Projekt',
      about1: 'Grace Bakery ist ein Kursprojekt: ein zweisprachiger (DE/RU) Online-Shop für eine Bäckerei mit Katalog, Warenkorb, Checkout und Admin-Bereich.',
      about2: 'Diese Demo läuft komplett im Browser. Alle Produkte, Bestellungen und Namen sind erfunden, Änderungen werden nicht gespeichert.',
      about3: 'Probieren Sie die Rollen oben in der gelben Leiste aus: Gast, Kunde und Admin.',
      footer: '© Grace Bakery – Demo eines Kursprojekts, alle Daten sind fiktiv',
    },
  },
  ru: {
    orderConfirmation: {
      address: 'Адрес доставки', comments: 'Комментарий', continueShopping: 'Продолжить покупки', deliveryInfo: 'Информация о доставке', email: 'Email',
      emailSent: 'Подтверждение отправлено вам.', items: 'Товары в заказе', loadError: 'Не удалось загрузить заказ', name: 'Имя',
      noOrderId: 'Номер заказа не указан', orderDate: 'Дата заказа', orderDetails: 'Детали заказа', orderNotFound: 'Заказ не найден',
      orderNumber: 'Номер заказа', orderStatus: 'Статус заказа', phone: 'Телефон', returnToHome: 'На главную',
      thankYou: 'Спасибо за ваш заказ!', total: 'Итого',
    },
    cart: { addError: 'Не удалось добавить товар', authPrompt: 'Хотите войти? (Отмена — продолжить как гость)' },
    demo: {
      heroTitle: 'Торты и выпечка на заказ', heroText: 'Торты ручной работы, капкейки, макарон и десерты: выберите размер, начинку и дополнения и закажите онлайн.',
      toCatalog: 'В каталог', popular: 'Популярное', from: 'от', details: 'Подробнее',
      step1: 'Выберите', step1t: 'Категория, размер, начинка и дополнительные опции в каталоге.',
      step2: 'Закажите', step2t: 'Добавляйте в корзину как гость — при входе корзины можно объединить.',
      step3: 'Заберите', step3t: 'Выберите дату доставки; закрытые дни недоступны.',
      aboutTitle: 'Об этом проекте',
      about1: 'Grace Bakery — учебный проект: двуязычный (DE/RU) интернет-магазин пекарни с каталогом, корзиной, оформлением заказа и админ-панелью.',
      about2: 'Демо работает целиком в браузере. Все товары, заказы и имена вымышлены, изменения не сохраняются.',
      about3: 'Попробуйте роли в жёлтой полосе сверху: гость, покупатель и админ.',
      footer: '© Grace Bakery — демо учебного проекта, все данные вымышлены',
    },
  },
};

export function addExtra(i18n) {
  Object.keys(extra).forEach((lng) => i18n.addResourceBundle(lng, 'translation', extra[lng], true, false));
}

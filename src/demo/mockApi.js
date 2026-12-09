// In-memory fake of the Grace Bakery REST API for the static demo. Routes mirror src/api/services/*.
import { sizes, ingredients, options, filters, sections, categories, products, users, buildOrders, buildClosedDates } from './data';

const clone = (x) => JSON.parse(JSON.stringify(x));
const db = {
  sizes: clone(sizes), ingredients: clone(ingredients), options: clone(options), filters: clone(filters),
  sections: clone(sections), categories: clone(categories), products: clone(products),
  orders: buildOrders(), closeddates: buildClosedDates(), carts: {}, seq: 5000,
};
const SKEY = 'gb-demo-carts';
try { Object.assign(db.carts, JSON.parse(sessionStorage.getItem(SKEY) || '{}')); } catch (e) { /* ignore */ }
const saveCarts = () => { try { sessionStorage.setItem(SKEY, JSON.stringify(db.carts)); } catch (e) { /* ignore */ } };
const nid = () => ++db.seq;

const ok = (data, status = 200) => ({ status, data });
const err = (status, message) => ({ status, data: { message } });

const plural = { section: 'sections', category: 'categories', product: 'products', size: 'sizes', option: 'options', filter: 'filters', ingredient: 'ingredients' };
const pluralNames = Object.values(plural);
const bool = (s) => s === 'true';

const roleOf = () => localStorage.getItem('role');
const userCartId = () => (roleOf() === '1' ? 'cart-admin' : 'cart-customer');
const getCart = (id) => {
  if (!db.carts[id]) db.carts[id] = { id, user: id === 'cart-admin' ? users.admin : id === 'cart-customer' ? users.customer : { id: 0, firstName: '', lastName: '', phone: '', email: '' }, orderitems: [], address: null };
  return db.carts[id];
};
const currentCart = () => (localStorage.getItem('token') ? getCart(userCartId()) : getCart(localStorage.getItem('cartId') || 'cart-guest'));
const cartTotal = (items) => items.reduce((a, x) => a + x.cost * x.quantity, 0);

function findCartByItem(itemId) {
  return Object.values(db.carts).find((c) => c.orderitems.some((i) => i.id === itemId));
}

export function handle(method, rawPath, body) {
  const path = rawPath.replace(/^\/api/, '').split('?')[0];
  let m;
  method = method.toUpperCase();

  // ---- auth / users
  if (method === 'POST' && path === '/user/login') {
    const l = (body.login || '').toLowerCase();
    if (!l) return err(403, 'Invalid login');
    const admin = l === 'admin';
    return ok({ token: admin ? 'demo-token-admin' : 'demo-token-customer', role_Id: admin ? 1 : 2 });
  }
  if (method === 'POST' && path === '/user/reg') return ok({ token: 'demo-token-customer', role_Id: 2 });
  if (method === 'POST' && path === '/user/guest') {
    const id = `guest-${nid()}`; getCart(id); saveCarts(); return ok({ cartId: id });
  }
  if (path === '/me' && method === 'GET') return ok(roleOf() === '1' ? users.admin : users.customer);
  if (path === '/me' && method === 'PATCH') return ok(body);
  if (path === '/me/password') return ok({});
  if (path === '/me/cart') { const c = currentCart(); return ok({ ...c, total: cartTotal(c.orderitems) }); }
  if ((m = path.match(/^\/me\/(mergecartfromguest|replacecartfromguest)\/(.+)$/))) {
    const guest = getCart(m[2]); const mine = getCart(userCartId());
    if (m[1] === 'replacecartfromguest') mine.orderitems = [];
    guest.orderitems.forEach((i) => mine.orderitems.push({ ...i, id: nid() }));
    guest.orderitems = []; saveCarts();
    return ok(mine);
  }

  // ---- cart items
  if (method === 'POST' && path === '/orderitem') {
    const p = db.products.find((x) => x.id === body.productId);
    const item = {
      id: nid(), ...body, comment: body.comment || '',
      product: p && { id: p.id, title_de: p.title_de, title_ru: p.title_ru },
      size: db.sizes.find((s) => s.id === body.sizeId), ingredient: db.ingredients.find((s) => s.id === body.ingredientId),
    };
    const existing = db.orders.find((o) => o.id === body.orderId);
    const cart = (body.orderId && db.carts[body.orderId]) || currentCart();
    (existing || cart).orderitems.push(item);
    if (!existing) saveCarts();
    return ok(item, 201);
  }
  if ((m = path.match(/^\/orderitem\/(\d+)$/))) {
    const id = +m[1]; const c = findCartByItem(id);
    if (method === 'PUT' && c) { c.orderitems = c.orderitems.map((i) => (i.id === id ? { ...i, ...body } : i)); saveCarts(); return ok(body); }
    if (method === 'DELETE' && c) { c.orderitems = c.orderitems.filter((i) => i.id !== id); saveCarts(); return ok({}); }
    return ok({});
  }
  if ((m = path.match(/^\/orderitem\/(\d+)\/comment\/(.*)$/))) {
    const id = +m[1]; const c = findCartByItem(id);
    if (c) { c.orderitems = c.orderitems.map((i) => (i.id === id ? { ...i, comment: decodeURIComponent(m[2]) } : i)); saveCarts(); }
    return ok({});
  }

  // ---- orders
  if (method === 'GET' && (path === '/orders' || path === '/orders/date')) return ok(db.orders);
  if (method === 'POST' && path === '/order') { const o = { ...body, id: nid() }; db.orders.unshift(o); return ok(o, 201); }
  if (method === 'POST' && path === '/order/admin') {
    const o = { ...body, id: nid(), orderstatus: { status: 'Created' } }; db.orders.unshift(o); return ok(o, 201);
  }
  if ((m = path.match(/^\/order\/([^/]+)\/status\/(.+)$/))) {
    const o = db.orders.find((x) => String(x.id) === m[1]);
    if (o) o.orderstatus = { status: m[2] };
    return ok(o || {});
  }
  if ((m = path.match(/^\/order\/([^/]+)$/))) {
    const key = m[1];
    if (method === 'GET') { const o = db.orders.find((x) => String(x.id) === key); return o ? ok(o) : err(404, 'Not found'); }
    if (method === 'DELETE') { db.orders = db.orders.filter((x) => String(x.id) !== key); return ok({}); }
    if (method === 'PUT') {
      if (db.carts[key]) { // checkout: the cart becomes an order
        const cart = db.carts[key];
        const o = { ...body, id: nid(), orderitems: cart.orderitems, orderstatus: { status: 'Created' }, total: cartTotal(cart.orderitems) };
        db.orders.unshift(o); cart.orderitems = []; saveCarts();
        return ok(o);
      }
      const i = db.orders.findIndex((x) => String(x.id) === key);
      if (i >= 0) { body.total = cartTotal(body.orderitems || []); db.orders[i] = body; }
      return ok(body);
    }
  }

  // ---- closed dates
  if (path === '/closeddates') return ok(db.closeddates);
  if (method === 'POST' && path === '/closeddate') { const d = { id: nid(), ...body }; db.closeddates.push(d); return ok(d, 201); }
  if ((m = path.match(/^\/closeddate\/(\d+)$/))) {
    if (method === 'DELETE') { db.closeddates = db.closeddates.filter((d) => d.id !== +m[1]); return ok({}); }
    return ok(db.closeddates.find((d) => d.id === +m[1]));
  }

  // ---- images (admin upload): keep a placeholder illustration
  if (method === 'POST' && path === '/image') return ok({ id: nid(), image: 'p1.svg', url: 'p1.svg' }, 201);
  if (path.startsWith('/image')) return ok({});

  // ---- catalog / admin entities
  if ((m = path.match(/^\/categories\/section\/(\d+)(?:\/isactive\/(true|false))?$/))) {
    return ok(db.categories.filter((c) => c.sectionid === +m[1] && (!m[2] || c.isActive === bool(m[2]))));
  }
  if ((m = path.match(/^\/products\/category\/(\d+)\/isactive\/(true|false)$/))) {
    return ok(db.products.filter((p) => p.categoryid === +m[1] && p.isActive === bool(m[2])));
  }
  if (path === '/products/featured') return ok(db.products.slice(0, 4));
  if ((m = path.match(/^\/([a-z]+)(?:\/isactive\/(true|false))?$/)) && pluralNames.includes(m[1]) && method === 'GET') {
    return ok(db[m[1]].filter((x) => !m[2] || x.isActive === bool(m[2])));
  }
  if ((m = path.match(/^\/([a-z]+)$/)) && plural[m[1]] && method === 'POST') {
    const row = { ...body, id: nid(), isActive: body.isActive !== undefined ? body.isActive : true };
    db[plural[m[1]]].push(row); return ok(row, 201);
  }
  if ((m = path.match(/^\/([a-z]+)\/(\d+)(?:\/isactive\/(true|false))?$/)) && plural[m[1]]) {
    const coll = db[plural[m[1]]]; const i = coll.findIndex((x) => x.id === +m[2]);
    if (i < 0) return err(404, 'Not found');
    if (method === 'GET') return ok(coll[i]);
    if (method === 'DELETE') { coll.splice(i, 1); return ok({}); }
    if (method === 'PATCH') { coll[i] = { ...coll[i], isActive: bool(m[3]) }; return ok(coll[i]); }
    if (method === 'PUT') { coll[i] = { ...coll[i], ...body, id: coll[i].id }; return ok(coll[i]); }
  }

  console.warn('[demo] unhandled API call', method, rawPath);
  return err(404, `Demo API: no route for ${method} ${path}`);
}

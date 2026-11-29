const API = process.env.API_URL || 'https://aroma-lane.onrender.com/api';

async function req(path, { method = 'GET', body, token, cartToken } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (cartToken) headers['x-cart-token'] = cartToken;
  const res = await fetch(`${API}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, data, cartToken: res.headers.get('x-cart-token') };
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function main() {
  console.log('Smoke against', API);

  const health = await req('/health');
  assert(health.status === 200 && health.data.ok, 'health failed');

  const home = await req('/cms/home');
  assert(home.data.bestsellers?.length > 0, 'home bestsellers missing');

  const listing = await req('/products?gender=men&sort=price-asc&limit=4');
  assert(listing.data.total > 0, 'listing empty');

  const product = await req(`/products/${home.data.bestsellers[0].slug}`);
  assert(product.data.product?.variants?.length > 0, 'pdp missing variants');
  const sku = product.data.product.variants.find((v) => v.stock > 0)?.sku;
  assert(sku, 'no in-stock sku');

  const email = `smoke_${Date.now()}@aromalane.test`;
  const reg = await req('/auth/register', {
    method: 'POST',
    body: { name: 'Smoke Tester', email, password: 'SmokeTest1!', phone: '9812345678' },
  });
  assert(reg.status === 201, 'register failed');
  let token = reg.data.accessToken;

  let cart = await req('/cart/items', {
    method: 'POST',
    token,
    body: { productId: product.data.product.id, sku, qty: 1 },
  });
  assert(cart.status === 201, 'add to cart failed');
  let cartToken = cart.cartToken || cart.data.token;

  cart = await req('/cart/coupon', {
    method: 'POST',
    token,
    cartToken,
    body: { code: 'WELCOME10' },
  });
  assert(cart.data.summary.discount > 0 || cart.data.couponMessage, 'coupon path failed');

  // bump cart to unlock samples if needed
  while (cart.data.summary.subtotal < cart.data.sampleThreshold) {
    cart = await req('/cart/items', {
      method: 'POST',
      token,
      cartToken,
      body: { productId: product.data.product.id, sku, qty: 1 },
    });
  }
  const sampleId = cart.data.availableSamples?.[0]?.id;
  if (sampleId) {
    cart = await req('/cart/samples', {
      method: 'POST',
      token,
      cartToken,
      body: { sampleIds: [sampleId] },
    });
    assert(cart.data.samples.length >= 1, 'sample not applied');
  }

  const badCoupon = await req('/cart/coupon', {
    method: 'POST',
    token,
    cartToken,
    body: { code: 'NOPE123' },
  });
  assert(badCoupon.data.couponMessage === 'Coupon is not applicable' || !badCoupon.data.couponCode, 'invalid coupon should clear');

  // restore welcome coupon
  await req('/cart/coupon', { method: 'POST', token, cartToken, body: { code: 'WELCOME10' } });

  const checkout = await req('/checkout', {
    method: 'POST',
    token,
    cartToken,
    body: {
      contact: { name: 'Smoke Tester', email, phone: '9812345678' },
      address: {
        name: 'Smoke Tester',
        phone: '9812345678',
        line1: '12 Fragrance Street',
        city: 'Mumbai',
        state: 'MH',
        pincode: '400001',
      },
      paymentMethod: 'test',
    },
  });
  assert(checkout.status === 201, `checkout failed ${JSON.stringify(checkout.data)}`);
  const orderNumber = checkout.data.order.orderNumber;

  const track = await req(`/track?orderNumber=${orderNumber}&phone=9812345678`);
  assert(track.status === 200 && track.data.status, 'track failed');

  const adminLogin = await req('/auth/login', {
    method: 'POST',
    body: { email: 'admin@aromalane.com', password: 'Admin@AromaLane1' },
  });
  assert(adminLogin.status === 200, 'admin login failed');
  const adminToken = adminLogin.data.accessToken;

  const orders = await req('/admin/orders', { token: adminToken });
  assert(orders.data.orders?.length > 0, 'admin orders empty');

  const orderId = orders.data.orders.find((o) => o.orderNumber === orderNumber)?._id;
  const ship = await req(`/admin/orders/${orderId}`, {
    method: 'PATCH',
    token: adminToken,
    body: { status: 'shipped', trackingNumber: 'ALTRACK1', carrier: 'Delhivery', note: 'Handed to courier' },
  });
  assert(ship.data.order.status === 'shipped', 'ship update failed');

  const track2 = await req(`/track?orderNumber=${orderNumber}&phone=9812345678`);
  assert(track2.data.status === 'shipped', 'customer track not updated');

  const pmLogin = await req('/auth/login', {
    method: 'POST',
    body: { email: 'products@aromalane.com', password: 'Product@Manager1' },
  });
  const forbidden = await req('/admin/settings', {
    method: 'PATCH',
    token: pmLogin.data.accessToken,
    body: { announcement: 'hack' },
  });
  assert(forbidden.status === 403, 'product manager should not patch settings');

  const failPay = await req('/cart/items', {
    method: 'POST',
    token,
    body: { productId: product.data.product.id, sku, qty: 1 },
  });
  cartToken = failPay.cartToken || failPay.data.token;
  const failed = await req('/checkout', {
    method: 'POST',
    token,
    cartToken,
    body: {
      contact: { name: 'Smoke Tester', email, phone: '9812345678' },
      address: {
        name: 'Smoke Tester',
        phone: '9812345678',
        line1: '12 Fragrance Street',
        city: 'Mumbai',
        state: 'MH',
        pincode: '400001',
      },
      paymentMethod: 'test',
      simulateFailure: true,
    },
  });
  assert(failed.status === 402 || failed.status === 400, 'payment failure not surfaced');

  console.log('SMOKE OK');
}

main().catch((err) => {
  console.error('SMOKE FAILED', err.message);
  process.exit(1);
});

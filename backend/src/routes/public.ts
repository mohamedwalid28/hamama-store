import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/client.js';

const router = Router();

async function getSettingsMap(): Promise<Record<string, string>> {
  const res = await db.execute('SELECT key, value FROM store_settings');
  const map: Record<string, string> = {};
  for (const row of res.rows) {
    map[String(row.key)] = String(row.value);
  }
  return map;
}

async function attachVariants(productRows: Array<Record<string, unknown>>) {
  if (productRows.length === 0) return [];
  const ids = productRows.map((p) => Number(p.id));
  const placeholders = ids.map(() => '?').join(',');
  const varRes = await db.execute({
    sql: `SELECT * FROM product_variants WHERE product_id IN (${placeholders}) ORDER BY is_default DESC, sort_order ASC, id ASC`,
    args: ids,
  });

  const byProduct = new Map<number, Array<Record<string, unknown>>>();
  for (const v of varRes.rows) {
    const pid = Number(v.product_id);
    if (!byProduct.has(pid)) byProduct.set(pid, []);
    byProduct.get(pid)!.push({
      id: Number(v.id),
      product_id: pid,
      label: String(v.label),
      price: v.price === null || v.price === undefined ? null : Number(v.price),
      compare_at_price: v.compare_at_price === null || v.compare_at_price === undefined ? null : Number(v.compare_at_price),
      stock_qty: Number(v.stock_qty),
      is_default: Boolean(v.is_default),
      sort_order: Number(v.sort_order),
    });
  }

  return productRows.map((p) => {
    let gallery: string[] = [];
    try {
      const parsed = JSON.parse(String(p.gallery_json || '[]'));
      if (Array.isArray(parsed)) gallery = parsed.filter((x) => typeof x === 'string');
    } catch {
      gallery = [];
    }
    return {
      id: Number(p.id),
      category_id: p.category_id === null ? null : Number(p.category_id),
      category_name_ar: p.category_name_ar ? String(p.category_name_ar) : '',
      category_name_en: p.category_name_en ? String(p.category_name_en) : '',
      category_slug: p.category_slug ? String(p.category_slug) : '',
      name_ar: String(p.name_ar),
      name_en: String(p.name_en || ''),
      slug: String(p.slug),
      description_ar: String(p.description_ar || ''),
      description_en: String(p.description_en || ''),
      image_url: String(p.image_url || ''),
      gallery,
      is_featured: Boolean(p.is_featured),
      is_available: Boolean(p.is_available),
      sort_order: Number(p.sort_order || 0),
      variants: byProduct.get(Number(p.id)) || [],
    };
  });
}

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'hamama-api', timestamp: new Date().toISOString() });
});

router.get('/settings', async (_req, res, next) => {
  try {
    const settings = await getSettingsMap();
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

router.get('/categories', async (_req, res, next) => {
  try {
    const result = await db.execute(`
      SELECT c.*, COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id AND p.is_available = 1
      WHERE c.is_active = 1
      GROUP BY c.id
      ORDER BY c.sort_order ASC, c.id ASC
    `);
    res.json({
      categories: result.rows.map((r) => ({
        id: Number(r.id),
        name_ar: String(r.name_ar),
        name_en: String(r.name_en || ''),
        slug: String(r.slug),
        description_ar: String(r.description_ar || ''),
        image_url: String(r.image_url || ''),
        sort_order: Number(r.sort_order),
        product_count: Number(r.product_count),
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/products', async (req, res, next) => {
  try {
    const categorySlug = String(req.query.category || '').trim();
    const search = String(req.query.search || '').trim();
    const featured = req.query.featured === '1' || req.query.featured === 'true';
    const sort = String(req.query.sort || 'default');

    const where: string[] = ['p.is_available = 1'];
    const args: Array<string | number> = [];

    if (categorySlug && categorySlug !== 'all') {
      where.push('c.slug = ?');
      args.push(categorySlug);
    }
    if (featured) {
      where.push('p.is_featured = 1');
    }
    if (search) {
      where.push('(p.name_ar LIKE ? OR p.name_en LIKE ? OR p.description_ar LIKE ? OR p.description_en LIKE ?)');
      const like = `%${search}%`;
      args.push(like, like, like, like);
    }

    let orderBy = 'p.is_featured DESC, p.sort_order ASC, p.id DESC';
    if (sort === 'newest') orderBy = 'p.id DESC';
    if (sort === 'name') orderBy = 'p.name_ar ASC';

    const result = await db.execute({
      sql: `SELECT p.*, c.name_ar as category_name_ar, c.name_en as category_name_en, c.slug as category_slug
            FROM products p
            LEFT JOIN categories c ON c.id = p.category_id
            WHERE ${where.join(' AND ')}
            ORDER BY ${orderBy}`,
      args,
    });

    let products = await attachVariants(result.rows as Array<Record<string, unknown>>);

    if (sort === 'price_asc' || sort === 'price_desc') {
      const minPrice = (p: (typeof products)[number]) => {
        const prices = p.variants.map((v) => v.price).filter((x): x is number => x !== null && Number.isFinite(x));
        return prices.length > 0 ? Math.min(...prices) : Number.MAX_SAFE_INTEGER;
      };
      products.sort((a, b) => (sort === 'price_asc' ? minPrice(a) - minPrice(b) : minPrice(b) - minPrice(a)));
    }

    res.json({ products });
  } catch (err) {
    next(err);
  }
});

router.get('/products/:slug', async (req, res, next) => {
  try {
    const slugOrId = decodeURIComponent(req.params.slug);
    const isNumeric = /^\d+$/.test(slugOrId);
    const result = await db.execute({
      sql: `SELECT p.*, c.name_ar as category_name_ar, c.name_en as category_name_en, c.slug as category_slug
            FROM products p
            LEFT JOIN categories c ON c.id = p.category_id
            WHERE ${isNumeric ? 'p.id = ?' : 'p.slug = ?'}
            LIMIT 1`,
      args: [isNumeric ? Number(slugOrId) : slugOrId],
    });
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    const [product] = await attachVariants(result.rows as Array<Record<string, unknown>>);
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

const orderSchema = z.object({
  customer_name: z.string().min(2).max(120),
  customer_phone: z.string().min(8).max(25),
  city: z.string().min(2).max(80),
  address: z.string().min(4).max(300),
  notes: z.string().max(500).optional().default(''),
  payment_method: z.enum(['whatsapp_cod', 'instapay']),
  payment_reference: z.string().max(120).optional().default(''),
  items: z
    .array(
      z.object({
        product_id: z.number().int().positive(),
        variant_id: z.number().int().positive().nullable().optional(),
        product_name: z.string().min(1),
        variant_label: z.string().min(1),
        quantity: z.number().int().min(1).max(100),
      })
    )
    .min(1),
});

router.post('/orders', async (req, res, next) => {
  try {
    const parsed = orderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid order details', details: parsed.error.flatten() });
      return;
    }

    const data = parsed.data;
    const settings = await getSettingsMap();
    const baseDelivery = Number.parseFloat(settings.delivery_fee || '0') || 0;
    const freeThreshold = Number.parseFloat(settings.free_shipping_threshold || '0') || 0;

    let subtotal = 0;
    const verifiedItems: Array<{
      product_id: number;
      variant_id: number | null;
      product_name: string;
      variant_label: string;
      unit_price: number;
      quantity: number;
      line_total: number;
    }> = [];

    for (const item of data.items) {
      let unitPrice = 0;
      let productName = item.product_name;
      let variantLabel = item.variant_label;
      let variantId: number | null = item.variant_id ?? null;

      if (variantId) {
        const vRes = await db.execute({
          sql: `SELECT v.id, v.label, v.price, p.name_ar
                FROM product_variants v
                JOIN products p ON p.id = v.product_id
                WHERE v.id = ? LIMIT 1`,
          args: [variantId],
        });
        if (vRes.rows.length > 0) {
          unitPrice = vRes.rows[0].price === null ? 0 : Number(vRes.rows[0].price);
          variantLabel = String(vRes.rows[0].label);
          productName = String(vRes.rows[0].name_ar);
        }
      } else {
        const vRes = await db.execute({
          sql: `SELECT v.id, v.label, v.price, p.name_ar
                FROM product_variants v
                JOIN products p ON p.id = v.product_id
                WHERE p.id = ? ORDER BY v.is_default DESC, v.id ASC LIMIT 1`,
          args: [item.product_id],
        });
        if (vRes.rows.length > 0) {
          variantId = Number(vRes.rows[0].id);
          unitPrice = vRes.rows[0].price === null ? 0 : Number(vRes.rows[0].price);
          variantLabel = String(vRes.rows[0].label);
          productName = String(vRes.rows[0].name_ar);
        }
      }

      const lineTotal = unitPrice * item.quantity;
      subtotal += lineTotal;
      verifiedItems.push({
        product_id: item.product_id,
        variant_id: variantId,
        product_name: productName,
        variant_label: variantLabel,
        unit_price: unitPrice,
        quantity: item.quantity,
        line_total: lineTotal,
      });
    }

    const deliveryFee = freeThreshold > 0 && subtotal >= freeThreshold ? 0 : baseDelivery;
    const total = subtotal + deliveryFee;
    const randomPart = Math.floor(10000 + Math.random() * 90000);
    const orderNumber = `HM-${randomPart}`;

    const insOrder = await db.execute({
      sql: `INSERT INTO orders
            (order_number, customer_name, customer_phone, city, address, notes, payment_method, payment_reference, subtotal, delivery_fee, total, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`,
      args: [
        orderNumber,
        data.customer_name.trim(),
        data.customer_phone.trim(),
        data.city.trim(),
        data.address.trim(),
        data.notes.trim(),
        data.payment_method,
        data.payment_reference.trim(),
        subtotal,
        deliveryFee,
        total,
      ],
    });
    const orderId = Number(insOrder.lastInsertRowid);

    for (const vi of verifiedItems) {
      await db.execute({
        sql: `INSERT INTO order_items (order_id, product_id, variant_id, product_name, variant_label, unit_price, quantity, line_total)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [orderId, vi.product_id, vi.variant_id, vi.product_name, vi.variant_label, vi.unit_price, vi.quantity, vi.line_total],
      });
    }

    res.status(201).json({
      order: {
        id: orderId,
        order_number: orderNumber,
        customer_name: data.customer_name.trim(),
        customer_phone: data.customer_phone.trim(),
        city: data.city.trim(),
        address: data.address.trim(),
        notes: data.notes.trim(),
        payment_method: data.payment_method,
        payment_reference: data.payment_reference.trim(),
        subtotal,
        delivery_fee: deliveryFee,
        total,
        status: 'new',
        items: verifiedItems,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/orders/track', async (req, res, next) => {
  try {
    const orderNumber = String(req.query.order_number || '').trim().toUpperCase();
    const phone = String(req.query.phone || '').replace(/\s+/g, '').trim();

    if (!orderNumber || !phone) {
      res.status(400).json({ error: 'Order number and phone number are required.' });
      return;
    }

    const orderRes = await db.execute({
      sql: 'SELECT * FROM orders WHERE UPPER(order_number) = ? LIMIT 1',
      args: [orderNumber],
    });
    if (orderRes.rows.length === 0) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const order = orderRes.rows[0];
    const storedPhone = String(order.customer_phone).replace(/\s+/g, '');
    if (!storedPhone.endsWith(phone.slice(-8)) && storedPhone !== phone) {
      res.status(404).json({ error: 'Order not found for this phone number.' });
      return;
    }

    const itemsRes = await db.execute({
      sql: 'SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC',
      args: [Number(order.id)],
    });

    res.json({
      order: {
        id: Number(order.id),
        order_number: String(order.order_number),
        customer_name: String(order.customer_name),
        city: String(order.city),
        payment_method: String(order.payment_method),
        subtotal: Number(order.subtotal),
        delivery_fee: Number(order.delivery_fee),
        total: Number(order.total),
        status: String(order.status),
        created_at: String(order.created_at),
        items: itemsRes.rows.map((it) => ({
          product_name: String(it.product_name),
          variant_label: String(it.variant_label),
          unit_price: Number(it.unit_price),
          quantity: Number(it.quantity),
          line_total: Number(it.line_total),
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;

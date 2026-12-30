import { Router } from 'express';
import crypto from 'node:crypto';
import multer from 'multer';
import { z } from 'zod';
import { db } from '../db/client.js';
import { requireAuth } from '../middleware/auth.js';
import { makeSlug } from '../utils/slug.js';
import { importProductsFromCsv } from '../utils/csvImport.js';

const router = Router();
router.use(requireAuth);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Dashboard stats
router.get('/stats', async (_req, res, next) => {
  try {
    const [productsCount, ordersCount, newOrdersCount, revenueRes, lowStockRes, recentOrdersRes] =
      await Promise.all([
        db.execute('SELECT COUNT(*) as cnt FROM products'),
        db.execute('SELECT COUNT(*) as cnt FROM orders'),
        db.execute("SELECT COUNT(*) as cnt FROM orders WHERE status = 'new'"),
        db.execute("SELECT COALESCE(SUM(total), 0) as sum FROM orders WHERE status != 'cancelled'"),
        db.execute('SELECT COUNT(*) as cnt FROM product_variants WHERE stock_qty <= 10'),
        db.execute('SELECT id, order_number, customer_name, customer_phone, total, status, payment_method, created_at FROM orders ORDER BY id DESC LIMIT 6'),
      ]);

    res.json({
      stats: {
        totalProducts: Number(productsCount.rows[0].cnt),
        totalOrders: Number(ordersCount.rows[0].cnt),
        newOrders: Number(newOrdersCount.rows[0].cnt),
        totalRevenue: Number(revenueRes.rows[0].sum),
        lowStockCount: Number(lowStockRes.rows[0].cnt),
      },
      recentOrders: recentOrdersRes.rows.map((r) => ({
        id: Number(r.id),
        order_number: String(r.order_number),
        customer_name: String(r.customer_name),
        customer_phone: String(r.customer_phone),
        total: Number(r.total),
        status: String(r.status),
        payment_method: String(r.payment_method),
        created_at: String(r.created_at),
      })),
    });
  } catch (err) {
    next(err);
  }
});

// Categories CRUD
router.get('/categories', async (_req, res, next) => {
  try {
    const result = await db.execute(`
      SELECT c.*, COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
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
        is_active: Boolean(r.is_active),
        product_count: Number(r.product_count),
      })),
    });
  } catch (err) {
    next(err);
  }
});

const categorySchema = z.object({
  name_ar: z.string().min(1).max(120),
  name_en: z.string().max(120).optional().default(''),
  description_ar: z.string().max(500).optional().default(''),
  image_url: z.string().max(1000).optional().default(''),
  sort_order: z.number().int().optional().default(0),
  is_active: z.boolean().optional().default(true),
});

router.post('/categories', async (req, res, next) => {
  try {
    const parsed = categorySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid category payload', details: parsed.error.flatten() });
      return;
    }
    const d = parsed.data;
    const slug = makeSlug(d.name_en || d.name_ar, 'cat') + '-' + Math.random().toString(36).slice(2, 5);
    const ins = await db.execute({
      sql: 'INSERT INTO categories (name_ar, name_en, slug, description_ar, image_url, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)',
      args: [d.name_ar, d.name_en, slug, d.description_ar, d.image_url, d.sort_order, d.is_active ? 1 : 0],
    });
    res.status(201).json({ id: Number(ins.lastInsertRowid), slug });
  } catch (err) {
    next(err);
  }
});

router.put('/categories/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const parsed = categorySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid category payload', details: parsed.error.flatten() });
      return;
    }
    const d = parsed.data;
    await db.execute({
      sql: `UPDATE categories SET name_ar = ?, name_en = ?, description_ar = ?, image_url = ?, sort_order = ?, is_active = ? WHERE id = ?`,
      args: [d.name_ar, d.name_en, d.description_ar, d.image_url, d.sort_order, d.is_active ? 1 : 0, id],
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/categories/:id', async (req, res, next) => {
  try {
    await db.execute({ sql: 'DELETE FROM categories WHERE id = ?', args: [Number(req.params.id)] });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Products CRUD
router.get('/products', async (_req, res, next) => {
  try {
    const prodRes = await db.execute(`
      SELECT p.*, c.name_ar as category_name_ar, c.name_en as category_name_en
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      ORDER BY p.sort_order ASC, p.id DESC
    `);
    const varRes = await db.execute('SELECT * FROM product_variants ORDER BY is_default DESC, sort_order ASC, id ASC');
    const varMap = new Map<number, Array<Record<string, unknown>>>();
    for (const v of varRes.rows) {
      const pid = Number(v.product_id);
      if (!varMap.has(pid)) varMap.set(pid, []);
      varMap.get(pid)!.push({
        id: Number(v.id),
        label: String(v.label),
        price: v.price === null ? null : Number(v.price),
        compare_at_price: v.compare_at_price === null ? null : Number(v.compare_at_price),
        stock_qty: Number(v.stock_qty),
        is_default: Boolean(v.is_default),
        sort_order: Number(v.sort_order),
      });
    }

    res.json({
      products: prodRes.rows.map((p) => ({
        id: Number(p.id),
        category_id: p.category_id === null ? null : Number(p.category_id),
        category_name_ar: String(p.category_name_ar || ''),
        name_ar: String(p.name_ar),
        name_en: String(p.name_en || ''),
        slug: String(p.slug),
        description_ar: String(p.description_ar || ''),
        description_en: String(p.description_en || ''),
        image_url: String(p.image_url || ''),
        is_featured: Boolean(p.is_featured),
        is_available: Boolean(p.is_available),
        sort_order: Number(p.sort_order || 0),
        variants: varMap.get(Number(p.id)) || [],
      })),
    });
  } catch (err) {
    next(err);
  }
});

const variantInputSchema = z.object({
  id: z.number().int().positive().optional(),
  label: z.string().min(1).max(80),
  price: z.number().min(0).nullable(),
  compare_at_price: z.number().min(0).nullable().optional().default(null),
  stock_qty: z.number().int().min(0).optional().default(50),
  is_default: z.boolean().optional().default(false),
});

const productSchema = z.object({
  category_id: z.number().int().positive().nullable().optional().default(null),
  name_ar: z.string().min(1).max(160),
  name_en: z.string().max(160).optional().default(''),
  description_ar: z.string().max(2000).optional().default(''),
  description_en: z.string().max(2000).optional().default(''),
  image_url: z.string().max(2000).optional().default(''),
  is_featured: z.boolean().optional().default(false),
  is_available: z.boolean().optional().default(true),
  sort_order: z.number().int().optional().default(0),
  variants: z.array(variantInputSchema).min(1),
});

router.post('/products', async (req, res, next) => {
  try {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid product payload', details: parsed.error.flatten() });
      return;
    }
    const d = parsed.data;
    const slug = makeSlug(d.name_en || d.name_ar, 'prod') + '-' + Date.now().toString(36).slice(-4);
    const ins = await db.execute({
      sql: `INSERT INTO products (category_id, name_ar, name_en, slug, description_ar, description_en, image_url, is_featured, is_available, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        d.category_id,
        d.name_ar,
        d.name_en,
        slug,
        d.description_ar,
        d.description_en,
        d.image_url,
        d.is_featured ? 1 : 0,
        d.is_available ? 1 : 0,
        d.sort_order,
      ],
    });
    const productId = Number(ins.lastInsertRowid);

    for (let i = 0; i < d.variants.length; i++) {
      const v = d.variants[i];
      await db.execute({
        sql: `INSERT INTO product_variants (product_id, label, price, compare_at_price, stock_qty, is_default, sort_order)
              VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [productId, v.label, v.price, v.compare_at_price ?? null, v.stock_qty, i === 0 || v.is_default ? 1 : 0, i],
      });
    }
    res.status(201).json({ id: productId, slug });
  } catch (err) {
    next(err);
  }
});

router.put('/products/:id', async (req, res, next) => {
  try {
    const productId = Number(req.params.id);
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid product payload', details: parsed.error.flatten() });
      return;
    }
    const d = parsed.data;
    await db.execute({
      sql: `UPDATE products SET
              category_id = ?, name_ar = ?, name_en = ?, description_ar = ?, description_en = ?,
              image_url = ?, is_featured = ?, is_available = ?, sort_order = ?, updated_at = datetime('now')
            WHERE id = ?`,
      args: [
        d.category_id,
        d.name_ar,
        d.name_en,
        d.description_ar,
        d.description_en,
        d.image_url,
        d.is_featured ? 1 : 0,
        d.is_available ? 1 : 0,
        d.sort_order,
        productId,
      ],
    });

    // Replace variants cleanly
    await db.execute({ sql: 'DELETE FROM product_variants WHERE product_id = ?', args: [productId] });
    for (let i = 0; i < d.variants.length; i++) {
      const v = d.variants[i];
      await db.execute({
        sql: `INSERT INTO product_variants (product_id, label, price, compare_at_price, stock_qty, is_default, sort_order)
              VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [productId, v.label, v.price, v.compare_at_price ?? null, v.stock_qty, i === 0 || v.is_default ? 1 : 0, i],
      });
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Quick price/stock update for a single variant
router.patch('/variants/:id', async (req, res, next) => {
  try {
    const variantId = Number(req.params.id);
    const schema = z.object({
      price: z.number().min(0).nullable().optional(),
      stock_qty: z.number().int().min(0).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid variant update' });
      return;
    }
    if (parsed.data.price !== undefined) {
      await db.execute({
        sql: 'UPDATE product_variants SET price = ? WHERE id = ?',
        args: [parsed.data.price, variantId],
      });
    }
    if (parsed.data.stock_qty !== undefined) {
      await db.execute({
        sql: 'UPDATE product_variants SET stock_qty = ? WHERE id = ?',
        args: [parsed.data.stock_qty, variantId],
      });
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.patch('/products/:id/toggle', async (req, res, next) => {
  try {
    const productId = Number(req.params.id);
    const { field, value } = req.body as { field: 'is_available' | 'is_featured'; value: boolean };
    if (field !== 'is_available' && field !== 'is_featured') {
      res.status(400).json({ error: 'Invalid toggle field' });
      return;
    }
    await db.execute({
      sql: `UPDATE products SET ${field} = ?, updated_at = datetime('now') WHERE id = ?`,
      args: [value ? 1 : 0, productId],
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/products/:id', async (req, res, next) => {
  try {
    await db.execute({ sql: 'DELETE FROM products WHERE id = ?', args: [Number(req.params.id)] });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Orders management
router.get('/orders', async (req, res, next) => {
  try {
    const status = String(req.query.status || '').trim();
    const sql =
      status && status !== 'all'
        ? 'SELECT * FROM orders WHERE status = ? ORDER BY id DESC'
        : 'SELECT * FROM orders ORDER BY id DESC';
    const orderRes = await db.execute(status && status !== 'all' ? { sql, args: [status] } : sql);

    const itemsRes = await db.execute('SELECT * FROM order_items ORDER BY id ASC');
    const itemsMap = new Map<number, Array<Record<string, unknown>>>();
    for (const it of itemsRes.rows) {
      const oid = Number(it.order_id);
      if (!itemsMap.has(oid)) itemsMap.set(oid, []);
      itemsMap.get(oid)!.push({
        id: Number(it.id),
        product_name: String(it.product_name),
        variant_label: String(it.variant_label),
        unit_price: Number(it.unit_price),
        quantity: Number(it.quantity),
        line_total: Number(it.line_total),
      });
    }

    res.json({
      orders: orderRes.rows.map((o) => ({
        id: Number(o.id),
        order_number: String(o.order_number),
        customer_name: String(o.customer_name),
        customer_phone: String(o.customer_phone),
        city: String(o.city),
        address: String(o.address),
        notes: String(o.notes || ''),
        payment_method: String(o.payment_method),
        payment_reference: String(o.payment_reference || ''),
        subtotal: Number(o.subtotal),
        delivery_fee: Number(o.delivery_fee),
        total: Number(o.total),
        status: String(o.status),
        created_at: String(o.created_at),
        items: itemsMap.get(Number(o.id)) || [],
      })),
    });
  } catch (err) {
    next(err);
  }
});

const statusSchema = z.object({
  status: z.enum(['new', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled']),
});

router.patch('/orders/:id/status', async (req, res, next) => {
  try {
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }
    await db.execute({
      sql: "UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?",
      args: [parsed.data.status, Number(req.params.id)],
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Settings
router.get('/settings', async (_req, res, next) => {
  try {
    const result = await db.execute('SELECT key, value FROM store_settings');
    const settings: Record<string, string> = {};
    for (const r of result.rows) settings[String(r.key)] = String(r.value);
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

router.put('/settings', async (req, res, next) => {
  try {
    const body = req.body as Record<string, string>;
    for (const [key, value] of Object.entries(body)) {
      if (typeof value !== 'string') continue;
      await db.execute({
        sql: 'INSERT INTO store_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
        args: [key, value],
      });
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Image upload (Cloudinary if configured, otherwise returns data URL fallback so it works everywhere)
router.post('/upload', upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No image file provided.' });
      return;
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

    if (cloudName && apiKey && apiSecret) {
      const timestamp = Math.floor(Date.now() / 1000);
      const folder = 'hamama-store';
      const toSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
      const signature = crypto.createHash('sha1').update(toSign).digest('hex');

      const form = new FormData();
      form.append('file', `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`);
      form.append('api_key', apiKey);
      form.append('timestamp', String(timestamp));
      form.append('folder', folder);
      form.append('signature', signature);

      const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: form,
      });
      const json = (await uploadRes.json()) as { secure_url?: string; error?: { message?: string } };
      if (!uploadRes.ok || !json.secure_url) {
        res.status(500).json({ error: json.error?.message || 'Cloudinary upload failed' });
        return;
      }
      res.json({ url: json.secure_url, provider: 'cloudinary' });
      return;
    }

    // Fallback: inline base64 data URI (persists directly inside Turso DB, works on ephemeral hosts)
    if (req.file.size > 600 * 1024) {
      res.status(400).json({
        error: 'Image exceeds 600KB for inline storage. Configure Cloudinary env vars or use a smaller image / direct image URL.',
      });
      return;
    }
    const dataUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    res.json({ url: dataUrl, provider: 'inline' });
  } catch (err) {
    next(err);
  }
});

// CSV Import endpoint
router.post('/import-csv', upload.single('file'), async (req, res, next) => {
  try {
    let csvText = '';
    if (req.file) {
      csvText = req.file.buffer.toString('utf-8');
    } else if (typeof req.body?.csv === 'string') {
      csvText = req.body.csv;
    } else {
      res.status(400).json({ error: 'Provide a UTF-8 CSV file or csv text payload.' });
      return;
    }
    const result = await importProductsFromCsv(csvText);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;

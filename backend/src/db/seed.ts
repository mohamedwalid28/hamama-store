import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { db } from './client.js';
import { initSchema } from './schema.js';

dotenv.config();

const DEFAULT_SETTINGS: Array<[string, string]> = [
  ['store_name_ar', 'حمامة'],
  ['store_name_en', 'Hamama'],
  ['tagline_ar', 'عطارة فاخرة ومنتجات طبيعية منتقاة بعناية'],
  ['tagline_en', 'Luxury Herbalist & Curated Dry Goods'],
  ['whatsapp_number', '01273598590'],
  ['phone_number', '01273598590'],
  ['instapay_number', '01273598590'],
  ['instapay_name', 'Hamama Herbalist'],
  ['delivery_fee', '45'],
  ['free_shipping_threshold', '600'],
  ['announcement_ar', 'شحن مجاني للطلبات فوق 600 ج.م — اطلب عبر الموقع أو واتساب 01273598590'],
  ['announcement_en', 'Free delivery on orders over 600 EGP — Order online or via WhatsApp 01273598590'],
  ['hero_title_ar', 'أصالة العطارة بلمسة عصرية فاخرة'],
  ['hero_subtitle_ar', 'أعشاب، توابل، ومواد جافة طبيعية 100% منتقاة من أجود المصادر ومعبأة بعناية لتحفظ عطرها وجودتها.'],
  ['hero_title_en', 'Heritage Apothecary, Refined for Today'],
  ['hero_subtitle_en', '100% natural herbs, rare spices, and curated dry goods packed to preserve their aroma, purity, and potency.'],
  ['about_text_ar', 'تأسست حمامة لتجمع بين عبق العطارة الأصيلة وأرقى معايير الجودة والتغليف الحديث. نختار كل صنف بعناية من أفضل المزارع والموردين لضمان نقاء الطعم وقوة الفائدة في كل برطمان.'],
  ['about_text_en', 'Hamama brings together timeless Egyptian herbalist heritage and modern luxury standards. Every jar is carefully sourced for purity, aroma, and freshness.'],
  ['address_ar', 'مصر — خدمة التوصيل لجميع المحافظات'],
  ['address_en', 'Egypt — Nationwide Delivery'],
];

const CATEGORIES = [
  { name_ar: 'توابل وبهارات', name_en: 'Spices & Blends', slug: 'spices', sort: 1, desc: 'أفخر التوابل الكاملة والمطحونة طازجة' },
  { name_ar: 'أعشاب ومشروبات', name_en: 'Herbs & Teas', slug: 'herbs-teas', sort: 2, desc: 'أعشاب طبيعية ومشروبات دافئة نقية' },
  { name_ar: 'زعفران ونوادر', name_en: 'Saffron & Rare', slug: 'saffron-rare', sort: 3, desc: 'نوادر العطارة الفاخرة' },
  { name_ar: 'مكسرات وبذور', name_en: 'Nuts & Seeds', slug: 'nuts-seeds', sort: 4, desc: 'مكسرات وبذور غنية بالقيمة الغذائية' },
  { name_ar: 'حبوب وبقوليات', name_en: 'Dry Goods & Grains', slug: 'dry-goods', sort: 5, desc: 'حبوب وبقوليات مختارة بعناية' },
  { name_ar: 'زيوت وعسل طبيعي', name_en: 'Oils & Honey', slug: 'oils-honey', sort: 6, desc: 'زيوت معصورة على البارد وعسل نقي' },
];

const SAMPLE_PRODUCTS = [
  {
    cat: 'saffron-rare',
    name_ar: 'زعفران سوبر نجين أصلي',
    name_en: 'Pure Super Negin Saffron',
    slug: 'super-negin-saffron',
    desc_ar: 'خيوط زعفران حمراء فاخرة ذات رائحة نفاذة ولون ذهبي غني، معبأة في برطمان زجاجي محكم لحفظ النكهة.',
    desc_en: 'Premium hand-picked red saffron threads with intense aroma and golden infusion.',
    featured: 1,
    variants: [
      { label: '1 جم', price: 140 },
      { label: '5 جم', price: 650 },
    ],
  },
  {
    cat: 'spices',
    name_ar: 'حبهان هندي فاخر جامبو',
    name_en: 'Jumbo Green Cardamom',
    slug: 'jumbo-green-cardamom',
    desc_ar: 'حبات هيل خضراء كاملة عالية الجودة، مثالية للقهوة العربية والطهي الفاخر.',
    desc_en: 'Whole aromatic green cardamom pods, ideal for coffee, tea, and fine cooking.',
    featured: 1,
    variants: [
      { label: '50 جم', price: 65 },
      { label: '100 جم', price: 120 },
      { label: '250 جم', price: 290 },
    ],
  },
  {
    cat: 'spices',
    name_ar: 'قرفة سيلاني أعواد فاخرة',
    name_en: 'Ceylon Cinnamon Sticks',
    slug: 'ceylon-cinnamon-sticks',
    desc_ar: 'أعواد قرفة سيلانية رقيقة حلوة المذاق وقوية العطر للمشروبات والحلويات.',
    desc_en: 'Delicate, sweet, and fragrant Ceylon cinnamon quills.',
    featured: 1,
    variants: [
      { label: '100 جم', price: 52 },
      { label: '250 جم', price: 125 },
      { label: '500 جم', price: 240 },
    ],
  },
  {
    cat: 'spices',
    name_ar: 'يانسون نجمي كامل',
    name_en: 'Whole Star Anise',
    slug: 'whole-star-anise',
    desc_ar: 'نجوم يانسون كاملة منتقاة تضفي عبقاً دافئاً وغنياً على الشاي واليخنات.',
    desc_en: 'Whole star-shaped pods delivering warm, licorice-sweet fragrance.',
    featured: 1,
    variants: [
      { label: '50 جم', price: 35 },
      { label: '100 جم', price: 65 },
    ],
  },
  {
    cat: 'herbs-teas',
    name_ar: 'بابونج طبيعي أزهار كاملة',
    name_en: 'Whole Chamomile Flowers',
    slug: 'whole-chamomile-flowers',
    desc_ar: 'أزهار بابونج مجففة بعناية لمشروب مسائي هادئ ومريح للأعصاب.',
    desc_en: 'Sun-dried whole chamomile blossoms for a soothing evening infusion.',
    featured: 1,
    variants: [
      { label: '50 جم', price: 25 },
      { label: '100 جم', price: 45 },
    ],
  },
  {
    cat: 'herbs-teas',
    name_ar: 'كركديه أسواني فاخر',
    name_en: 'Aswan Hibiscus Petals',
    slug: 'aswan-hibiscus',
    desc_ar: 'أوراق كركديه أسواني غنية باللون والانتعاش، مناسبة للمشروبات الساخنة والباردة.',
    desc_en: 'Vibrant crimson hibiscus petals sourced from Aswan.',
    featured: 1,
    variants: [
      { label: '100 جم', price: 32 },
      { label: '250 جم', price: 75 },
      { label: '500 جم', price: 145 },
    ],
  },
  {
    cat: 'spices',
    name_ar: 'قرنفل مسمار طبيعي',
    name_en: 'Whole Clove Buds',
    slug: 'whole-clove-buds',
    desc_ar: 'براعم قرنفل غنية بالزيوت العطرية، منتقاة بعناية لتعزيز النكهات.',
    desc_en: 'Aromatic whole clove buds rich in natural essential oils.',
    featured: 0,
    variants: [
      { label: '50 جم', price: 40 },
      { label: '100 جم', price: 75 },
    ],
  },
  {
    cat: 'nuts-seeds',
    name_ar: 'بذور الشيا العضوية',
    name_en: 'Organic Chia Seeds',
    slug: 'organic-chia-seeds',
    desc_ar: 'بذور شيا نقية غنية بالألياف وأوميجا 3 لروتين غذائي متوازن.',
    desc_en: 'Pure chia seeds packed with fiber and plant-based omega-3.',
    featured: 0,
    variants: [
      { label: '100 جم', price: 40 },
      { label: '250 جم', price: 95 },
    ],
  },
  {
    cat: 'nuts-seeds',
    name_ar: 'حبة البركة نقية',
    name_en: 'Black Seed (Nigella Sativa)',
    slug: 'black-seed',
    desc_ar: 'حبة البركة السوداء الطازجة ذات النكهة المميزة والفوائد الصحية العالية.',
    desc_en: 'Fresh, aromatic black seeds known for their culinary and wellness value.',
    featured: 0,
    variants: [
      { label: '100 جم', price: 30 },
      { label: '250 جم', price: 70 },
    ],
  },
  {
    cat: 'dry-goods',
    name_ar: 'عدس أصفر بلدي فاخر',
    name_en: 'Premium Yellow Lentils',
    slug: 'premium-yellow-lentils',
    desc_ar: 'عدس أصفر نظيف ومنقى حبة بحبة لقوام كريمي ومذاق بيتي أصيل.',
    desc_en: 'Triple-cleaned yellow lentils for smooth, hearty dishes.',
    featured: 0,
    variants: [
      { label: '500 جم', price: 35 },
      { label: '1 كجم', price: 68 },
    ],
  },
  {
    cat: 'oils-honey',
    name_ar: 'زيت زيتون بكر ممتاز',
    name_en: 'Extra Virgin Olive Oil',
    slug: 'extra-virgin-olive-oil',
    desc_ar: 'معصور على البارد من أجود ثمار الزيتون، بنكهة متوازنة ومثالية للسلطات.',
    desc_en: 'Cold-pressed extra virgin olive oil with delicate herbal notes.',
    featured: 1,
    variants: [
      { label: '250 مل', price: 130 },
      { label: '500 مل', price: 245 },
    ],
  },
  {
    cat: 'herbs-teas',
    name_ar: 'مورينجا أوراق طبيعية',
    name_en: 'Natural Moringa Leaves',
    slug: 'natural-moringa-leaves',
    desc_ar: 'أوراق مورينجا خضراء مجففة في الظل للحفاظ على العناصر الغذائية الكاملة.',
    desc_en: 'Shade-dried moringa leaves preserving peak nutritional value.',
    featured: 0,
    variants: [
      { label: '100 جم', price: 40 },
      { label: '250 جم', price: 90 },
    ],
  },
];

export async function runSeed(forceSampleProducts = false): Promise<void> {
  await initSchema();

  // 1. Seed default admin user if no users exist
  const usersCount = await db.execute('SELECT COUNT(*) as cnt FROM users');
  if (Number(usersCount.rows[0].cnt) === 0) {
    const email = (process.env.ADMIN_EMAIL || 'admin@hamama.eg').toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD || 'Hamama@2026';
    const hash = await bcrypt.hash(password, 10);
    await db.execute({
      sql: 'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      args: ['مالك حمامة', email, hash, 'admin'],
    });
    console.log(`Seeded admin user: ${email}`);
  }

  // 2. Seed store settings (INSERT OR IGNORE so owner edits are preserved)
  for (const [key, value] of DEFAULT_SETTINGS) {
    await db.execute({
      sql: 'INSERT OR IGNORE INTO store_settings (key, value) VALUES (?, ?)',
      args: [key, value],
    });
  }

  // 3. Seed categories if empty
  const catCount = await db.execute('SELECT COUNT(*) as cnt FROM categories');
  const slugToId = new Map<string, number>();
  if (Number(catCount.rows[0].cnt) === 0) {
    for (const c of CATEGORIES) {
      const ins = await db.execute({
        sql: 'INSERT INTO categories (name_ar, name_en, slug, description_ar, sort_order, is_active) VALUES (?, ?, ?, ?, ?, 1)',
        args: [c.name_ar, c.name_en, c.slug, c.desc, c.sort],
      });
      slugToId.set(c.slug, Number(ins.lastInsertRowid));
    }
    console.log(`Seeded ${CATEGORIES.length} categories`);
  } else {
    const existing = await db.execute('SELECT id, slug FROM categories');
    for (const r of existing.rows) slugToId.set(String(r.slug), Number(r.id));
  }

  // 4. Seed starter products if catalog is empty (so first visit looks rich and complete)
  const prodCount = await db.execute('SELECT COUNT(*) as cnt FROM products');
  if (Number(prodCount.rows[0].cnt) === 0 || forceSampleProducts) {
    let idx = 0;
    for (const p of SAMPLE_PRODUCTS) {
      idx++;
      const defaultImg =
        p.slug === 'extra-virgin-olive-oil' ? '/identity.jpg' : `/products/${p.slug}.jpg`;
      const exists = await db.execute({
        sql: 'SELECT id FROM products WHERE slug = ? LIMIT 1',
        args: [p.slug],
      });
      if (exists.rows.length > 0) continue;
      const catId = slugToId.get(p.cat) ?? null;
      const ins = await db.execute({
        sql: `INSERT INTO products (category_id, name_ar, name_en, slug, description_ar, description_en, image_url, is_featured, is_available, sort_order)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
        args: [catId, p.name_ar, p.name_en, p.slug, p.desc_ar, p.desc_en, defaultImg, p.featured, idx],
      });
      const productId = Number(ins.lastInsertRowid);
      for (let vIdx = 0; vIdx < p.variants.length; vIdx++) {
        const v = p.variants[vIdx];
        await db.execute({
          sql: `INSERT INTO product_variants (product_id, label, price, stock_qty, is_default, sort_order)
                VALUES (?, ?, ?, 50, ?, ?)`,
          args: [productId, v.label, v.price, vIdx === 0 ? 1 : 0, vIdx],
        });
      }
    }
    console.log(`Seeded ${SAMPLE_PRODUCTS.length} starter products`);
  }
}

// Allow running directly via `npm run seed`
const isMain = process.argv[1]?.includes('seed');
if (isMain) {
  runSeed()
    .then(() => {
      console.log('Database seed complete.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

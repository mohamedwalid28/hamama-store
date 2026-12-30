import { db } from '../db/client.js';
import { uniqueSlug } from './slug.js';

export interface CsvImportResult {
  totalRows: number;
  importedProducts: number;
  updatedProducts: number;
  skippedRows: number;
  errors: string[];
  warning?: string;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parsePrice(raw: string): number | null {
  if (!raw) return null;
  // Convert Arabic-Indic digits to Western digits
  const normalized = raw
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/,/g, '.')
    .replace(/[^\d.]/g, '');
  if (!normalized) return null;
  const num = Number.parseFloat(normalized);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

export async function importProductsFromCsv(csvText: string): Promise<CsvImportResult> {
  const cleanText = csvText.replace(/^\uFEFF/, '');
  const rawLines = cleanText.split(/\r?\n/).filter((l) => l.trim().length > 0);

  const result: CsvImportResult = {
    totalRows: Math.max(0, rawLines.length - 1),
    importedProducts: 0,
    updatedProducts: 0,
    skippedRows: 0,
    errors: [],
  };

  if (rawLines.length < 2) {
    result.errors.push('CSV file has no data rows.');
    return result;
  }

  // Detect corrupted ASCII '?' export
  const sample = rawLines.slice(1, 10).join(' ');
  const qCount = (sample.match(/\?/g) || []).length;
  if (qCount > 15) {
    result.warning =
      'Detected many "?" characters in the CSV. Please re-export from Excel as "CSV UTF-8 (Comma delimited)" so Arabic names are preserved.';
  }

  const headerCols = parseCsvLine(rawLines[0]).map((h) => h.toLowerCase());
  const hasNamedHeaders =
    headerCols.some((h) => h.includes('name') || h.includes('صنف') || h.includes('منتج') || h.includes('اسم'));

  let nameIdx = 0;
  let weightIdx = 1;
  let priceIdx = 2;
  let catIdx = -1;
  let descIdx = -1;
  let imgIdx = -1;

  if (hasNamedHeaders) {
    const findIdx = (patterns: string[]) =>
      headerCols.findIndex((h) => patterns.some((p) => h.includes(p)));
    const n = findIdx(['name_ar', 'name', 'صنف', 'منتج', 'اسم']);
    const w = findIdx(['weight', 'unit', 'size', 'وزن', 'كمية', 'كميه', 'حجم', 'عبوة']);
    const p = findIdx(['price', 'سعر']);
    const c = findIdx(['category', 'قسم', 'تصنيف', 'فئة']);
    const d = findIdx(['desc', 'وصف']);
    const im = findIdx(['image', 'img', 'photo', 'صورة', 'رابط']);
    if (n >= 0) nameIdx = n;
    if (w >= 0) weightIdx = w;
    if (p >= 0) priceIdx = p;
    catIdx = c;
    descIdx = d;
    imgIdx = im;
  }

  // Load existing slugs & categories
  const existingProducts = await db.execute('SELECT id, name_ar, slug FROM products');
  const nameToProductId = new Map<string, number>();
  const usedSlugs = new Set<string>();
  for (const row of existingProducts.rows) {
    nameToProductId.set(String(row.name_ar).trim(), Number(row.id));
    usedSlugs.add(String(row.slug));
  }

  const existingCats = await db.execute('SELECT id, name_ar, slug FROM categories');
  const catMap = new Map<string, number>();
  const usedCatSlugs = new Set<string>();
  for (const row of existingCats.rows) {
    catMap.set(String(row.name_ar).trim(), Number(row.id));
    usedCatSlugs.add(String(row.slug));
  }

  // Ensure default category exists for uncategorized CSV rows
  let defaultCatId = catMap.get('عطارة ومنتجات حمامة') ?? null;
  if (!defaultCatId) {
    const firstCat = existingCats.rows[0];
    if (firstCat) {
      defaultCatId = Number(firstCat.id);
    }
  }

  for (let i = 1; i < rawLines.length; i++) {
    const cols = parseCsvLine(rawLines[i]);
    const nameAr = (cols[nameIdx] || '').trim();
    if (!nameAr || /^\?+$/.test(nameAr.replace(/\s/g, ''))) {
      result.skippedRows++;
      continue;
    }

    const weightLabel = (cols[weightIdx] || '').trim() || '100 جم';
    const price = parsePrice(cols[priceIdx] || '');
    const catName = catIdx >= 0 ? (cols[catIdx] || '').trim() : '';
    const descAr = descIdx >= 0 ? (cols[descIdx] || '').trim() : '';
    const imageUrl = imgIdx >= 0 ? (cols[imgIdx] || '').trim() : '';

    let categoryId = defaultCatId;
    if (catName) {
      if (catMap.has(catName)) {
        categoryId = catMap.get(catName)!;
      } else {
        const catSlug = uniqueSlug(catName, usedCatSlugs);
        const insCat = await db.execute({
          sql: 'INSERT INTO categories (name_ar, name_en, slug, sort_order, is_active) VALUES (?, ?, ?, ?, 1)',
          args: [catName, '', catSlug, catMap.size + 1],
        });
        categoryId = Number(insCat.lastInsertRowid);
        catMap.set(catName, categoryId);
      }
    }

    let productId = nameToProductId.get(nameAr);
    if (!productId) {
      const slug = uniqueSlug(nameAr, usedSlugs);
      const insProd = await db.execute({
        sql: `INSERT INTO products (category_id, name_ar, name_en, slug, description_ar, image_url, is_available, is_featured, sort_order)
              VALUES (?, ?, '', ?, ?, ?, 1, 0, ?)`,
        args: [categoryId, nameAr, slug, descAr, imageUrl, i],
      });
      productId = Number(insProd.lastInsertRowid);
      nameToProductId.set(nameAr, productId);
      result.importedProducts++;
    } else {
      result.updatedProducts++;
      if (descAr || imageUrl) {
        await db.execute({
          sql: `UPDATE products SET
                  description_ar = CASE WHEN ? != '' THEN ? ELSE description_ar END,
                  image_url = CASE WHEN ? != '' THEN ? ELSE image_url END,
                  updated_at = datetime('now')
                WHERE id = ?`,
          args: [descAr, descAr, imageUrl, imageUrl, productId],
        });
      }
    }

    // Upsert variant by label
    const existingVar = await db.execute({
      sql: 'SELECT id FROM product_variants WHERE product_id = ? AND label = ? LIMIT 1',
      args: [productId, weightLabel],
    });
    if (existingVar.rows.length > 0) {
      await db.execute({
        sql: 'UPDATE product_variants SET price = ? WHERE id = ?',
        args: [price, Number(existingVar.rows[0].id)],
      });
    } else {
      const countVar = await db.execute({
        sql: 'SELECT COUNT(*) as cnt FROM product_variants WHERE product_id = ?',
        args: [productId],
      });
      const isDefault = Number(countVar.rows[0].cnt) === 0 ? 1 : 0;
      await db.execute({
        sql: `INSERT INTO product_variants (product_id, label, price, stock_qty, is_default, sort_order)
              VALUES (?, ?, ?, 50, ?, ?)`,
        args: [productId, weightLabel, price, isDefault, Number(countVar.rows[0].cnt)],
      });
    }
  }

  return result;
}

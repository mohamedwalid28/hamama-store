import { useState, type ChangeEvent } from 'react';
import { Upload, FileSpreadsheet, AlertTriangle, CheckCircle2, Download } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';

interface ImportResult {
  totalRows: number;
  importedProducts: number;
  updatedProducts: number;
  skippedRows: number;
  errors: string[];
  warning?: string;
}

export function AdminImportPage() {
  const { lang } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState('');

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await apiRequest<ImportResult>('/api/admin/import-csv', {
        method: 'POST',
        body: form,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed');
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  };

  const downloadTemplate = () => {
    const csv = '\uFEFFصنف,وزن,سعر,قسم\nحبهان هندي فاخر,100 جم,120,توابل وبهارات\nقرفة سيلاني,100 جم,52,توابل وبهارات\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hamama-products-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold text-ink">
          {lang === 'ar' ? 'استيراد المنتجات من CSV (UTF-8)' : 'Import Products (UTF-8 CSV)'}
        </h1>
        <button
          type="button"
          onClick={downloadTemplate}
          className="inline-flex items-center gap-2 border border-stone-line bg-canvas px-4 py-2 text-xs hover:border-gold"
        >
          <Download className="w-4 h-4" />
          <span>{lang === 'ar' ? 'تحميل نموذج CSV' : 'Download Template'}</span>
        </button>
      </div>

      <div className="bg-gold-soft/40 border border-gold/60 p-5 text-sm space-y-2">
        <p className="font-semibold text-emerald">
          {lang === 'ar' ? 'ملاحظة مهمة عند التصدير من Excel:' : 'Important tip for Excel exports:'}
        </p>
        <p className="text-muted text-xs leading-relaxed">
          {lang === 'ar'
            ? 'اختر دائماً "Save As → CSV UTF-8 (Comma delimited)" حتى لا تتحول الحروف العربية إلى علامات استفهام (???).'
            : 'Always export using "Save As → CSV UTF-8 (Comma delimited)" so Arabic product names stay intact.'}
        </p>
      </div>

      <label className="block bg-canvas border-2 border-dashed border-stone-line hover:border-emerald p-12 text-center cursor-pointer transition-colors space-y-3">
        <FileSpreadsheet className="w-12 h-12 text-gold mx-auto" />
        <p className="font-medium text-ink text-sm">
          {loading
            ? lang === 'ar'
              ? 'جاري الاستيراد...'
              : 'Importing...'
            : lang === 'ar'
              ? 'اضغط هنا لاختيار ملف CSV UTF-8'
              : 'Click to upload UTF-8 CSV file'}
        </p>
        <span className="inline-flex items-center gap-2 bg-emerald text-white px-5 py-2.5 text-xs">
          <Upload className="w-4 h-4" />
          <span>{lang === 'ar' ? 'اختيار الملف' : 'Choose File'}</span>
        </span>
        <input type="file" accept=".csv,text/csv" onChange={handleFile} className="hidden" />
      </label>

      {error && <div className="bg-danger/10 text-danger text-sm p-4">{error}</div>}

      {result && (
        <div className="bg-canvas border border-stone-line p-6 space-y-4">
          {result.warning && (
            <div className="bg-danger/10 border border-danger/30 text-danger text-xs p-3 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{result.warning}</span>
            </div>
          )}

          <div className="flex items-center gap-2 text-emerald font-semibold text-sm">
            <CheckCircle2 className="w-5 h-5" />
            <span>{lang === 'ar' ? 'اكتملت عملية الاستيراد' : 'Import complete'}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
            <div className="bg-alabaster p-3 border border-stone-line">
              <p className="text-muted">{lang === 'ar' ? 'الإجمالي' : 'Total Rows'}</p>
              <p className="text-xl font-bold text-ink">{result.totalRows}</p>
            </div>
            <div className="bg-alabaster p-3 border border-stone-line">
              <p className="text-muted">{lang === 'ar' ? 'جديد' : 'Imported'}</p>
              <p className="text-xl font-bold text-emerald">{result.importedProducts}</p>
            </div>
            <div className="bg-alabaster p-3 border border-stone-line">
              <p className="text-muted">{lang === 'ar' ? 'مُحدّث' : 'Updated'}</p>
              <p className="text-xl font-bold text-gold">{result.updatedProducts}</p>
            </div>
            <div className="bg-alabaster p-3 border border-stone-line">
              <p className="text-muted">{lang === 'ar' ? 'تم تخطيه' : 'Skipped'}</p>
              <p className="text-xl font-bold text-muted">{result.skippedRows}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

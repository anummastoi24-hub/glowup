import { useState } from 'react';
import { Check, Plus, Sparkles, Trash2 } from 'lucide-react';
import {
  filterProductsByCategory,
  SKINCARE_CATEGORIES,
  type SkincareCategory,
  type SkincareProduct,
} from '../utils/glowupUtils';
import { GlowupBrandMark } from './GlowupBrandMark';
import { ProductBottleGraphic } from './ProductBottleGraphic';

interface ProductsScreenProps {
  products: SkincareProduct[];
  onToggleAddedToRoutine: (product: SkincareProduct) => void;
  onDeleteProduct: (product: SkincareProduct) => void;
  onOpenAddProduct: () => void;
}

const FILTER_TABS: ('All' | SkincareCategory)[] = ['All', ...SKINCARE_CATEGORIES];

export function ProductsScreen({
  products,
  onToggleAddedToRoutine,
  onDeleteProduct,
  onOpenAddProduct,
}: ProductsScreenProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkincareCategory>('All');
  const filtered = filterProductsByCategory(products, selectedCategory);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-[32px] sm:text-4xl font-bold text-[#2D2226] tracking-tight leading-tight">
            My Products
          </h1>
          <p className="mt-1 text-sm text-[#736168]">Your little skincare collection</p>
        </div>
        <div className="lg:hidden pt-1">
          <GlowupBrandMark compact />
        </div>
      </div>

      {/* Cabinet Summary Card */}
      <section className="bg-white rounded-[22px] p-4 sm:p-5 border border-[#F4E7EA] shadow-[0_10px_28px_-14px_rgba(212,134,152,0.16)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-2xl bg-[#F8EAEF] text-[#D48698] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </span>
          <div>
            <p className="text-base font-bold text-[#2D2226] tabular-nums">
              {products.length} {products.length === 1 ? 'product' : 'products'}
            </p>
            <p className="text-xs text-[#736168]">in your glow cabinet</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenAddProduct}
          className="h-10 px-4 rounded-full bg-[#D48698] text-white text-xs font-semibold hover:bg-[#C67286] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Add</span>
        </button>
      </section>

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter products by category"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {FILTER_TABS.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(cat)}
              className={`h-10 px-4 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 border ${
                active
                  ? 'bg-[#D48698] text-white border-[#D48698] shadow-[0_6px_16px_-4px_rgba(212,134,152,0.45)]'
                  : 'bg-white text-[#6F5C63] border-[#EDE0E4] hover:border-[#D48698]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-[24px] border border-[#F4E7EA] p-8 text-center">
          <p className="text-sm text-[#736168]">
            No {selectedCategory === 'All' ? '' : `${selectedCategory.toLowerCase()} `}products in your cabinet yet.
          </p>
          <button
            type="button"
            onClick={onOpenAddProduct}
            className="mt-3 text-xs font-semibold text-[#A8586D] hover:text-[#A95F73] py-1.5 px-3"
          >
            + Add a product
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((product) => (
            <article
              key={product.id}
              className="bg-white rounded-[22px] border border-[#F4E7EA] shadow-[0_10px_28px_-14px_rgba(212,134,152,0.16)] overflow-hidden flex flex-col"
            >
              <div className="relative">
                <ProductBottleGraphic category={product.category} size="lg" />
                <span className="absolute top-3 left-3 bg-white/90 px-2.5 py-0.5 rounded-full text-[11px] font-medium text-[#6F5C63]">
                  {product.category}
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteProduct(product)}
                  aria-label={`Delete ${product.name}`}
                  className="absolute top-1.5 right-1.5 w-11 h-11 rounded-full bg-white/90 text-[#736168] hover:text-[#A8586D] flex items-center justify-center transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-[10.5px] font-semibold tracking-[0.12em] text-[#A8586D] uppercase truncate">
                    {product.brand}
                  </p>
                  <h2 className="mt-1 text-sm font-bold text-[#2D2226] leading-snug line-clamp-2">
                    {product.name}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleAddedToRoutine(product)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#736168] hover:text-[#A8586D] text-left py-1"
                >
                  {product.addedToRoutine ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#D48698] shrink-0" />
                      <span>Added to routine</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5 text-[#A8586D] shrink-0" />
                      <span>Add to routine</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={onOpenAddProduct}
        className="w-full h-12 rounded-full bg-[#D48698] text-white font-semibold text-sm shadow-[0_12px_26px_-6px_rgba(212,134,152,0.5)] hover:bg-[#C67286] active:scale-[0.99] transition-all inline-flex items-center justify-center gap-2"
      >
        <Plus className="w-4 h-4 stroke-[2.5]" />
        <span>Add New Product</span>
      </button>
    </div>
  );
}

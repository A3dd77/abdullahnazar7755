import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { useApp } from '../context/AppContext';
import { ShoppingCart, Plus, Minus, Lock, Eye, Check, AlertCircle } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  variant?: 'banner' | 'grid' | 'compact';
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, variant = 'grid' }) => {
  const { userRole, addToCart, setSelectedProduct, setCurrentPage, formatCurrency, addRecentlyViewed } = useApp();
  const minMoq = product.minOrderQuantity || 1;
  const [quantity, setQuantity] = useState(minMoq);
  const [moqWarning, setMoqWarning] = useState<string | null>(null);
  const [addedAnimation, setAddedAnimation] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Sync state if product changes
  useEffect(() => {
    setQuantity(product.minOrderQuantity || 1);
    setMoqWarning(null);
    setImageError(false);
  }, [product.id, product.minOrderQuantity]);

  const handleCardClick = () => {
    addRecentlyViewed(product);
    setSelectedProduct(product);
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMoqWarning(null);
    if (quantity < product.stock) {
      setQuantity((prev) => prev + 1);
    }
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (quantity <= minMoq) {
      setMoqWarning(`الحد الأدنى: ${minMoq} علب`);
      setTimeout(() => setMoqWarning(null), 3000);
      return;
    }
    setMoqWarning(null);
    setQuantity((prev) => prev - 1);
  };

  const handleQuantityInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const val = parseInt(e.target.value, 10);
    if (isNaN(val)) {
      setQuantity(minMoq);
      return;
    }
    if (val < minMoq) {
      setQuantity(val);
      setMoqWarning(`الحد الأدنى: ${minMoq} علب`);
    } else {
      setMoqWarning(null);
      setQuantity(Math.min(product.stock, val));
    }
  };

  const handleQuantityInputBlur = () => {
    if (quantity < minMoq) {
      setQuantity(minMoq);
      setMoqWarning(`الحد الأدنى: ${minMoq} علب`);
      setTimeout(() => setMoqWarning(null), 2500);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (userRole === 'visitor') {
      setCurrentPage('login');
      return;
    }
    if (quantity < minMoq) {
      setMoqWarning(`الحد الأدنى: ${minMoq} علب`);
      setQuantity(minMoq);
      return;
    }
    addToCart(product, quantity);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1400);
  };

  // Stock status logic
  const isOutOfStock = product.stock <= 0;
  const isLimitedStock = product.stock > 0 && product.stock <= 50;

  const isBanner = variant === 'banner';

  return (
    <article
      onClick={handleCardClick}
      onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); handleCardClick(); } }}
      role="button"
      tabIndex={0}
      aria-label={`عرض تفاصيل ${product.name}`}
      className={`group bg-white rounded-2xl border border-slate-200/90 hover:border-teal-600/70 shadow-2xs hover:shadow-lg transition-all duration-200 flex flex-col justify-between overflow-hidden cursor-pointer relative ${
        isBanner ? 'w-[185px] sm:w-[215px] shrink-0 snap-start' : 'w-full'
      }`}
      dir="rtl"
    >
      {/* Top Meta Bar */}
      <div className="p-2.5 sm:p-3 pb-1 flex items-center justify-between gap-1 z-10">
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/80 truncate max-w-[140px] inline-flex items-center gap-1.5">
          {product.brandImage && <img src={product.brandImage} alt="" className="w-5 h-5 rounded bg-white object-contain" loading="lazy" />}
          {product.brand || product.manufacturer}
        </span>

        {isOutOfStock ? (
          <span className="text-[9px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-full border border-slate-200">
            نفذ
          </span>
        ) : isLimitedStock ? (
          <span className="text-[9px] font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded-full border border-amber-200 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            محدود
          </span>
        ) : (
          <span className="text-[9px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            متوفر
          </span>
        )}
      </div>

      {/* Image Presentation */}
      <div className="relative w-full h-28 sm:h-32 bg-slate-50/80 flex items-center justify-center p-2.5 overflow-hidden">
        {!imageError && product.image ? (
          <img
            src={product.image}
            alt={product.name}
            onError={() => setImageError(true)}
            className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        ) : (
          /* Stylish Pharmaceutical Fallback graphic */
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-teal-50 to-sky-50 text-teal-700 rounded-xl p-2 border border-teal-100/70">
            <div className="w-10 h-10 rounded-xl bg-white shadow-2xs flex items-center justify-center border border-teal-200/70 mb-1">
              <svg className="w-6 h-6 text-teal-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                <path d="M10.5 20.5 3.5 13.5a4.95 4.95 0 1 1 7-7l7 7a4.95 4.95 0 0 1-7 7Z" />
                <path d="m8.5 8.5 7 7" />
              </svg>
            </div>
            <span className="text-[10px] font-bold text-slate-700 truncate max-w-full text-center">
              {product.form || 'مستحضر دوائي'}
            </span>
          </div>
        )}

        {/* Quick View Overlay */}
        <div className="absolute inset-0 bg-slate-900/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
          <span className="bg-white/95 text-slate-800 text-[11px] font-bold px-2.5 py-1 rounded-full shadow-md flex items-center gap-1">
            <Eye className="w-3 h-3 text-teal-700" />
            <span>عرض</span>
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-2.5 sm:p-3 pt-1 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-slate-900 text-xs sm:text-sm leading-snug group-hover:text-teal-800 transition-colors line-clamp-2 min-h-[32px]">
            {product.name}
          </h3>

          <p className="text-[11px] text-slate-400 font-mono mt-0.5 truncate" dir="ltr">
            {product.scientificName}
          </p>
          <button type="button" onClick={(event) => { event.stopPropagation(); handleCardClick(); }} className="mt-1 text-[10px] font-bold text-teal-700 underline underline-offset-2">عرض تفاصيل الصنف</button>

          <div className="mt-1.5 flex flex-wrap items-center gap-1 text-[10px]">
            <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-medium">
              {product.strength || product.form}
            </span>
            <span className="text-amber-800 font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200/60">
              الحد: {minMoq}
            </span>
          </div>
        </div>

        {/* Pricing & B2B Purchase Control */}
        <div className="mt-2.5 pt-2 border-t border-slate-100">
          {userRole === 'visitor' ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400 font-medium">سعر الجملة:</span>
                <span className="text-teal-700 font-bold flex items-center gap-0.5">
                  <Lock className="w-2.5 h-2.5" />
                  مغلق
                </span>
              </div>
              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full py-1.5 px-2 rounded-xl text-[11px] font-bold bg-teal-700 hover:bg-teal-800 text-white flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <span>دخول الصيدلية</span>
              </button>
            </div>
          ) : userRole === 'admin' ? (
            <div className="space-y-1">
              <div className="flex items-baseline justify-between">
                <span className="text-xs sm:text-sm font-black text-slate-900 font-mono">
                  {product.discountPrice != null && product.discountPrice > 0 && product.discountPrice < product.price ? (
                    <span className="flex flex-col items-end leading-tight">
                      <span className="text-[10px] font-bold text-red-600 line-through">{formatCurrency(product.price)}</span>
                      <span className="text-sm font-black text-emerald-700">{formatCurrency(product.discountPrice)}</span>
                    </span>
                  ) : formatCurrency(product.price)}
                </span>
                <span className="text-[9px] text-slate-400">/{product.unit}</span>
              </div>
              <div className="py-1 px-1.5 rounded-lg bg-indigo-50 border border-indigo-200/60 text-center text-[10px] font-bold text-indigo-900">
                عرض إدارة المستودع
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-baseline justify-between mb-1.5">
                <span className="text-xs sm:text-sm font-black text-slate-900 font-mono">
                  {product.discountPrice != null && product.discountPrice > 0 && product.discountPrice < product.price ? (
                    <span className="flex flex-col items-end leading-tight">
                      <span className="text-[10px] font-bold text-red-600 line-through">{formatCurrency(product.price)}</span>
                      <span className="text-sm font-black text-emerald-700">{formatCurrency(product.discountPrice)}</span>
                    </span>
                  ) : formatCurrency(product.price)}
                </span>
                <span className="text-[9px] text-slate-400">/{product.unit}</span>
              </div>

              {moqWarning && (
                <div className="mb-1.5 p-1 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-bold flex items-center gap-1">
                  <AlertCircle className="w-2.5 h-2.5 text-amber-600 shrink-0" />
                  <span>{moqWarning}</span>
                </div>
              )}

              <div className="flex items-center gap-1.5">
                {/* Stepper */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className={`flex items-center border rounded-lg overflow-hidden bg-slate-50 shrink-0 ${
                    quantity < minMoq ? 'border-amber-400 ring-1 ring-amber-300' : 'border-slate-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={handleDecrement}
                    className="w-6 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-200 cursor-pointer"
                    title={`إنقاص (الحد الأدنى ${minMoq})`}
                  >
                    <Minus className="w-2.5 h-2.5" />
                  </button>
                  <input
                    type="number"
                    min={minMoq}
                    max={product.stock}
                    value={quantity}
                    onChange={handleQuantityInputChange}
                    onBlur={handleQuantityInputBlur}
                    className="w-7 text-center text-[11px] font-bold text-slate-900 font-mono bg-transparent border-0 focus:outline-hidden p-0"
                  />
                  <button
                    type="button"
                    onClick={handleIncrement}
                    disabled={quantity >= product.stock}
                    className="w-6 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                    title="زيادة الكمية"
                  >
                    <Plus className="w-2.5 h-2.5" />
                  </button>
                </div>

                {/* Add Button */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    isOutOfStock
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      : addedAnimation
                      ? 'bg-emerald-600 text-white'
                      : 'bg-teal-700 hover:bg-teal-800 text-white shadow-2xs'
                  }`}
                >
                  {addedAnimation ? (
                    <>
                      <Check className="w-3 h-3" />
                      <span>تم ✓</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-3 h-3" />
                      <span>أضف</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

import { Product } from '../types';
import { MOCK_PRODUCTS } from '../data/mockData';

export interface ProductFilterOptions {
  category?: string;
  searchQuery?: string;
  manufacturer?: string;
  inStockOnly?: boolean;
  minPrice?: number;
  maxPrice?: number;
  hasBonus?: boolean;
  sortBy?: 'popular' | 'new' | 'price-asc' | 'price-desc' | 'name' | 'in_stock';
}

export const mockProductService = {
  async getProducts(products: Product[], options?: ProductFilterOptions): Promise<Product[]> {
    let result = [...products];

    if (!options) return result;

    // Category Filter
    if (options.category && options.category !== 'all') {
      result = result.filter((p) => p.category === options.category);
    }

    // Search Query (Supports Name, Scientific Name, Active Ingredient, Manufacturer, Barcode, Product Code)
    if (options.searchQuery && options.searchQuery.trim()) {
      const q = options.searchQuery.trim().toLowerCase();
      result = result.filter((p) => {
        return (
          p.name.toLowerCase().includes(q) ||
          p.scientificName.toLowerCase().includes(q) ||
          p.manufacturer.toLowerCase().includes(q) ||
          p.barcode.toLowerCase().includes(q) ||
          p.alAmeenCode.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q))
        );
      });
    }

    // Manufacturer Filter
    if (options.manufacturer && options.manufacturer !== 'all') {
      result = result.filter((p) => p.manufacturer === options.manufacturer);
    }

    // Availability Filter
    if (options.inStockOnly) {
      result = result.filter((p) => p.stock > 0);
    }

    // Price Range Filter
    if (options.minPrice !== undefined) {
      result = result.filter((p) => p.price >= options.minPrice!);
    }
    if (options.maxPrice !== undefined) {
      result = result.filter((p) => p.price <= options.maxPrice!);
    }

    // Bonus Filter
    if (options.hasBonus) {
      result = result.filter((p) => p.tags?.includes('wholesale_deal'));
    }

    // Sorting
    if (options.sortBy) {
      switch (options.sortBy) {
        case 'popular':
          result.sort((a, b) => ((b.tags?.includes('popular') ? 1 : 0) - (a.tags?.includes('popular') ? 1 : 0)));
          break;
        case 'new':
          result.sort((a, b) => ((b.tags?.includes('new') ? 1 : 0) - (a.tags?.includes('new') ? 1 : 0)));
          break;
        case 'price-asc':
          result.sort((a, b) => a.price - b.price);
          break;
        case 'price-desc':
          result.sort((a, b) => b.price - a.price);
          break;
        case 'name':
          result.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
          break;
        case 'in_stock':
          result.sort((a, b) => b.stock - a.stock);
          break;
        default:
          break;
      }
    }

    return result;
  },

  async getProductById(products: Product[], id: string): Promise<Product | undefined> {
    return products.find((p) => p.id === id);
  },
};

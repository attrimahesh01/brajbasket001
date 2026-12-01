import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Cookie,
  Coffee,
  Sparkles,
  SprayCan as Spray,
  Package,
  Milk,
  Flame,
  Shirt,
  UtensilsCrossed,
  Layers,
} from 'lucide-react';
import { ProductCategory } from '../types';

export const CategoryFilterBar: React.FC = () => {
  const {
    selectedCategory,
    setSelectedCategory,
    selectedSubcategory,
    setSelectedSubcategory,
    language,
  } = useApp();

  const primaryCategories = [
    { id: 'All', label: 'All Essentials', labelHi: 'सभी सामान' },
    { id: 'Packaged Food', label: 'Packaged Food', labelHi: 'पैकेटबंद खाद्य सामग्री' },
    { id: 'Daily-Use Items', label: 'Daily-Use Items', labelHi: 'दैनिक उपयोगी वस्तुएं' },
  ];

  const subcategoriesMap: Record<string, string[]> = {
    'Packaged Food': [
      'Biscuits & Cookies',
      'Snacks & Namkeen',
      'Instant Noodles & Ready-to-eat',
      'Breakfast Cereals',
      'Packaged Spices & Seasonings',
      'Packaged Pulses & Staples',
      'Packaged Cooking Oils & Ghee',
      'Tea, Coffee & Drink Mixes',
      'Packaged Dairy & Cold Chain',
      'Packaged Beverages & Juices',
    ],
    'Daily-Use Items': [
      'Soaps & Body Wash',
      'Toothpaste & Oral Care',
      'Shampoo & Hair Care',
      'Detergents & Fabric Care',
      'Dishwash & Kitchen Care',
      'Household Cleaning Essentials',
      'Packaged Paper & Tissues',
    ],
  };

  const currentSubcategories =
    selectedCategory === 'All'
      ? [
          'Biscuits & Cookies',
          'Snacks & Namkeen',
          'Instant Noodles & Ready-to-eat',
          'Packaged Dairy & Cold Chain',
          'Detergents & Fabric Care',
          'Soaps & Body Wash',
        ]
      : subcategoriesMap[selectedCategory] || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
      {/* Primary Category Selector */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {primaryCategories.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id);
                setSelectedSubcategory('All');
              }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/20'
                  : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
              }`}
            >
              {language === 'hi' ? cat.labelHi : cat.label}
            </button>
          );
        })}
      </div>

      {/* Subcategory Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-1 scrollbar-none text-xs">
        <button
          onClick={() => setSelectedSubcategory('All')}
          className={`px-3 py-1 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
            selectedSubcategory === 'All'
              ? 'bg-stone-800 text-white font-bold'
              : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
          }`}
        >
          {language === 'hi' ? 'सभी उपश्रेणियां' : 'All Subcategories'}
        </button>

        {currentSubcategories.map((sub) => {
          const isSubActive = selectedSubcategory === sub;
          return (
            <button
              key={sub}
              onClick={() => setSelectedSubcategory(sub)}
              className={`px-3 py-1 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isSubActive
                  ? 'bg-emerald-100 text-emerald-800 font-bold border border-emerald-300'
                  : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
              }`}
            >
              {sub}
            </button>
          );
        })}
      </div>
    </div>
  );
};

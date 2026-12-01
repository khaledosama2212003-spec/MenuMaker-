import { MenuData } from '../types/menu';
import logoNileGrill from '../assets/images/logo_nile_grill_1796134615298.jpg';
import foodMixedGrill from '../assets/images/food_mixed_grill_1796134613472.jpg';
import foodTagineBeef from '../assets/images/food_tagine_beef_1796134614244.jpg';
import foodHawawshi from '../assets/images/food_hawawshi_crispy_1796134614586.jpg';
import foodShawarma from '../assets/images/food_shawarma_wrap_1796134615702.jpg';
import foodDrinks from '../assets/images/food_egyptian_drinks_1796134615020.jpg';

export const DEFAULT_MENU: MenuData = {
  restaurantNameAr: 'مشويات النيل',
  restaurantNameEn: 'Nile Grill',
  phone: '01012345678',
  whatsappPhone: '01012345678',
  logo: logoNileGrill,
  theme: 'black-gold',
  categories: [
    {
      id: 'cat-grill',
      nameAr: 'مشويات',
      nameEn: 'Grill',
      items: [
        {
          id: 'item-mixed-grill',
          nameAr: 'طبق مشويات النيل المشكل',
          nameEn: 'Nile Mixed Grill Platter',
          descAr: 'كفتة مشوية على الفحم مع شيش طاووق وريش ضاني وطحينة وعيش بلدي طازج',
          descEn: 'Charcoal-grilled kofta skewers, marinated shish tawook, and lamb chops served with warm flatbread and tahini',
          price: 340,
          image: foodMixedGrill,
          isBestSeller: true,
          isEnhanced: true,
        },
      ],
    },
    {
      id: 'cat-casseroles',
      nameAr: 'طواجن',
      nameEn: 'Casseroles',
      items: [
        {
          id: 'item-beef-tagine',
          nameAr: 'طاجن لحمة بالبصل القاورما',
          nameEn: 'Slow-Cooked Beef & Onion Tagine',
          descAr: 'قطع لحم بقري طرية مطهوة في الفخار مع البصل المكرمل والتوابل المصرية',
          descEn: 'Tender beef braised in a traditional clay pot with caramelized pearl onions and rich house spices',
          price: 260,
          image: foodTagineBeef,
          isBestSeller: true,
          isEnhanced: true,
        },
      ],
    },
    {
      id: 'cat-sandwiches',
      nameAr: 'سندوتشات',
      nameEn: 'Sandwiches',
      items: [
        {
          id: 'item-hawawshi',
          nameAr: 'حواوشي بلدي مقرمش',
          nameEn: 'Crispy Spiced Hawawshi',
          descAr: 'عيش بلدي مقرمش محشو لحم مفروم متبل بالبهارات والكزبرة يقدم مع الطحينة والمخلل',
          descEn: 'Golden baked Egyptian pita stuffed with spiced minced beef and herbs, served with tahini and pickles',
          price: 110,
          image: foodHawawshi,
          isBestSeller: true,
          isEnhanced: true,
        },
        {
          id: 'item-shawarma',
          nameAr: 'سندوتش شاورما على الفحم',
          nameEn: 'Charcoal Shawarma Wrap',
          descAr: 'شرائح شاورما لحم أو فراخ مشوية في خبز محمص مع تومية وبطاطس مقرمشة',
          descEn: 'Sliced marinated beef or chicken wrapped in toasted bread with garlic toum sauce and crispy fries',
          price: 120,
          image: foodShawarma,
          isBestSeller: false,
          isEnhanced: true,
        },
      ],
    },
    {
      id: 'cat-drinks',
      nameAr: 'مشروبات',
      nameEn: 'Drinks',
      items: [
        {
          id: 'item-drinks',
          nameAr: 'كركديه مثلج وعصير مانجو فريش',
          nameEn: 'Iced Karkadeh & Fresh Mango',
          descAr: 'مشروبات مصرية منعشة محضرة يومياً من الكركديه الأسواني والمانجو الإسماعيلاوي',
          descEn: 'Chilled Aswan ruby hibiscus iced tea or fresh Ismailia mango juice garnished with mint',
          price: 55,
          image: foodDrinks,
          isBestSeller: false,
          isEnhanced: true,
        },
      ],
    },
  ],
};

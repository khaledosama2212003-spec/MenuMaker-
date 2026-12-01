import { MenuCategory, MenuTemplate, RestaurantTypeId, ThemeId } from '../types/menu';
import foodMixedGrill from '../assets/images/food_mixed_grill_1796134613472.jpg';
import foodTagineBeef from '../assets/images/food_tagine_beef_1796134614244.jpg';
import foodHawawshi from '../assets/images/food_hawawshi_crispy_1796134614586.jpg';
import foodShawarma from '../assets/images/food_shawarma_wrap_1796134615702.jpg';
import foodDrinks from '../assets/images/food_egyptian_drinks_1796134615020.jpg';

export interface RestaurantTypePreset {
  id: RestaurantTypeId;
  labelAr: string;
  labelEn: string;
  defaultTheme: ThemeId;
  defaultNameAr: string;
  defaultNameEn: string;
  categories: MenuCategory[];
}

function makeItem(
  id: string,
  nameAr: string,
  nameEn: string,
  descAr: string,
  descEn: string,
  price: number,
  isBestSeller: boolean,
  image = ''
) {
  return {
    id,
    nameAr,
    nameEn,
    descAr,
    descEn,
    price,
    image,
    isBestSeller,
    isEnhanced: !!image,
  };
}

export const RESTAURANT_TYPES: RestaurantTypePreset[] = [
  {
    id: 'restaurant',
    labelAr: 'مطعم',
    labelEn: 'Restaurant',
    defaultTheme: 'black-gold',
    defaultNameAr: 'مطعم النيل',
    defaultNameEn: 'Nile Restaurant',
    categories: [
      {
        id: 'cat-main',
        nameAr: 'الأطباق الرئيسية',
        nameEn: 'Main Dishes',
        items: [
          makeItem('i1', 'طبق مشويات النيل', 'Nile Mixed Grill', 'كفتة وشيش طاووق وريش على الفحم', 'Charcoal kofta, shish tawook & lamb chops', 340, true, foodMixedGrill),
          makeItem('i2', 'طاجن لحمة بالبصل', 'Beef & Onion Tagine', 'طاجن فخار بالبصل المكرمل والتوابل', 'Slow-cooked beef in clay pot with pearl onions', 260, true, foodTagineBeef),
        ],
      },
      {
        id: 'cat-sandwiches',
        nameAr: 'سندوتشات',
        nameEn: 'Sandwiches',
        items: [
          makeItem('i3', 'حواوشي بلدي مقرمش', 'Crispy Spiced Hawawshi', 'عيش بلدي مقرمش باللحم المتبل والطحينة', 'Golden spiced beef pita with tahini', 110, true, foodHawawshi),
        ],
      },
      {
        id: 'cat-drinks',
        nameAr: 'مشروبات',
        nameEn: 'Drinks',
        items: [
          makeItem('i4', 'كركديه ومانجو فريش', 'Iced Karkadeh & Mango', 'مشروبات مصرية طازجة ومثلجة', 'Chilled hibiscus tea & fresh mango juice', 55, false, foodDrinks),
        ],
      },
    ],
  },
  {
    id: 'cafe',
    labelAr: 'كافيه',
    labelEn: 'Cafe',
    defaultTheme: 'brown-beige',
    defaultNameAr: 'كافيه الزمالك',
    defaultNameEn: 'Zamalek Cafe',
    categories: [
      {
        id: 'cat-hot',
        nameAr: 'مشروبات ساخنة',
        nameEn: 'Hot Drinks',
        items: [
          makeItem('c1', 'سبانش لاتيه ساخن', 'Hot Spanish Latte', 'إسبريسو محمص طازج مع حليب مكثف', 'Fresh roasted espresso with condensed milk', 85, true),
          makeItem('c2', 'قهوة تركي بالبندق', 'Hazelnut Turkish Coffee', 'قهوة تركي أصلية على السبرتاية', 'Authentic slow-brewed hazelnut Turkish coffee', 50, false),
        ],
      },
      {
        id: 'cat-cold',
        nameAr: 'مشروبات باردة',
        nameEn: 'Cold Drinks',
        items: [
          makeItem('c3', 'آيس كراميل ماكياتو', 'Iced Caramel Macchiato', 'قهوة مثلجة مع صوص الكراميل', 'Chilled espresso over milk & caramel drizzle', 95, true, foodDrinks),
        ],
      },
      {
        id: 'cat-desserts',
        nameAr: 'حلويات',
        nameEn: 'Desserts',
        items: [
          makeItem('c4', 'تشيز كيك لوتس', 'Lotus Cheesecake', 'تشيز كيك كريمي بصوص اللوتس', 'Creamy cheesecake topped with lotus spread', 120, true),
        ],
      },
      {
        id: 'cat-breakfast',
        nameAr: 'فطار',
        nameEn: 'Breakfast',
        items: [
          makeItem('c5', 'كرواسون جبنة وتركي', 'Cheese & Turkey Croissant', 'كرواسون فرنسي مخبوز بالزبدة', 'Flaky butter croissant with smoked turkey & cheese', 90, false),
        ],
      },
    ],
  },
  {
    id: 'fast-food',
    labelAr: 'أكل سريع',
    labelEn: 'Fast Food',
    defaultTheme: 'red-black',
    defaultNameAr: 'فاست بايت',
    defaultNameEn: 'Fast Bite',
    categories: [
      {
        id: 'cat-meals',
        nameAr: 'وجبات الكومبو',
        nameEn: 'Combo Meals',
        items: [
          makeItem('ff1', 'بوكس كريسبي سوبر', 'Super Crispy Box', '3 قطع فراخ كريسبي مع بطاطس وبيبسي', '3 crispy chicken strips, fries & drink', 165, true, foodShawarma),
          makeItem('ff2', 'سماش دبل برجر', 'Double Smash Burger', 'لحم بقري مشوي مع جبنة شيدر وصوص خاص', 'Double beef patties, cheddar & house sauce', 180, true),
        ],
      },
      {
        id: 'cat-sides',
        nameAr: 'إضافات ومقبلات',
        nameEn: 'Sides & Fries',
        items: [
          makeItem('ff3', 'فرايز بالجبنة والهالبينو', 'Loaded Cheese Fries', 'بطاطس مقرمشة بصوص الشيدر السايح', 'Crispy fries topped with melted cheddar', 75, true),
        ],
      },
      {
        id: 'cat-drinks',
        nameAr: 'مشروبات',
        nameEn: 'Drinks',
        items: [
          makeItem('ff4', 'صودا مثلجة', 'Chilled Soda', 'مشروب غازي بارد', 'Ice cold soft drink', 35, false, foodDrinks),
        ],
      },
    ],
  },
  {
    id: 'grill',
    labelAr: 'مشويات',
    labelEn: 'Grill',
    defaultTheme: 'red-black',
    defaultNameAr: 'حاتي السلطان',
    defaultNameEn: 'El Sultan Grill',
    categories: [
      {
        id: 'cat-grill',
        nameAr: 'مشويات',
        nameEn: 'Grill',
        items: [
          makeItem('g1', 'مشويات مشكل على الفحم', 'Mixed Charcoal Grill', 'كفتة وكباب وريش ضاني مع الطحينة', 'Kofta, kebab & lamb chops with tahini', 360, true, foodMixedGrill),
          makeItem('g2', 'كيلو كفتة ضاني', '1 KG Lamb Kofta', 'كفتة مشوية على الفحم مع عيش بلدي', 'Charcoal grilled lamb kofta with warm pita', 520, true, foodMixedGrill),
        ],
      },
      {
        id: 'cat-casseroles',
        nameAr: 'طواجن',
        nameEn: 'Casseroles',
        items: [
          makeItem('g3', 'طاجن لحمة بالبصل', 'Beef & Onion Tagine', 'طاجن فخار بالبصل المكرمل', 'Slow-cooked clay pot beef & pearl onions', 260, true, foodTagineBeef),
        ],
      },
      {
        id: 'cat-sandwiches',
        nameAr: 'سندوتشات',
        nameEn: 'Sandwiches',
        items: [
          makeItem('g4', 'حواوشي حاتي', 'Hati Hawawshi', 'حواوشي بلدي بالبهارات المصرية', 'Spiced beef hawawshi on crispy pita', 110, false, foodHawawshi),
        ],
      },
      {
        id: 'cat-soups',
        nameAr: 'شوربة',
        nameEn: 'Soups',
        items: [
          makeItem('g5', 'شوربة لسان عصفور', 'Orzo Soup', 'شوربة لحمة ساخنة باللسان عصفور', 'Rich beef broth with toasted orzo', 45, false),
        ],
      },
    ],
  },
  {
    id: 'seafood',
    labelAr: 'أسماك',
    labelEn: 'Seafood',
    defaultTheme: 'blue-white',
    defaultNameAr: 'أسماك بحري',
    defaultNameEn: 'Bahary Seafood',
    categories: [
      {
        id: 'cat-grilled-fish',
        nameAr: 'أسماك مشوية',
        nameEn: 'Grilled Fish',
        items: [
          makeItem('s1', 'بوري مشوي ردة', 'Bran-Grilled Mullet', 'سمك بوري طازج مشوي بالتتبيلة الإسكندراني', 'Fresh mullet grilled Alexandrian style', 220, true),
          makeItem('s2', 'جمبري جامبو مشوي', 'Grilled Jumbo Shrimp', 'جمبري مشوي بالزبدة والثوم والليمون', 'Butter garlic lemon grilled jumbo shrimp', 420, true),
        ],
      },
      {
        id: 'cat-seafood-tagines',
        nameAr: 'طواجن سي فود',
        nameEn: 'Seafood Tagines',
        items: [
          makeItem('s3', 'طاجن سي فود بالكريمة', 'Creamy Seafood Tagine', 'جمبري وكاليماري وفيليه بصوص الكريمة', 'Shrimp, calamari & fillet in cream sauce', 350, true, foodTagineBeef),
        ],
      },
      {
        id: 'cat-salads',
        nameAr: 'سلطات وأرز',
        nameEn: 'Salads & Rice',
        items: [
          makeItem('s4', 'أرز صيادية إسكندراني', 'Sayadeya Fish Rice', 'أرز بني بالبصل المكرمل والبهارات', 'Caramelized onion spiced brown rice', 65, false),
        ],
      },
    ],
  },
  {
    id: 'pizza',
    labelAr: 'بيتزا',
    labelEn: 'Pizza',
    defaultTheme: 'red-black',
    defaultNameAr: 'نابولي بيتزا',
    defaultNameEn: 'Napoli Pizza',
    categories: [
      {
        id: 'cat-classic-pizza',
        nameAr: 'بيتزا كلاسيك',
        nameEn: 'Classic Pizza',
        items: [
          makeItem('p1', 'بيتزا مارجريتا', 'Margherita Pizza', 'صلصة طماطم إيطالي وموتزاريلا وريحان', 'San Marzano tomato, mozzarella & fresh basil', 160, true),
          makeItem('p2', 'بيتزا بيبروني', 'Pepperoni Pizza', 'بيبروني مدخن مع جبنة موتزاريلا ذائبة', 'Smoked beef pepperoni & double mozzarella', 210, true),
        ],
      },
      {
        id: 'cat-special-pizza',
        nameAr: 'بيتزا سبيشال',
        nameEn: 'Signature Pizza',
        items: [
          makeItem('p3', 'بيتزا تشيكن رانش', 'Chicken Ranch Pizza', 'فراخ مشوية مع صوص الرانش والذرة', 'Grilled chicken, ranch sauce & sweet corn', 230, true),
        ],
      },
    ],
  },
  {
    id: 'burger',
    labelAr: 'برجر',
    labelEn: 'Burger',
    defaultTheme: 'black-gold',
    defaultNameAr: 'سماش هاوس',
    defaultNameEn: 'Smash House',
    categories: [
      {
        id: 'cat-beef-burger',
        nameAr: 'بيف برجر',
        nameEn: 'Beef Burgers',
        items: [
          makeItem('b1', 'كلاسيك سماش برجر', 'Classic Smash Burger', 'قطعتين لحم أنجوس مع جبنة شيدر ومخلل', 'Double Angus beef smash with aged cheddar', 175, true),
          makeItem('b2', 'مشروم سويس برجر', 'Mushroom Swiss Burger', 'صوص مشروم كريمي وجبنة سويسرية', 'Creamy sauteed mushroom & Swiss cheese', 195, true),
        ],
      },
      {
        id: 'cat-chicken-burger',
        nameAr: 'تشيكن برجر',
        nameEn: 'Chicken Burgers',
        items: [
          makeItem('b3', 'كريسبي تشيكن بوفالو', 'Crispy Buffalo Chicken', 'صدور مقرمشة مع صوص البافلو الحار', 'Crispy chicken breast tossed in buffalo glaze', 165, true),
        ],
      },
    ],
  },
  {
    id: 'shawarma',
    labelAr: 'شاورما',
    labelEn: 'Shawarma',
    defaultTheme: 'red-black',
    defaultNameAr: 'شاورما الشام',
    defaultNameEn: 'Al Sham Shawarma',
    categories: [
      {
        id: 'cat-shawarma-wrap',
        nameAr: 'سندوتشات شاورما',
        nameEn: 'Shawarma Wraps',
        items: [
          makeItem('sh1', 'شاورما فراخ سوري', 'Syrian Chicken Shawarma', 'عيش صاج محمص مع تومية ومخلل خيار', 'Toasted saj bread with garlic toum & pickles', 95, true, foodShawarma),
          makeItem('sh2', 'شاورما لحمة بالطحينة', 'Beef Shawarma Wrap', 'شرائح لحم متبل مع بقدونس وطحينة', 'Spiced beef slices with parsley & tahini', 120, true, foodShawarma),
        ],
      },
      {
        id: 'cat-fattah',
        nameAr: 'فتة ووجبات',
        nameEn: 'Fattah & Plates',
        items: [
          makeItem('sh3', 'فتة شاورما ميكس', 'Mix Shawarma Fattah', 'أرز بسمتي وعيش محمص وتومية وشاورما', 'Basmati rice, crispy bread, toum & mix shawarma', 185, true, foodMixedGrill),
        ],
      },
    ],
  },
  {
    id: 'foul-taameya',
    labelAr: 'فول وطعمية',
    labelEn: 'Foul & Taameya',
    defaultTheme: 'green-white',
    defaultNameAr: 'أصالة الفطار المصري',
    defaultNameEn: 'Asala Egyptian Breakfast',
    categories: [
      {
        id: 'cat-foul',
        nameAr: 'أطباق الفول',
        nameEn: 'Foul Plates',
        items: [
          makeItem('ft1', 'فول بالزيت الحار والطحينة', 'Foul with Flaxseed Oil', 'فول مدمس بالسمن والزيت الحار والليمون', 'Slow-simmered fava beans with flaxseed oil & tahini', 35, true),
          makeItem('ft2', 'فول إسكندراني', 'Alexandrian Foul', 'فول بالطماطم والفلفل والتوابل', 'Foul cooked with tomatoes, peppers & cumin', 40, true),
        ],
      },
      {
        id: 'cat-taameya',
        nameAr: 'الطعمية والبطاطس',
        nameEn: 'Taameya & Sides',
        items: [
          makeItem('ft3', 'طعمية محشية بالسمسم', 'Stuffed Sesame Taameya', 'طعمية خضراء مقرمشة محشية هريسة وسمسم', 'Crispy green falafel stuffed with spicy herbs', 30, true),
        ],
      },
    ],
  },
  {
    id: 'sweets',
    labelAr: 'حلويات',
    labelEn: 'Sweets',
    defaultTheme: 'pink-white',
    defaultNameAr: 'حلو الشام ومصر',
    defaultNameEn: 'Helw El Sham Sweets',
    categories: [
      {
        id: 'cat-oriental',
        nameAr: 'حلويات شرقية',
        nameEn: 'Oriental Sweets',
        items: [
          makeItem('sw1', 'كنافة بالمانجو والقشطة', 'Mango Cream Kunafa', 'كنافة ذهبية مقرمشة مع مانجو إسماعيلاوي', 'Crispy golden kunafa layered with cream & fresh mango', 145, true),
          makeItem('sw2', 'بسبوسة بالسمن البلدي', 'Ghee Basbousa', 'بسبوسة مرملة بالمكسرات والسمن البلدي', 'Semolina basbousa soaked in syrup with nuts', 110, true),
        ],
      },
      {
        id: 'cat-waffles',
        nameAr: 'وافل وكريب',
        nameEn: 'Waffles & Crepes',
        items: [
          makeItem('sw3', 'وافل نوتيلا وفراولة', 'Nutella Strawberry Waffle', 'وافل ساخن مع شوكولاتة نوتيلا وفراولة', 'Warm Belgian waffle with Nutella & strawberries', 130, true),
        ],
      },
    ],
  },
  {
    id: 'juice',
    labelAr: 'عصائر',
    labelEn: 'Juice',
    defaultTheme: 'green-white',
    defaultNameAr: 'عصائر الفاكهة',
    defaultNameEn: 'Fresh Juice Bar',
    categories: [
      {
        id: 'cat-fresh-juice',
        nameAr: 'عصائر طازجة',
        nameEn: 'Fresh Juices',
        items: [
          makeItem('j1', 'مانجو إسماعيلاوي فريش', 'Fresh Ismailia Mango', 'عصير مانجو طبيعي 100% بدون سكر مضاف', '100% pure Ismailia mango juice', 60, true, foodDrinks),
          makeItem('j2', 'كركديه مثلج بالنعناع', 'Iced Mint Karkadeh', 'كركديه أسواني منعش بالثلج والنعناع', 'Chilled Aswan hibiscus tea with mint', 45, true, foodDrinks),
        ],
      },
      {
        id: 'cat-smoothies',
        nameAr: 'سموزي وكوكتيل',
        nameEn: 'Smoothies & Cocktails',
        items: [
          makeItem('j3', 'كوكتيل فواكه بالقشطة والعسل', 'Fruit Cocktail & Honey', 'طبقات فواكه طازجة مع قشطة وعسل نحل', 'Layered fresh fruits with cream & natural honey', 85, true),
        ],
      },
    ],
  },
  {
    id: 'bakery',
    labelAr: 'مخبوزات',
    labelEn: 'Bakery',
    defaultTheme: 'brown-beige',
    defaultNameAr: 'مخبز لابولانجري',
    defaultNameEn: 'Artisan Bakery',
    categories: [
      {
        id: 'cat-croissants',
        nameAr: 'مخبوزات فرنسية',
        nameEn: 'French Pastries',
        items: [
          makeItem('bk1', 'كرواسون زبدة طازج', 'Butter Croissant', 'كرواسون مورق مخبوز يومياً بالزبدة الطبيعية', 'Flaky butter croissant baked fresh every morning', 65, true),
          makeItem('bk2', 'دانش شوكولاتة وبندق', 'Chocolate Hazelnut Danish', 'عجينة مخبوزة محشوة نوتيلا وبندق محمص', 'Golden pastry filled with chocolate & roasted hazelnut', 80, true),
        ],
      },
      {
        id: 'cat-bread',
        nameAr: 'عيش توست وساوردو',
        nameEn: 'Artisan Bread',
        items: [
          makeItem('bk3', 'خبز ساوردو مخمر طبيعي', 'Country Sourdough Loaf', 'رغيف ساوردو مقرمش بتخمير 24 ساعة', '24-hour naturally fermented sourdough loaf', 110, true),
        ],
      },
    ],
  },
];

export const READY_TEMPLATES: MenuTemplate[] = [
  // 3 Restaurants
  {
    id: 'tpl-rest-nile',
    group: 'restaurants',
    nameAr: 'منيو النيل الملكي',
    nameEn: 'Royal Nile Dining',
    subtitleAr: 'تصميم أسود وذهبي للمطاعم الراقية والمشويات',
    subtitleEn: 'Black & Gold luxury dining & Egyptian grill layout',
    restaurantType: 'grill',
    theme: 'black-gold',
    categories: RESTAURANT_TYPES.find((t) => t.id === 'grill')!.categories,
  },
  {
    id: 'tpl-rest-bahary',
    group: 'restaurants',
    nameAr: 'منيو بحري للأسماك',
    nameEn: 'Mediterranean Seafood',
    subtitleAr: 'تصميم أزرق وأبيض لمطاعم الأسماك والمأكولات البحرية',
    subtitleEn: 'Blue & White fresh coastal seafood template',
    restaurantType: 'seafood',
    theme: 'blue-white',
    categories: RESTAURANT_TYPES.find((t) => t.id === 'seafood')!.categories,
  },
  {
    id: 'tpl-rest-asala',
    group: 'restaurants',
    nameAr: 'منيو الأصالة المصري',
    nameEn: 'Asala Egyptian Kitchen',
    subtitleAr: 'تصميم أخضر وأبيض مبهج لمطاعم الفطار والأكل البيتي',
    subtitleEn: 'Green & White authentic Egyptian kitchen menu',
    restaurantType: 'foul-taameya',
    theme: 'green-white',
    categories: RESTAURANT_TYPES.find((t) => t.id === 'foul-taameya')!.categories,
  },

  // 3 Cafes
  {
    id: 'tpl-cafe-roastery',
    group: 'cafes',
    nameAr: 'روستري إسبرسو بار',
    nameEn: 'Roastery Espresso Bar',
    subtitleAr: 'تصميم بني وبيج دافئ لمحامص القهوة والكافيهات',
    subtitleEn: 'Warm Brown & Beige specialty coffee bar menu',
    restaurantType: 'cafe',
    theme: 'brown-beige',
    categories: RESTAURANT_TYPES.find((t) => t.id === 'cafe')!.categories,
  },
  {
    id: 'tpl-cafe-night',
    group: 'cafes',
    nameAr: 'لاونج كافيه المسائي',
    nameEn: 'Noir Lounge Cafe',
    subtitleAr: 'تصميم أسود وذهبي فاخر للكافيهات واللاونج',
    subtitleEn: 'Black & Gold upscale evening lounge & desserts',
    restaurantType: 'cafe',
    theme: 'black-gold',
    categories: RESTAURANT_TYPES.find((t) => t.id === 'cafe')!.categories,
  },
  {
    id: 'tpl-cafe-garden',
    group: 'cafes',
    nameAr: 'جاردن ماتشا آند جوس',
    nameEn: 'Garden Matcha & Juice',
    subtitleAr: 'تصميم أخضر وأبيض منعش للعصائر والمشروبات الباردة',
    subtitleEn: 'Green & White botanical cafe & fresh drinks bar',
    restaurantType: 'juice',
    theme: 'green-white',
    categories: RESTAURANT_TYPES.find((t) => t.id === 'juice')!.categories,
  },

  // 3 Fast Food
  {
    id: 'tpl-ff-smash',
    group: 'fast-food',
    nameAr: 'سماش برجر فاير',
    nameEn: 'Fire Smash Burger',
    subtitleAr: 'تصميم أحمر وأسود ناري لمطاعم البرجر والوجبات السريعة',
    subtitleEn: 'Bold Red & Black burger & combo menu',
    restaurantType: 'burger',
    theme: 'red-black',
    categories: RESTAURANT_TYPES.find((t) => t.id === 'burger')!.categories,
  },
  {
    id: 'tpl-ff-shawarma',
    group: 'fast-food',
    nameAr: 'شاورما إكسبريس',
    nameEn: 'Shawarma Express',
    subtitleAr: 'تصميم سريع وواضح لمحلات الشاورما والسندوتشات',
    subtitleEn: 'High-contrast Red & Black shawarma & fattah menu',
    restaurantType: 'shawarma',
    theme: 'red-black',
    categories: RESTAURANT_TYPES.find((t) => t.id === 'shawarma')!.categories,
  },
  {
    id: 'tpl-ff-pizza',
    group: 'fast-food',
    nameAr: 'نابولي بيتزا هاوس',
    nameEn: 'Napoli Pizza House',
    subtitleAr: 'تصميم أسود وذهبي أنيق لمطاعم البيتزا الإيطالية',
    subtitleEn: 'Black & Gold artisan pizza & sides menu',
    restaurantType: 'pizza',
    theme: 'black-gold',
    categories: RESTAURANT_TYPES.find((t) => t.id === 'pizza')!.categories,
  },

  // 3 Sweets
  {
    id: 'tpl-sweets-pink',
    group: 'sweets',
    nameAr: 'بوتيك الحلويات والوافل',
    nameEn: 'Sweet Boutique & Waffles',
    subtitleAr: 'تصميم وردي وأبيض جذاب لمحلات الحلويات والآيس كريم',
    subtitleEn: 'Pink & White dessert boutique & waffle menu',
    restaurantType: 'sweets',
    theme: 'pink-white',
    categories: RESTAURANT_TYPES.find((t) => t.id === 'sweets')!.categories,
  },
  {
    id: 'tpl-sweets-oriental',
    group: 'sweets',
    nameAr: 'قصر الكنافة الشرقي',
    nameEn: 'Royal Oriental Kunafa',
    subtitleAr: 'تصميم أسود وذهبي فاخر للحلويات الشرقية والكنافة',
    subtitleEn: 'Black & Gold luxury oriental pastry menu',
    restaurantType: 'sweets',
    theme: 'black-gold',
    categories: RESTAURANT_TYPES.find((t) => t.id === 'sweets')!.categories,
  },
  {
    id: 'tpl-sweets-bakery',
    group: 'sweets',
    nameAr: 'مخبز الكرواسون والدانش',
    nameEn: 'Artisan Croissant Bakery',
    subtitleAr: 'تصميم بني وبيج دافئ للمخابز والحلويات الفرنسية',
    subtitleEn: 'Brown & Beige French bakery & pastry menu',
    restaurantType: 'bakery',
    theme: 'brown-beige',
    categories: RESTAURANT_TYPES.find((t) => t.id === 'bakery')!.categories,
  },
];

export function getPresetByType(typeId: RestaurantTypeId): RestaurantTypePreset {
  return RESTAURANT_TYPES.find((t) => t.id === typeId) || RESTAURANT_TYPES[0];
}

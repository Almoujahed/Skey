const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('skey_commerce.db');

function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Categories with Arabic names
const categories = [
  { id: 'cat-veg-fruits', name: 'Vegetables & Fruits', nameAr: 'خضروات وفواكه', slug: 'vegetables-fruits', icon: '🥬' },
  { id: 'cat-dairy-bf', name: 'Dairy & Breakfast', nameAr: 'ألبان وإفطار', slug: 'dairy-breakfast', icon: '🥛' },
  { id: 'cat-munchies', name: 'Munchies', nameAr: 'وجبات خفيفة', slug: 'munchies', icon: '🍿' },
  { id: 'cat-cold-drinks', name: 'Cold Drinks & Juices', nameAr: 'مشروبات باردة وعصائر', slug: 'cold-drinks-juices', icon: '🧃' },
  { id: 'cat-instant', name: 'Instant & Frozen Food', nameAr: 'طعام فوري ومجمد', slug: 'instant-frozen', icon: '🍕' },
  { id: 'cat-tea-coffee', name: 'Tea, Coffee & Milk Drinks', nameAr: 'شاي وقهوة ومشروبات حليب', slug: 'tea-coffee', icon: '☕' },
  { id: 'cat-bakery', name: 'Bakery & Biscuits', nameAr: 'مخبوزات وبسكويت', slug: 'bakery-biscuits', icon: '🍞' },
  { id: 'cat-sweet', name: 'Sweet Tooth', nameAr: 'حلويات', slug: 'sweet-tooth', icon: '🍫' },
  { id: 'cat-atta-rice', name: 'Atta, Rice & Dal', nameAr: 'دقيق وأرز وعدس', slug: 'atta-rice-dal', icon: '🌾' },
  { id: 'cat-dry-fruits', name: 'Dry Fruits, Masala & Oil', nameAr: 'مكسرات وبهارات وزيوت', slug: 'dry-fruits-masala', icon: '🌶️' },
  { id: 'cat-sauces', name: 'Sauces & Spreads', nameAr: 'صلصات و spreads', slug: 'sauces-spreads', icon: '🥫' },
  { id: 'cat-meat', name: 'Chicken, Meat & Fish', nameAr: 'دجاج ولحوم وسمك', slug: 'meat-fish', icon: '🍗' },
  { id: 'cat-organic', name: 'Organic & Premium', nameAr: 'عضوي وفاخر', slug: 'organic-premium', icon: '🌿' },
  { id: 'cat-baby', name: 'Baby Care', nameAr: 'عناية بالأطفال', slug: 'baby-care', icon: '🍼' },
  { id: 'cat-pharma', name: 'Pharma & Wellness', nameAr: 'صحة وعافية', slug: 'pharma-wellness', icon: '💊' },
  { id: 'cat-cleaning', name: 'Cleaning Essentials', nameAr: 'مواد تنظيف', slug: 'cleaning', icon: '🧹' },
  { id: 'cat-personal', name: 'Personal Care', nameAr: 'عناية شخصية', slug: 'personal-care', icon: '🧴' },
  { id: 'cat-pet', name: 'Pet Care', nameAr: 'عناية بالحيوانات', slug: 'pet-care', icon: '🐾' },
  { id: 'cat-beauty', name: 'Beauty & Cosmetics', nameAr: 'جمال وتجميل', slug: 'beauty', icon: '💄' },
  { id: 'cat-kitchen', name: 'Kitchen & Dining', nameAr: 'مطبخ وسفرة', slug: 'kitchen-dining', icon: '🍽️' },
  { id: 'cat-fashion', name: 'Fashion & Accessories', nameAr: 'أزياء وإكسسوارات', slug: 'fashion', icon: '👗' },
  { id: 'cat-electronics', name: 'Electronics & Electricals', nameAr: 'إلكترونيات وكهربائيات', slug: 'electronics', icon: '🔌' },
  { id: 'cat-stationery', name: 'Stationery Needs', nameAr: 'قرطاسية', slug: 'stationery', icon: '✏️' },
  { id: 'cat-books', name: 'Books', nameAr: 'كتب', slug: 'books', icon: '📚' },
  { id: 'cat-toys', name: 'Toys & Games', nameAr: 'ألعاب وألعاب لوحية', slug: 'toys-games', icon: '🎮' },
  { id: 'cat-gifts', name: 'Gift Cards, Printing & Seasonal', nameAr: 'بطاقات الهدايا والطباعة والهدايا الموسمية', slug: 'gifts-cards', icon: '🎁' },
];

// Products for each category
const products = [
  // Vegetables & Fruits
  { sku: 'VF-001', name: 'تفاح أحمر فاخر', slug: 'red-apple-premium', basePrice: 14.99, salePrice: 18.99, unit: 'كجم', categoryId: 'cat-veg-fruits', isFeatured: true, isNew: true },
  { sku: 'VF-002', name: 'موز كافنديش', slug: 'banana-cavendish', basePrice: 9.50, salePrice: 11.00, unit: 'كجم', categoryId: 'cat-veg-fruits', isFeatured: true, isNew: false },
  { sku: 'VF-003', name: 'طماطم كرزية', slug: 'cherry-tomato', basePrice: 7.99, salePrice: 9.50, unit: '500غ', categoryId: 'cat-veg-fruits', isFeatured: false, isNew: true },
  { sku: 'VF-004', name: 'خيار إنجليزي', slug: 'english-cucumber', basePrice: 5.50, salePrice: 6.50, unit: 'كجم', categoryId: 'cat-veg-fruits', isFeatured: false, isNew: false },
  { sku: 'VF-005', name: 'بطيخ أحمر', slug: 'watermelon', basePrice: 19.99, salePrice: 24.99, unit: 'قطعة', categoryId: 'cat-veg-fruits', isFeatured: true, isNew: false },
  { sku: 'VF-006', name: 'عنب أحمر بدون بذور', slug: 'seedless-red-grapes', basePrice: 24.99, salePrice: 29.99, unit: '500غ', categoryId: 'cat-veg-fruits', isFeatured: true, isNew: true },
  { sku: 'VF-007', name: 'جزر طازج', slug: 'fresh-carrots', basePrice: 4.99, salePrice: 5.99, unit: 'كجم', categoryId: 'cat-veg-fruits', isFeatured: false, isNew: false },
  { sku: 'VF-008', name: 'بصل أحمر', slug: 'red-onion', basePrice: 3.99, salePrice: 4.99, unit: 'كجم', categoryId: 'cat-veg-fruits', isFeatured: false, isNew: false },
  
  // Dairy & Breakfast
  { sku: 'DB-001', name: 'حليب كامل الدسم', slug: 'whole-milk-1l', basePrice: 10.99, salePrice: 12.99, unit: 'لتر', categoryId: 'cat-dairy-bf', isFeatured: true, isNew: false },
  { sku: 'DB-002', name: 'لبن طازج', slug: 'fresh-yogurt', basePrice: 5.99, salePrice: 7.50, unit: '500غ', categoryId: 'cat-dairy-bf', isFeatured: true, isNew: true },
  { sku: 'DB-003', name: 'جبنة فيتا', slug: 'feta-cheese', basePrice: 18.99, salePrice: 22.99, unit: '250غ', categoryId: 'cat-dairy-bf', isFeatured: false, isNew: false },
  { sku: 'DB-004', name: 'زبدة طبيعية', slug: 'natural-butter', basePrice: 14.99, salePrice: 17.99, unit: '200غ', categoryId: 'cat-dairy-bf', isFeatured: false, isNew: false },
  { sku: 'DB-005', name: 'بيض طازج', slug: 'fresh-eggs', basePrice: 12.99, salePrice: 15.99, unit: '30 حبة', categoryId: 'cat-dairy-bf', isFeatured: true, isNew: false },
  { sku: 'DB-006', name: 'كورن فليكس', slug: 'corn-flakes', basePrice: 19.99, salePrice: 24.99, unit: '500غ', categoryId: 'cat-dairy-bf', isFeatured: true, isNew: true },
  { sku: 'DB-007', name: 'عسل نحل طبيعي', slug: 'natural-honey', basePrice: 49.99, salePrice: 59.99, unit: '500غ', categoryId: 'cat-dairy-bf', isFeatured: false, isNew: false },
  { sku: 'DB-008', name: 'مربى فراولة', slug: 'strawberry-jam', basePrice: 15.99, salePrice: 18.99, unit: '400غ', categoryId: 'cat-dairy-bf', isFeatured: false, isNew: false },
  
  // Munchies
  { sku: 'MN-001', name: 'شيبس ليز', slug: 'lays-chips', basePrice: 5.99, salePrice: 7.50, unit: 'كيس', categoryId: 'cat-munchies', isFeatured: true, isNew: false },
  { sku: 'MN-002', name: 'شوكولاتة سنيكرز', slug: 'snickers', basePrice: 3.50, salePrice: 4.50, unit: 'قطعة', categoryId: 'cat-munchies', isFeatured: true, isNew: false },
  { sku: 'MN-003', name: 'بسكويت أوريو', slug: 'oreo-biscuits', basePrice: 8.99, salePrice: 10.99, unit: 'علبة', categoryId: 'cat-munchies', isFeatured: true, isNew: true },
  { sku: 'MN-004', name: 'فشار ميكروويف', slug: 'microwave-popcorn', basePrice: 6.99, salePrice: 8.99, unit: '3 أكياس', categoryId: 'cat-munchies', isFeatured: false, isNew: false },
  { sku: 'MN-005', name: 'مكسرات مشكلة', slug: 'mixed-nuts', basePrice: 34.99, salePrice: 42.99, unit: '250غ', categoryId: 'cat-munchies', isFeatured: false, isNew: true },
  { sku: 'MN-006', name: 'شوكولاتة فيرو روشيه', slug: 'ferrero-rocher', basePrice: 29.99, salePrice: 35.99, unit: '16 قطعة', categoryId: 'cat-munchies', isFeatured: true, isNew: false },
  { sku: 'MN-007', name: 'بسكويت شاي', slug: 'tea-biscuits', basePrice: 4.99, salePrice: 5.99, unit: 'علبة', categoryId: 'cat-munchies', isFeatured: false, isNew: false },
  { sku: 'MN-008', name: 'كيك شوكولاتة', slug: 'chocolate-cake', basePrice: 12.99, salePrice: 15.99, unit: 'قطعة', categoryId: 'cat-munchies', isFeatured: false, isNew: false },
  
  // Cold Drinks & Juices
  { sku: 'CD-001', name: 'كوكاكولا', slug: 'coca-cola', basePrice: 3.99, salePrice: 4.99, unit: 'علبة', categoryId: 'cat-cold-drinks', isFeatured: true, isNew: false },
  { sku: 'CD-002', name: 'عصير برتقال طازج', slug: 'fresh-orange-juice', basePrice: 8.99, salePrice: 10.99, unit: 'لتر', categoryId: 'cat-cold-drinks', isFeatured: true, isNew: true },
  { sku: 'CD-003', name: 'ماء معدني', slug: 'mineral-water', basePrice: 1.99, salePrice: 2.50, unit: '600مل', categoryId: 'cat-cold-drinks', isFeatured: false, isNew: false },
  { sku: 'CD-004', name: 'سفن أب', slug: 'seven-up', basePrice: 3.99, salePrice: 4.99, unit: 'علبة', categoryId: 'cat-cold-drinks', isFeatured: false, isNew: false },
  { sku: 'CD-005', name: 'عصير مانجو', slug: 'mango-juice', basePrice: 7.99, salePrice: 9.99, unit: 'لتر', categoryId: 'cat-cold-drinks', isFeatured: true, isNew: false },
  { sku: 'CD-006', name: 'مشروب طاقة ريد بول', slug: 'red-bull', basePrice: 12.99, salePrice: 15.99, unit: 'علبة', categoryId: 'cat-cold-drinks', isFeatured: false, isNew: true },
  { sku: 'CD-007', name: 'عصير تفاح', slug: 'apple-juice', basePrice: 7.99, salePrice: 9.50, unit: 'لتر', categoryId: 'cat-cold-drinks', isFeatured: false, isNew: false },
  { sku: 'CD-008', name: 'مشروب غازي برتقال', slug: 'orange-soda', basePrice: 3.50, salePrice: 4.50, unit: 'علبة', categoryId: 'cat-cold-drinks', isFeatured: false, isNew: false },
  
  // Instant & Frozen Food
  { sku: 'IF-001', name: 'نودلز اندومي', slug: 'indomie-noodles', basePrice: 2.99, salePrice: 3.99, unit: 'كيس', categoryId: 'cat-instant', isFeatured: true, isNew: false },
  { sku: 'IF-002', name: 'بيتزا مجمدة', slug: 'frozen-pizza', basePrice: 24.99, salePrice: 29.99, unit: 'قطعة', categoryId: 'cat-instant', isFeatured: true, isNew: true },
  { sku: 'IF-003', name: 'سمبوسك جبنة', slug: 'cheese-samosa', basePrice: 14.99, salePrice: 17.99, unit: '20 قطعة', categoryId: 'cat-instant', isFeatured: false, isNew: false },
  { sku: 'IF-004', name: 'دجاج ناجتس', slug: 'chicken-nuggets', basePrice: 19.99, salePrice: 24.99, unit: '500غ', categoryId: 'cat-instant', isFeatured: false, isNew: false },
  { sku: 'IF-005', name: 'شوربة سريعة', slug: 'instant-soup', basePrice: 4.99, salePrice: 5.99, unit: 'كيس', categoryId: 'cat-instant', isFeatured: false, isNew: true },
  { sku: 'IF-006', name: 'بطاطس مقلية مجمدة', slug: 'frozen-fries', basePrice: 12.99, salePrice: 15.99, unit: '1كجم', categoryId: 'cat-instant', isFeatured: true, isNew: false },
  { sku: 'IF-007', name: 'معكرونة سريعة', slug: 'instant-pasta', basePrice: 6.99, salePrice: 8.50, unit: 'علبة', categoryId: 'cat-instant', isFeatured: false, isNew: false },
  { sku: 'IF-008', name: 'فطائر مجمدة', slug: 'frozen-pastries', basePrice: 16.99, salePrice: 19.99, unit: '6 قطع', categoryId: 'cat-instant', isFeatured: false, isNew: false },
  
  // Tea, Coffee & Milk Drinks
  { sku: 'TC-001', name: 'شاي أحمر ليبتون', slug: 'lipton-tea', basePrice: 12.99, salePrice: 15.99, unit: '100 كيس', categoryId: 'cat-tea-coffee', isFeatured: true, isNew: false },
  { sku: 'TC-002', name: 'قهوة عربية', slug: 'arabic-coffee', basePrice: 24.99, salePrice: 29.99, unit: '250غ', categoryId: 'cat-tea-coffee', isFeatured: true, isNew: true },
  { sku: 'TC-003', name: 'نسكافيه كلاسيك', slug: 'nescafe-classic', basePrice: 29.99, salePrice: 34.99, unit: '200غ', categoryId: 'cat-tea-coffee', isFeatured: true, isNew: false },
  { sku: 'TC-004', name: 'كابتشينو سريع', slug: 'instant-cappuccino', basePrice: 19.99, salePrice: 24.99, unit: '10 أكياس', categoryId: 'cat-tea-coffee', isFeatured: false, isNew: false },
  { sku: 'TC-005', name: 'قهوة تركية', slug: 'turkish-coffee', basePrice: 19.99, salePrice: 24.99, unit: '250غ', categoryId: 'cat-tea-coffee', isFeatured: false, isNew: true },
  { sku: 'TC-006', name: 'شاي أخضر', slug: 'green-tea', basePrice: 14.99, salePrice: 17.99, unit: '50 كيس', categoryId: 'cat-tea-coffee', isFeatured: false, isNew: false },
  { sku: 'TC-007', name: 'حليب بنكهة الشوكولاتة', slug: 'chocolate-milk', basePrice: 3.99, salePrice: 4.99, unit: '200مل', categoryId: 'cat-tea-coffee', isFeatured: false, isNew: false },
  { sku: 'TC-008', name: 'قهوة أمريكية', slug: 'american-coffee', basePrice: 34.99, salePrice: 39.99, unit: '500غ', categoryId: 'cat-tea-coffee', isFeatured: false, isNew: false },
  
  // Bakery & Biscuits
  { sku: 'BB-001', name: 'خبز أبيض طازج', slug: 'fresh-white-bread', basePrice: 3.99, salePrice: 4.99, unit: 'رغيف', categoryId: 'cat-bakery', isFeatured: true, isNew: false },
  { sku: 'BB-002', name: 'كرواسان زبدة', slug: 'butter-croissant', basePrice: 5.99, salePrice: 7.50, unit: 'قطعة', categoryId: 'cat-bakery', isFeatured: true, isNew: true },
  { sku: 'BB-003', name: 'بسكويت بالشوكولاتة', slug: 'chocolate-chip-cookies', basePrice: 9.99, salePrice: 11.99, unit: 'علبة', categoryId: 'cat-bakery', isFeatured: false, isNew: false },
  { sku: 'BB-004', name: 'كعك إنجليزي', slug: 'english-muffins', basePrice: 8.99, salePrice: 10.99, unit: '6 قطع', categoryId: 'cat-bakery', isFeatured: false, isNew: false },
  { sku: 'BB-005', name: 'دوناتس', slug: 'donuts', basePrice: 4.99, salePrice: 5.99, unit: 'قطعة', categoryId: 'cat-bakery', isFeatured: true, isNew: false },
  { sku: 'BB-006', name: 'خبز برجر', slug: 'burger-buns', basePrice: 6.99, salePrice: 8.50, unit: '4 قطع', categoryId: 'cat-bakery', isFeatured: false, isNew: false },
  { sku: 'BB-007', name: 'بسكويت سادة', slug: 'plain-biscuits', basePrice: 5.99, salePrice: 6.99, unit: 'علبة', categoryId: 'cat-bakery', isFeatured: false, isNew: false },
  { sku: 'BB-008', name: 'كيك فانيليا', slug: 'vanilla-cake', basePrice: 19.99, salePrice: 24.99, unit: 'قطعة', categoryId: 'cat-bakery', isFeatured: false, isNew: true },
  
  // Sweet Tooth
  { sku: 'ST-001', name: 'حلوى جيلي', slug: 'jelly-candy', basePrice: 7.99, salePrice: 9.99, unit: 'علبة', categoryId: 'cat-sweet', isFeatured: true, isNew: false },
  { sku: 'ST-002', name: 'كندر بوينو', slug: 'kinder-bueno', basePrice: 4.99, salePrice: 5.99, unit: 'قطعة', categoryId: 'cat-sweet', isFeatured: true, isNew: true },
  { sku: 'ST-003', name: 'مارس شوكولاتة', slug: 'mars-chocolate', basePrice: 3.99, salePrice: 4.99, unit: 'قطعة', categoryId: 'cat-sweet', isFeatured: false, isNew: false },
  { sku: 'ST-004', name: 'آيس كريم فانيليا', slug: 'vanilla-ice-cream', basePrice: 14.99, salePrice: 17.99, unit: '1لتر', categoryId: 'cat-sweet', isFeatured: true, isNew: false },
  { sku: 'ST-005', name: 'حلوى مارشميلو', slug: 'marshmallow', basePrice: 9.99, salePrice: 11.99, unit: '200غ', categoryId: 'cat-sweet', isFeatured: false, isNew: false },
  { sku: 'ST-006', name: 'بودينغ شوكولاتة', slug: 'chocolate-pudding', basePrice: 6.99, salePrice: 8.50, unit: '4 أكواب', categoryId: 'cat-sweet', isFeatured: false, isNew: true },
  { sku: 'ST-007', name: 'كاندي مصاصات', slug: 'lollipops', basePrice: 5.99, salePrice: 6.99, unit: '10 قطع', categoryId: 'cat-sweet', isFeatured: false, isNew: false },
  { sku: 'ST-008', name: 'تشوكليت تشيبس', slug: 'chocolate-chips', basePrice: 11.99, salePrice: 13.99, unit: '300غ', categoryId: 'cat-sweet', isFeatured: false, isNew: false },
  
  // Atta, Rice & Dal
  { sku: 'AR-001', name: 'أرز بسمتي', slug: 'basmati-rice', basePrice: 24.99, salePrice: 29.99, unit: '5كجم', categoryId: 'cat-atta-rice', isFeatured: true, isNew: false },
  { sku: 'AR-002', name: 'دقيق أبيض', slug: 'white-flour', basePrice: 8.99, salePrice: 10.99, unit: '2كجم', categoryId: 'cat-atta-rice', isFeatured: true, isNew: false },
  { sku: 'AR-003', name: 'عدس أصفر', slug: 'yellow-lentils', basePrice: 9.99, salePrice: 11.99, unit: '1كجم', categoryId: 'cat-atta-rice', isFeatured: false, isNew: false },
  { sku: 'AR-004', name: 'أرز مصري', slug: 'egyptian-rice', basePrice: 19.99, salePrice: 22.99, unit: '5كجم', categoryId: 'cat-atta-rice', isFeatured: false, isNew: true },
  { sku: 'AR-005', name: 'حمص مجروش', slug: 'chickpeas', basePrice: 7.99, salePrice: 9.50, unit: '1كجم', categoryId: 'cat-atta-rice', isFeatured: false, isNew: false },
  { sku: 'AR-006', name: 'فول سوداني', slug: 'black-eyed-peas', basePrice: 8.99, salePrice: 10.50, unit: '1كجم', categoryId: 'cat-atta-rice', isFeatured: false, isNew: false },
  { sku: 'AR-007', name: 'برغل ناعم', slug: 'fine-bulgur', basePrice: 6.99, salePrice: 8.50, unit: '1كجم', categoryId: 'cat-atta-rice', isFeatured: false, isNew: false },
  { sku: 'AR-008', name: 'سميد', slug: 'semolina', basePrice: 5.99, salePrice: 6.99, unit: '1كجم', categoryId: 'cat-atta-rice', isFeatured: false, isNew: false },
  
  // Dry Fruits, Masala & Oil
  { sku: 'DM-001', name: 'زيت زيتون بكر', slug: 'olive-oil', basePrice: 39.99, salePrice: 49.99, unit: '500مل', categoryId: 'cat-dry-fruits', isFeatured: true, isNew: false },
  { sku: 'DM-002', name: 'بهارات مشكلة', slug: 'mixed-spices', basePrice: 14.99, salePrice: 17.99, unit: '250غ', categoryId: 'cat-dry-fruits', isFeatured: true, isNew: true },
  { sku: 'DM-003', name: 'لوز محمص', slug: 'roasted-almonds', basePrice: 29.99, salePrice: 34.99, unit: '250غ', categoryId: 'cat-dry-fruits', isFeatured: false, isNew: false },
  { sku: 'DM-004', name: 'زيت نباتي', slug: 'vegetable-oil', basePrice: 12.99, salePrice: 14.99, unit: '1.5لتر', categoryId: 'cat-dry-fruits', isFeatured: false, isNew: false },
  { sku: 'DM-005', name: 'كركم مطحون', slug: 'turmeric-powder', basePrice: 5.99, salePrice: 6.99, unit: '100غ', categoryId: 'cat-dry-fruits', isFeatured: false, isNew: false },
  { sku: 'DM-006', name: 'تمور سكري', slug: 'sukkari-dates', basePrice: 19.99, salePrice: 24.99, unit: '500غ', categoryId: 'cat-dry-fruits', isFeatured: true, isNew: false },
  { sku: 'DM-007', name: 'زعفران إيراني', slug: 'iranian-saffron', basePrice: 99.99, salePrice: 119.99, unit: '5غ', categoryId: 'cat-dry-fruits', isFeatured: false, isNew: true },
  { sku: 'DM-008', name: 'فستق حلبي', slug: 'pistachios', basePrice: 34.99, salePrice: 39.99, unit: '250غ', categoryId: 'cat-dry-fruits', isFeatured: false, isNew: false },
  
  // Sauces & Spreads
  { sku: 'SS-001', name: 'كاتشاب هاينز', slug: 'heinz-ketchup', basePrice: 12.99, salePrice: 15.99, unit: '500مل', categoryId: 'cat-sauces', isFeatured: true, isNew: false },
  { sku: 'SS-002', name: 'مايونيز', slug: 'mayonnaise', basePrice: 10.99, salePrice: 12.99, unit: '400مل', categoryId: 'cat-sauces', isFeatured: true, isNew: false },
  { sku: 'SS-003', name: 'خردل ديجون', slug: 'dijon-mustard', basePrice: 14.99, salePrice: 17.99, unit: '250مل', categoryId: 'cat-sauces', isFeatured: false, isNew: true },
  { sku: 'SS-004', name: 'صلصة باربيكيو', slug: 'bbq-sauce', basePrice: 11.99, salePrice: 13.99, unit: '400مل', categoryId: 'cat-sauces', isFeatured: false, isNew: false },
  { sku: 'SS-005', name: 'صلصة صويا', slug: 'soy-sauce', basePrice: 8.99, salePrice: 10.99, unit: '300مل', categoryId: 'cat-sauces', isFeatured: false, isNew: false },
  { sku: 'SS-006', name: 'نوتيلا', slug: 'nutella', basePrice: 24.99, salePrice: 29.99, unit: '350غ', categoryId: 'cat-sauces', isFeatured: true, isNew: false },
  { sku: 'SS-007', name: 'صلصة بيتزا', slug: 'pizza-sauce', basePrice: 6.99, salePrice: 8.50, unit: '400غ', categoryId: 'cat-sauces', isFeatured: false, isNew: false },
  { sku: 'SS-008', name: 'تاهيني', slug: 'tahini', basePrice: 15.99, salePrice: 18.99, unit: '500غ', categoryId: 'cat-sauces', isFeatured: false, isNew: true },
  
  // Chicken, Meat & Fish
  { sku: 'MF-001', name: 'صدر دجاج', slug: 'chicken-breast', basePrice: 24.99, salePrice: 29.99, unit: '1كجم', categoryId: 'cat-meat', isFeatured: true, isNew: false },
  { sku: 'MF-002', name: 'لحم غنم', slug: 'lamb-meat', basePrice: 49.99, salePrice: 59.99, unit: '1كجم', categoryId: 'cat-meat', isFeatured: true, isNew: true },
  { sku: 'MF-003', name: 'سمك فيليه', slug: 'fish-fillet', basePrice: 34.99, salePrice: 39.99, unit: '500غ', categoryId: 'cat-meat', isFeatured: false, isNew: false },
  { sku: 'MF-004', name: 'كفتة دجاج', slug: 'chicken-kofta', basePrice: 19.99, salePrice: 22.99, unit: '500غ', categoryId: 'cat-meat', isFeatured: false, isNew: false },
  { sku: 'MF-005', name: 'برجر لحم', slug: 'beef-burger', basePrice: 29.99, salePrice: 34.99, unit: '4 قطع', categoryId: 'cat-meat', isFeatured: false, isNew: false },
  { sku: 'MF-006', name: 'جمبري', slug: 'shrimp', basePrice: 44.99, salePrice: 54.99, unit: '500غ', categoryId: 'cat-meat', isFeatured: true, isNew: false },
  { sku: 'MF-007', name: 'سجق دجاج', slug: 'chicken-sausage', basePrice: 14.99, salePrice: 17.99, unit: '400غ', categoryId: 'cat-meat', isFeatured: false, isNew: false },
  { sku: 'MF-008', name: 'ستيك لحم', slug: 'beef-steak', basePrice: 59.99, salePrice: 69.99, unit: '500غ', categoryId: 'cat-meat', isFeatured: false, isNew: true },
  
  // Organic & Premium
  { sku: 'OP-001', name: 'عسل عضوي', slug: 'organic-honey', basePrice: 79.99, salePrice: 89.99, unit: '500غ', categoryId: 'cat-organic', isFeatured: true, isNew: true },
  { sku: 'OP-002', name: 'زيت زيتون عضوي', slug: 'organic-olive-oil', basePrice: 54.99, salePrice: 64.99, unit: '500مل', categoryId: 'cat-organic', isFeatured: true, isNew: false },
  { sku: 'OP-003', name: 'أرز عضوي', slug: 'organic-rice', basePrice: 34.99, salePrice: 39.99, unit: '2كجم', categoryId: 'cat-organic', isFeatured: false, isNew: false },
  { sku: 'OP-004', name: 'حليب عضوي', slug: 'organic-milk', basePrice: 14.99, salePrice: 17.99, unit: '1لتر', categoryId: 'cat-organic', isFeatured: false, isNew: true },
  { sku: 'OP-005', name: 'بيض عضوي', slug: 'organic-eggs', basePrice: 19.99, salePrice: 22.99, unit: '12 حبة', categoryId: 'cat-organic', isFeatured: false, isNew: false },
  { sku: 'OP-006', name: 'خضروات عضوية مشكلة', slug: 'organic-vegetables', basePrice: 29.99, salePrice: 34.99, unit: '1كجم', categoryId: 'cat-organic', isFeatured: true, isNew: false },
  { sku: 'OP-007', name: 'قهوة عضوية', slug: 'organic-coffee', basePrice: 44.99, salePrice: 49.99, unit: '250غ', categoryId: 'cat-organic', isFeatured: false, isNew: false },
  { sku: 'OP-008', name: 'شاي عضوي أخضر', slug: 'organic-green-tea', basePrice: 24.99, salePrice: 27.99, unit: '50 كيس', categoryId: 'cat-organic', isFeatured: false, isNew: true },
  
  // Baby Care
  { sku: 'BC-001', name: 'حفاضات بامبرز', slug: 'pampers-diapers', basePrice: 49.99, salePrice: 59.99, unit: '56 حبة', categoryId: 'cat-baby', isFeatured: true, isNew: false },
  { sku: 'BC-002', name: 'حليب أطفال', slug: 'baby-formula', basePrice: 69.99, salePrice: 79.99, unit: '900غ', categoryId: 'cat-baby', isFeatured: true, isNew: true },
  { sku: 'BC-003', name: 'شامبو أطفال', slug: 'baby-shampoo', basePrice: 19.99, salePrice: 22.99, unit: '500مل', categoryId: 'cat-baby', isFeatured: false, isNew: false },
  { sku: 'BC-004', name: 'مناديل مبللة', slug: 'wet-wipes', basePrice: 14.99, salePrice: 17.99, unit: '80 منديل', categoryId: 'cat-baby', isFeatured: false, isNew: false },
  { sku: 'BC-005', name: 'ببرونة', slug: 'baby-bottle', basePrice: 24.99, salePrice: 29.99, unit: 'قطعة', categoryId: 'cat-baby', isFeatured: false, isNew: false },
  { sku: 'BC-006', name: 'كريم تغيير الحفاض', slug: 'diaper-rash-cream', basePrice: 18.99, salePrice: 21.99, unit: '100غ', categoryId: 'cat-baby', isFeatured: false, isNew: true },
  { sku: 'BC-007', name: 'طعام أطفال', slug: 'baby-food', basePrice: 7.99, salePrice: 9.50, unit: '200غ', categoryId: 'cat-baby', isFeatured: false, isNew: false },
  { sku: 'BC-008', name: 'لهاية', slug: 'pacifier', basePrice: 12.99, salePrice: 14.99, unit: 'قطعة', categoryId: 'cat-baby', isFeatured: false, isNew: false },
  
  // Pharma & Wellness
  { sku: 'PW-001', name: 'فيتامين سي', slug: 'vitamin-c', basePrice: 34.99, salePrice: 39.99, unit: '60 قرص', categoryId: 'cat-pharma', isFeatured: true, isNew: false },
  { sku: 'PW-002', name: 'مسكن ألم بانادول', slug: 'panadol', basePrice: 14.99, salePrice: 16.99, unit: '24 قرص', categoryId: 'cat-pharma', isFeatured: true, isNew: false },
  { sku: 'PW-003', name: 'معجون أسنان', slug: 'toothpaste', basePrice: 9.99, salePrice: 11.99, unit: '100مل', categoryId: 'cat-pharma', isFeatured: false, isNew: false },
  { sku: 'PW-004', name: 'مكمل أوميغا 3', slug: 'omega-3', basePrice: 49.99, salePrice: 54.99, unit: '60 كبسولة', categoryId: 'cat-pharma', isFeatured: false, isNew: true },
  { sku: 'PW-005', name: 'جل معقم لليدين', slug: 'hand-sanitizer', basePrice: 12.99, salePrice: 14.99, unit: '500مل', categoryId: 'cat-pharma', isFeatured: false, isNew: false },
  { sku: 'PW-006', name: 'فيتامين دال', slug: 'vitamin-d', basePrice: 29.99, salePrice: 34.99, unit: '30 قرص', categoryId: 'cat-pharma', isFeatured: false, isNew: false },
  { sku: 'PW-007', name: 'كريم مرطب', slug: 'moisturizing-cream', basePrice: 24.99, salePrice: 27.99, unit: '200مل', categoryId: 'cat-pharma', isFeatured: false, isNew: false },
  { sku: 'PW-008', name: 'شاش طبي', slug: 'medical-gauze', basePrice: 5.99, salePrice: 6.99, unit: '10 قطع', categoryId: 'cat-pharma', isFeatured: false, isNew: false },
  
  // Cleaning Essentials
  { sku: 'CL-001', name: 'منظف أرضيات', slug: 'floor-cleaner', basePrice: 14.99, salePrice: 17.99, unit: '1لتر', categoryId: 'cat-cleaning', isFeatured: true, isNew: false },
  { sku: 'CL-002', name: 'صابون غسيل', slug: 'laundry-soap', basePrice: 19.99, salePrice: 22.99, unit: '3كجم', categoryId: 'cat-cleaning', isFeatured: true, isNew: true },
  { sku: 'CL-003', name: 'منظف زجاج', slug: 'glass-cleaner', basePrice: 9.99, salePrice: 11.99, unit: '500مل', categoryId: 'cat-cleaning', isFeatured: false, isNew: false },
  { sku: 'CL-004', name: 'مطهر عام', slug: 'general-disinfectant', basePrice: 12.99, salePrice: 14.99, unit: '750مل', categoryId: 'cat-cleaning', isFeatured: false, isNew: false },
  { sku: 'CL-005', name: 'مناديل مطبخ', slug: 'kitchen-towels', basePrice: 14.99, salePrice: 16.99, unit: '6 رول', categoryId: 'cat-cleaning', isFeatured: false, isNew: false },
  { sku: 'CL-006', name: 'معطر جو', slug: 'air-freshener', basePrice: 11.99, salePrice: 13.99, unit: '300مل', categoryId: 'cat-cleaning', isFeatured: false, isNew: true },
  { sku: 'CL-007', name: 'قفازات تنظيف', slug: 'cleaning-gloves', basePrice: 7.99, salePrice: 9.50, unit: 'زوج', categoryId: 'cat-cleaning', isFeatured: false, isNew: false },
  { sku: 'CL-008', name: 'سلك تنظيف', slug: 'steel-wool', basePrice: 4.99, salePrice: 5.99, unit: '3 قطع', categoryId: 'cat-cleaning', isFeatured: false, isNew: false },
  
  // Personal Care
  { sku: 'PC-001', name: 'شامبو شعر', slug: 'hair-shampoo', basePrice: 24.99, salePrice: 29.99, unit: '400مل', categoryId: 'cat-personal', isFeatured: true, isNew: false },
  { sku: 'PC-002', name: 'بلسم شعر', slug: 'hair-conditioner', basePrice: 22.99, salePrice: 26.99, unit: '400مل', categoryId: 'cat-personal', isFeatured: true, isNew: true },
  { sku: 'PC-003', name: 'صابون استحمام', slug: 'shower-gel', basePrice: 14.99, salePrice: 17.99, unit: '500مل', categoryId: 'cat-personal', isFeatured: false, isNew: false },
  { sku: 'PC-004', name: 'مزيل عرق', slug: 'deodorant', basePrice: 16.99, salePrice: 19.99, unit: '150مل', categoryId: 'cat-personal', isFeatured: false, isNew: false },
  { sku: 'PC-005', name: 'فرشاة أسنان', slug: 'toothbrush', basePrice: 8.99, salePrice: 10.50, unit: 'قطعة', categoryId: 'cat-personal', isFeatured: false, isNew: false },
  { sku: 'PC-006', name: 'شفرة حلاقة', slug: 'razor', basePrice: 19.99, salePrice: 22.99, unit: '4 قطع', categoryId: 'cat-personal', isFeatured: false, isNew: true },
  { sku: 'PC-007', name: 'مناديل وجه', slug: 'facial-tissues', basePrice: 9.99, salePrice: 11.50, unit: '100 منديل', categoryId: 'cat-personal', isFeatured: false, isNew: false },
  { sku: 'PC-008', name: 'كريم حلاقة', slug: 'shaving-cream', basePrice: 12.99, salePrice: 14.99, unit: '200مل', categoryId: 'cat-personal', isFeatured: false, isNew: false },
  
  // Pet Care
  { sku: 'PT-001', name: 'طعام قطط', slug: 'cat-food', basePrice: 29.99, salePrice: 34.99, unit: '1.5كجم', categoryId: 'cat-pet', isFeatured: true, isNew: false },
  { sku: 'PT-002', name: 'طعام كلاب', slug: 'dog-food', basePrice: 34.99, salePrice: 39.99, unit: '2كجم', categoryId: 'cat-pet', isFeatured: true, isNew: true },
  { sku: 'PT-003', name: 'رمل قطط', slug: 'cat-litter', basePrice: 19.99, salePrice: 22.99, unit: '5كجم', categoryId: 'cat-pet', isFeatured: false, isNew: false },
  { sku: 'PT-004', name: 'ألعاب قطط', slug: 'cat-toys', basePrice: 14.99, salePrice: 17.99, unit: '3 قطع', categoryId: 'cat-pet', isFeatured: false, isNew: false },
  { sku: 'PT-005', name: 'وعاء طعام', slug: 'pet-bowl', basePrice: 12.99, salePrice: 14.99, unit: 'قطعة', categoryId: 'cat-pet', isFeatured: false, isNew: false },
  { sku: 'PT-006', name: 'شامبو حيوانات', slug: 'pet-shampoo', basePrice: 17.99, salePrice: 19.99, unit: '500مل', categoryId: 'cat-pet', isFeatured: false, isNew: true },
  { sku: 'PT-007', name: 'مقص أظافر', slug: 'pet-nail-clipper', basePrice: 9.99, salePrice: 11.50, unit: 'قطعة', categoryId: 'cat-pet', isFeatured: false, isNew: false },
  { sku: 'PT-008', name: 'فرشاة حيوانات', slug: 'pet-brush', basePrice: 11.99, salePrice: 13.99, unit: 'قطعة', categoryId: 'cat-pet', isFeatured: false, isNew: false },
  
  // Beauty & Cosmetics
  { sku: 'BT-001', name: 'كريم أساس', slug: 'foundation', basePrice: 59.99, salePrice: 69.99, unit: '30مل', categoryId: 'cat-beauty', isFeatured: true, isNew: false },
  { sku: 'BT-002', name: 'ماسكارا', slug: 'mascara', basePrice: 44.99, salePrice: 49.99, unit: 'قطعة', categoryId: 'cat-beauty', isFeatured: true, isNew: true },
  { sku: 'BT-003', name: 'أحمر شفاه', slug: 'lipstick', basePrice: 34.99, salePrice: 39.99, unit: 'قطعة', categoryId: 'cat-beauty', isFeatured: false, isNew: false },
  { sku: 'BT-004', name: 'عطر نسائي', slug: 'women-perfume', basePrice: 199.99, salePrice: 229.99, unit: '100مل', categoryId: 'cat-beauty', isFeatured: true, isNew: false },
  { sku: 'BT-005', name: 'كريم ليلي', slug: 'night-cream', basePrice: 54.99, salePrice: 59.99, unit: '50مل', categoryId: 'cat-beauty', isFeatured: false, isNew: false },
  { sku: 'BT-006', name: 'مزيل مكياج', slug: 'makeup-remover', basePrice: 24.99, salePrice: 27.99, unit: '200مل', categoryId: 'cat-beauty', isFeatured: false, isNew: true },
  { sku: 'BT-007', name: 'طلاء أظافر', slug: 'nail-polish', basePrice: 14.99, salePrice: 16.99, unit: 'قطعة', categoryId: 'cat-beauty', isFeatured: false, isNew: false },
  { sku: 'BT-008', name: 'سيروم شعر', slug: 'hair-serum', basePrice: 39.99, salePrice: 44.99, unit: '100مل', categoryId: 'cat-beauty', isFeatured: false, isNew: false },
  
  // Kitchen & Dining
  { sku: 'KD-001', name: 'طقم أواني طهي', slug: 'cookware-set', basePrice: 199.99, salePrice: 229.99, unit: '5 قطع', categoryId: 'cat-kitchen', isFeatured: true, isNew: true },
  { sku: 'KD-002', name: 'سكين مطبخ', slug: 'kitchen-knife', basePrice: 34.99, salePrice: 39.99, unit: 'قطعة', categoryId: 'cat-kitchen', isFeatured: true, isNew: false },
  { sku: 'KD-003', name: 'لوح تقطيع', slug: 'cutting-board', basePrice: 19.99, salePrice: 22.99, unit: 'قطعة', categoryId: 'cat-kitchen', isFeatured: false, isNew: false },
  { sku: 'KD-004', name: 'طقم ملاعق', slug: 'spoon-set', basePrice: 24.99, salePrice: 27.99, unit: '6 قطع', categoryId: 'cat-kitchen', isFeatured: false, isNew: false },
  { sku: 'KD-005', name: 'كوب زجاجي', slug: 'glass-cup', basePrice: 9.99, salePrice: 11.50, unit: '6 قطع', categoryId: 'cat-kitchen', isFeatured: false, isNew: true },
  { sku: 'KD-006', name: 'صحن سيراميك', slug: 'ceramic-plate', basePrice: 14.99, salePrice: 16.99, unit: '4 قطع', categoryId: 'cat-kitchen', isFeatured: false, isNew: false },
  { sku: 'KD-007', name: 'وعاء تخزين', slug: 'storage-container', basePrice: 29.99, salePrice: 34.99, unit: '3 قطع', categoryId: 'cat-kitchen', isFeatured: false, isNew: false },
  { sku: 'KD-008', name: 'مقلاة غير لاصقة', slug: 'non-stick-pan', basePrice: 49.99, salePrice: 54.99, unit: 'قطعة', categoryId: 'cat-kitchen', isFeatured: false, isNew: false },
  
  // Fashion & Accessories
  { sku: 'FS-001', name: 'تيشيرت قطني', slug: 'cotton-tshirt', basePrice: 39.99, salePrice: 44.99, unit: 'قطعة', categoryId: 'cat-fashion', isFeatured: true, isNew: true },
  { sku: 'FS-002', name: 'جوراب قطني', slug: 'cotton-socks', basePrice: 14.99, salePrice: 17.99, unit: '3 أزواج', categoryId: 'cat-fashion', isFeatured: true, isNew: false },
  { sku: 'FS-003', name: 'نظارة شمسية', slug: 'sunglasses', basePrice: 59.99, salePrice: 69.99, unit: 'قطعة', categoryId: 'cat-fashion', isFeatured: false, isNew: false },
  { sku: 'FS-004', name: 'حزام جلدي', slug: 'leather-belt', basePrice: 34.99, salePrice: 39.99, unit: 'قطعة', categoryId: 'cat-fashion', isFeatured: false, isNew: false },
  { sku: 'FS-005', name: 'محفظة جلدية', slug: 'leather-wallet', basePrice: 44.99, salePrice: 49.99, unit: 'قطعة', categoryId: 'cat-fashion', isFeatured: false, isNew: true },
  { sku: 'FS-006', name: 'ساعة يد', slug: 'wristwatch', basePrice: 79.99, salePrice: 89.99, unit: 'قطعة', categoryId: 'cat-fashion', isFeatured: false, isNew: false },
  { sku: 'FS-007', name: 'وشاح شتوي', slug: 'winter-scarf', basePrice: 29.99, salePrice: 34.99, unit: 'قطعة', categoryId: 'cat-fashion', isFeatured: false, isNew: false },
  { sku: 'FS-008', name: 'قبعة', slug: 'cap', basePrice: 19.99, salePrice: 22.99, unit: 'قطعة', categoryId: 'cat-fashion', isFeatured: false, isNew: false },
  
  // Electronics & Electricals
  { sku: 'EL-001', name: 'كابل شاحن USB', slug: 'usb-cable', basePrice: 19.99, salePrice: 22.99, unit: 'قطعة', categoryId: 'cat-electronics', isFeatured: true, isNew: false },
  { sku: 'EL-002', name: 'سماعات أذن', slug: 'earphones', basePrice: 34.99, salePrice: 39.99, unit: 'قطعة', categoryId: 'cat-electronics', isFeatured: true, isNew: true },
  { sku: 'EL-003', name: 'محول كهرباء', slug: 'power-adapter', basePrice: 24.99, salePrice: 27.99, unit: 'قطعة', categoryId: 'cat-electronics', isFeatured: false, isNew: false },
  { sku: 'EL-004', name: 'بطارية AA', slug: 'aa-batteries', basePrice: 14.99, salePrice: 16.99, unit: '4 قطع', categoryId: 'cat-electronics', isFeatured: false, isNew: false },
  { sku: 'EL-005', name: 'مصباح LED', slug: 'led-lamp', basePrice: 29.99, salePrice: 34.99, unit: 'قطعة', categoryId: 'cat-electronics', isFeatured: false, isNew: false },
  { sku: 'EL-006', name: 'مكبر صوت', slug: 'bluetooth-speaker', basePrice: 79.99, salePrice: 89.99, unit: 'قطعة', categoryId: 'cat-electronics', isFeatured: true, isNew: false },
  { sku: 'EL-007', name: 'حامل هاتف للسيارة', slug: 'car-phone-holder', basePrice: 19.99, salePrice: 22.99, unit: 'قطعة', categoryId: 'cat-electronics', isFeatured: false, isNew: true },
  { sku: 'EL-008', name: 'كابل HDMI', slug: 'hdmi-cable', basePrice: 24.99, salePrice: 27.99, unit: 'قطعة', categoryId: 'cat-electronics', isFeatured: false, isNew: false },
  
  // Stationery Needs
  { sku: 'STY-001', name: 'أقلام حبر', slug: 'ballpoint-pens', basePrice: 7.99, salePrice: 9.50, unit: '10 أقلام', categoryId: 'cat-stationery', isFeatured: true, isNew: false },
  { sku: 'STY-002', name: 'دفتر ملاحظات', slug: 'notebook', basePrice: 9.99, salePrice: 11.50, unit: 'قطعة', categoryId: 'cat-stationery', isFeatured: true, isNew: true },
  { sku: 'STY-003', name: 'ممحاة', slug: 'eraser', basePrice: 2.99, salePrice: 3.50, unit: 'قطعة', categoryId: 'cat-stationery', isFeatured: false, isNew: false },
  { sku: 'STY-004', name: 'مسطرة', slug: 'ruler', basePrice: 3.99, salePrice: 4.50, unit: 'قطعة', categoryId: 'cat-stationery', isFeatured: false, isNew: false },
  { sku: 'STY-005', name: 'مقص', slug: 'scissors', basePrice: 5.99, salePrice: 6.99, unit: 'قطعة', categoryId: 'cat-stationery', isFeatured: false, isNew: false },
  { sku: 'STY-006', name: 'علامات ملونة', slug: 'highlighters', basePrice: 8.99, salePrice: 9.99, unit: '4 أقلام', categoryId: 'cat-stationery', isFeatured: false, isNew: true },
  { sku: 'STY-007', name: 'مشابك ورق', slug: 'paper-clips', basePrice: 3.99, salePrice: 4.50, unit: '100 قطعة', categoryId: 'cat-stationery', isFeatured: false, isNew: false },
  { sku: 'STY-008', name: 'ملفات بلاستيكية', slug: 'plastic-folders', basePrice: 6.99, salePrice: 7.99, unit: '5 قطع', categoryId: 'cat-stationery', isFeatured: false, isNew: false },
  
  // Books
  { sku: 'BK-001', name: 'رواية الخيميائي', slug: 'the-alchemist', basePrice: 39.99, salePrice: 44.99, unit: 'قطعة', categoryId: 'cat-books', isFeatured: true, isNew: false },
  { sku: 'BK-002', name: 'كتاب الطبخ العربي', slug: 'arabic-cookbook', basePrice: 54.99, salePrice: 59.99, unit: 'قطعة', categoryId: 'cat-books', isFeatured: true, isNew: true },
  { sku: 'BK-003', name: 'قاموس إنجليزي-عربي', slug: 'english-arabic-dictionary', basePrice: 44.99, salePrice: 49.99, unit: 'قطعة', categoryId: 'cat-books', isFeatured: false, isNew: false },
  { sku: 'BK-004', name: 'كتاب تربية الأطفال', slug: 'parenting-book', basePrice: 34.99, salePrice: 39.99, unit: 'قطعة', categoryId: 'cat-books', isFeatured: false, isNew: false },
  { sku: 'BK-005', name: 'مجلة تقنية', slug: 'tech-magazine', basePrice: 14.99, salePrice: 16.99, unit: 'عدد', categoryId: 'cat-books', isFeatured: false, isNew: true },
  { sku: 'BK-006', name: 'كتاب ديني', slug: 'religious-book', basePrice: 29.99, salePrice: 32.99, unit: 'قطعة', categoryId: 'cat-books', isFeatured: false, isNew: false },
  { sku: 'BK-007', name: 'كتاب تعليمي', slug: 'educational-book', basePrice: 24.99, salePrice: 27.99, unit: 'قطعة', categoryId: 'cat-books', isFeatured: false, isNew: false },
  { sku: 'BK-008', name: 'ألغاز و sudoku', slug: 'puzzle-book', basePrice: 12.99, salePrice: 14.99, unit: 'قطعة', categoryId: 'cat-books', isFeatured: false, isNew: false },
  
  // Toys & Games
  { sku: 'TG-001', name: 'دببة محشوة', slug: 'teddy-bear', basePrice: 44.99, salePrice: 49.99, unit: 'قطعة', categoryId: 'cat-toys', isFeatured: true, isNew: false },
  { sku: 'TG-002', name: 'لعبة مكعبات', slug: 'building-blocks', basePrice: 59.99, salePrice: 69.99, unit: '100 قطعة', categoryId: 'cat-toys', isFeatured: true, isNew: true },
  { sku: 'TG-003', name: 'سيارة لعبة', slug: 'toy-car', basePrice: 24.99, salePrice: 27.99, unit: 'قطعة', categoryId: 'cat-toys', isFeatured: false, isNew: false },
  { sku: 'TG-004', name: 'لعبة شطرنج', slug: 'chess-game', basePrice: 34.99, salePrice: 39.99, unit: 'قطعة', categoryId: 'cat-toys', isFeatured: false, isNew: false },
  { sku: 'TG-005', name: 'دمى باربي', slug: 'barbie-doll', basePrice: 49.99, salePrice: 54.99, unit: 'قطعة', categoryId: 'cat-toys', isFeatured: false, isNew: true },
  { sku: 'TG-006', name: 'كرة قدم', slug: 'football', basePrice: 39.99, salePrice: 44.99, unit: 'قطعة', categoryId: 'cat-toys', isFeatured: false, isNew: false },
  { sku: 'TG-007', name: 'لعبة بازل', slug: 'jigsaw-puzzle', basePrice: 29.99, salePrice: 32.99, unit: '500 قطعة', categoryId: 'cat-toys', isFeatured: false, isNew: false },
  { sku: 'TG-008', name: 'لعبة فيديو', slug: 'video-game', basePrice: 199.99, salePrice: 229.99, unit: 'قطعة', categoryId: 'cat-toys', isFeatured: false, isNew: false },
  
  // Gift Cards, Printing & Seasonal
  { sku: 'GC-001', name: 'بطاقة هدايا 100 ر.س', slug: 'gift-card-100', basePrice: 100.00, salePrice: 100.00, unit: 'بطاقة', categoryId: 'cat-gifts', isFeatured: true, isNew: false },
  { sku: 'GC-002', name: 'بطاقة هدايا 200 ر.س', slug: 'gift-card-200', basePrice: 200.00, salePrice: 200.00, unit: 'بطاقة', categoryId: 'cat-gifts', isFeatured: true, isNew: true },
  { sku: 'GC-003', name: 'طباعة صور', slug: 'photo-printing', basePrice: 2.99, salePrice: 3.50, unit: 'صورة', categoryId: 'cat-gifts', isFeatured: false, isNew: false },
  { sku: 'GC-004', name: 'زهور طبيعية', slug: 'fresh-flowers', basePrice: 49.99, salePrice: 59.99, unit: 'بوكيه', categoryId: 'cat-gifts', isFeatured: true, isNew: false },
  { sku: 'GC-005', name: 'صندوق هدايا', slug: 'gift-box', basePrice: 29.99, salePrice: 34.99, unit: 'قطعة', categoryId: 'cat-gifts', isFeatured: false, isNew: true },
  { sku: 'GC-006', name: 'بطاقة تهنئة', slug: 'greeting-card', basePrice: 7.99, salePrice: 9.50, unit: 'قطعة', categoryId: 'cat-gifts', isFeatured: false, isNew: false },
  { sku: 'GC-007', name: 'شوكولاتة هدايا', slug: 'gift-chocolate', basePrice: 34.99, salePrice: 39.99, unit: 'علبة', categoryId: 'cat-gifts', isFeatured: false, isNew: false },
  { sku: 'GC-008', name: 'دب هدايا كبير', slug: 'giant-teddy', basePrice: 99.99, salePrice: 119.99, unit: 'قطعة', categoryId: 'cat-gifts', isFeatured: false, isNew: false },
];

// Clear old data and insert new
console.log('Starting seed...');

// Delete old products and categories
db.run('DELETE FROM product_images', [], function(err) {
  if (err) console.log('Error deleting images:', err.message);
  db.run('DELETE FROM products', [], function(err) {
    if (err) console.log('Error deleting products:', err.message);
    db.run('DELETE FROM categories', [], function(err) {
      if (err) console.log('Error deleting categories:', err.message);
      
      // Insert categories
      const catStmt = db.prepare('INSERT INTO categories (id, name, name_ar, slug, icon, sort_order, is_active, is_featured) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
      let catCount = 0;
      for (const cat of categories) {
        catStmt.run([cat.id, cat.name, cat.nameAr, cat.slug, cat.icon, catCount, 1, catCount < 8 ? 1 : 0], function(err) {
          if (err) console.log('Error inserting category:', err.message);
        });
        catCount++;
      }
      catStmt.finalize(() => {
        console.log(`Inserted ${categories.length} categories`);
        
        // Insert products
        const prodStmt = db.prepare('INSERT INTO products (id, sku, name, slug, base_price, sale_price, unit, category_id, is_featured, is_new, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        let prodCount = 0;
        for (const p of products) {
          const id = uuid();
          prodStmt.run([id, p.sku, p.name, p.slug, p.basePrice, p.salePrice, p.unit, p.categoryId, p.isFeatured ? 1 : 0, p.isNew ? 1 : 0, 1], function(err) {
            if (err) console.log('Error inserting product:', p.name, err.message);
          });
          prodCount++;
        }
        prodStmt.finalize(() => {
          console.log(`Inserted ${prodCount} products`);
          
          // Verify
          db.all('SELECT COUNT(*) as count FROM categories', [], (err, rows) => {
            console.log('Categories count:', rows[0].count);
            db.all('SELECT COUNT(*) as count FROM products', [], (err, rows) => {
              console.log('Products count:', rows[0].count);
              db.close();
              console.log('Done!');
            });
          });
        });
      });
    });
  });
});

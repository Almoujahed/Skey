const fs = require('fs');

const categories = [
  { id: '1', name: 'Groceries', nameAr: 'بقالة', slug: 'groceries', icon: '🛍️', color: '#f59e0b' },
  { id: '2', name: 'Fruits', nameAr: 'فواكه', slug: 'fruits', icon: '🍎', color: '#ef4444' },
  { id: '3', name: 'Vegetables', nameAr: 'خضروات', slug: 'vegetables', icon: '🥦', color: '#22c55e' },
  { id: '4', name: 'Dairy', nameAr: 'ألبان', slug: 'dairy', icon: '🥛', color: '#3b82f6' },
  { id: '5', name: 'Bakery', nameAr: 'مخبوزات', slug: 'bakery', icon: '🥖', color: '#d97706' },
  { id: '6', name: 'Meat', nameAr: 'لحوم', slug: 'meat', icon: '🥩', color: '#dc2626' },
  { id: '7', name: 'Frozen', nameAr: 'مجمدات', slug: 'frozen', icon: '❄️', color: '#06b6d4' },
  { id: '8', name: 'Beverages', nameAr: 'مشروبات', slug: 'beverages', icon: '🧃', color: '#f97316' },
  { id: '9', name: 'Personal Care', nameAr: 'عناية شخصية', slug: 'personal-care', icon: '🧴', color: '#8b5cf6' },
  { id: '10', name: 'Cleaning', nameAr: 'منظفات', slug: 'cleaning', icon: '🧼', color: '#10b981' },
  { id: '11', name: 'Snacks', nameAr: 'وجبات خفيفة', slug: 'snacks', icon: '🍿', color: '#eab308' },
  { id: '12', name: 'Pharmacy', nameAr: 'أدوية', slug: 'pharmacy', icon: '💊', color: '#ec4899' }
];

const productNames = {
  1: [['Basmati Rice','أرز بسمتي',580,465,'5 كيلو'],['Sugar','سكر',45,null,'1 كيلو'],['Sunflower Oil','زيت دوار الشمس',245,210,'1.5 لتر'],['Flour','دقيق',35,null,'1 كيلو'],['Pasta','معكرونة',25,null,'500 جرام'],['Lentils','عدس',30,null,'1 كيلو'],['Chickpeas','حمص',28,null,'1 كيلو'],['White Beans','فاصوليا بيضاء',32,null,'1 كيلو'],['Red Beans','فاصوليا حمراء',35,null,'1 كيلو'],['Green Peas','بازلاء خضراء',25,null,'500 جرام'],['Corn Flour','دقيق ذرة',22,null,'500 جرام'],['Oats','شوفان',40,null,'500 جرام'],['Semolina','سميد',30,null,'1 كيلو'],['Vermicelli','شعيرية',18,null,'400 جرام'],['Tapioca','تapioca',35,null,'500 جرام'],['Couscous','كسكس',45,null,'500 جرام'],['Honey','عسل',120,99,'500 جرام'],['Dates','تمر',55,null,'1 كيلو']],
  2: [['Red Apple','تفاح أحمر',35,null,'1 كيلو'],['Banana','موز',20,null,'1 كيلو'],['Orange','برتقال',28,null,'1 كيلو'],['Grapes','عنب',40,null,'1 كيلو'],['Mango','مانجو',55,null,'1 كيلو'],['Watermelon','بطيخ',25,null,'قطعة'],['Pineapple','أناناس',65,null,'قطعة'],['Papaya','بابايا',35,null,'قطعة'],['Avocado','أفوكادو',45,null,'قطعة'],['Strawberry','فراولة',75,60,'500 جرام'],['Blueberry','توت أزرق',85,null,'250 جرام'],['Raspberry','توت أحمر',90,null,'250 جرام'],['Peach','خوخ',40,null,'1 كيلو'],['Plum','برقوق',35,null,'1 كيلو'],['Cherry','كرز',120,null,'500 جرام'],['Pomegranate','رمان',50,null,'1 كيلو'],['Guava','جوافة',25,null,'1 كيلو'],['Kiwi','كيوي',55,null,'500 جرام']],
  3: [['Tomato','طماطم',18,null,'1 كيلو'],['Cucumber','خيار',12,null,'1 كيلو'],['Onion','بصل',15,null,'1 كيلو'],['Potato','بطاطس',16,null,'1 كيلو'],['Carrot','جزر',14,null,'1 كيلو'],['Lettuce','خس',10,null,'قطعة'],['Bell Pepper','فلفل حلو',35,null,'500 جرام'],['Chili Pepper','فلفل حار',20,null,'250 جرام'],['Garlic','ثوم',40,null,'250 جرام'],['Ginger','زنجبيل',35,null,'250 جرام'],['Eggplant','باذنجان',15,null,'1 كيلو'],['Cabbage','ملفوف',12,null,'قطعة'],['Cauliflower','قرنبيط',18,null,'قطعة'],['Spinach','سبانخ',15,null,'500 جرام'],['Green Beans','فاصوليا خضراء',22,null,'500 جرام'],['Zucchini','كوسة',18,null,'1 كيلو'],['Beetroot','شمندر',20,null,'1 كيلو'],['Radish','فجل',12,null,'500 جرام']],
  4: [['Fresh Milk','حليب طازج',35,null,'1 لتر'],['Cheese','جبنة',45,null,'500 جرام'],['Yogurt','زبادي',18,null,'500 جرام'],['Butter','زبدة',55,null,'250 جرام'],['White Eggs','بيض أبيض',255,230,'30 قطعة'],['Cream','قشطة',65,null,'250 جرام'],['Labneh','لبنة',40,null,'500 جرام'],['Feta Cheese','جبنة فيتا',55,null,'400 جرام'],['Mozzarella','موتزاريلا',75,null,'400 جرام'],['Cheddar Cheese','جبنة شيدر',85,null,'400 جرام'],['Milk Powder','حليب بودرة',120,null,'400 جرام'],['Condensed Milk','حليب مكثف',35,null,'397 جرام'],['Evaporated Milk','حليب مركز',28,null,'410 جرام'],['Ice Cream','آيس كريم',85,null,'1 لتر'],['Pudding','بودينغ',25,null,'4 أكواب'],['Whipped Cream','كريمة مخفوقة',45,null,'250 جرام'],['Kefir','كفير',30,null,'1 لتر'],['Ghee','سمن',95,null,'500 جرام']],
  5: [['Bread','خبز',8,null,'قطعة'],['Croissant','كرواسان',12,null,'قطعة'],['Cake','كعكة',65,null,'قطعة'],['Cookies','بسكويت',22,null,'علبة'],['Muffin','مافن',15,null,'قطعة'],['Donut','دونات',18,null,'قطعة'],['Pretzel','بريتزل',20,null,'قطعة'],['Baguette','باجيت',15,null,'قطعة'],['Pita Bread','خبز البيتا',10,null,'5 قطع'],['Sliced Bread','خبز توست',18,null,'قطعة'],['Bun','كعكة صغيرة',8,null,'قطعة'],['Roll','رول',6,null,'قطعة'],['Pizza Dough','عجينة بيتزا',25,null,'500 جرام'],['Pastry','معجنات',35,null,'4 قطع'],['Tart','تارت',45,null,'قطعة'],['Brownie','براوني',28,null,'قطعة'],['Cheesecake','تشيز كيك',75,null,'قطعة'],['Cupcake','كب كيك',12,null,'قطعة']],
  6: [['Chicken','دجاج',85,null,'1 كيلو'],['Beef','لحم بقري',120,null,'1 كيلو'],['Fish','سمك',95,null,'1 كيلو'],['Lamb','لحم ضأن',150,null,'1 كيلو'],['Minced Meat','لحم مفروم',110,null,'1 كيلو'],['Chicken Breast','صدر دجاج',95,null,'1 كيلو'],['Chicken Wings','أجنحة دجاج',70,null,'1 كيلو'],['Sausages','سجق',55,null,'500 جرام'],['Hot Dogs','هوت دوغ',45,null,'400 جرام'],['Salami','سلامي',85,null,'250 جرام'],['Mortadella','مرتديلا',65,null,'500 جرام'],['Turkey Breast','صدر ديك رومي',90,null,'500 جرام'],['Shrimp','جمبري',180,null,'500 جرام'],['Tuna','تونة',75,null,'400 جرام'],['Sardines','سردين',35,null,'400 جرام'],['Crab','سرطان البحر',250,null,'1 كيلو'],['Liver','كبدة',55,null,'1 كيلو'],['Kidney','كلاوي',45,null,'1 كيلو']],
  7: [['Frozen Pizza','بيتزا مجمدة',55,null,'قطعة'],['Ice Cream','آيس كريم',35,null,'1 لتر'],['Frozen Vegetables','خضروات مجمدة',25,null,'500 جرام'],['Frozen Fries','بطاطس مقلية مجمدة',30,null,'1 كيلو'],['Frozen Chicken','دجاج مجمد',75,null,'1 كيلو'],['Frozen Fish','سمك مجمد',85,null,'1 كيلو'],['Frozen Meatballs','كرات لحم مجمدة',45,null,'500 جرام'],['Frozen Dumplings','زلابية مجمدة',55,null,'400 جرام'],['Frozen Berries','توت مجمد',65,null,'500 جرام'],['Frozen Spinach','سبانخ مجمد',20,null,'400 جرام'],['Frozen Peas','بازلاء مجمدة',18,null,'400 جرام'],['Frozen Corn','ذرة مجمدة',15,null,'400 جرام'],['Frozen Shrimp','جمبري مجمد',150,null,'500 جرام'],['Frozen Pastry','معجنات مجمدة',35,null,'400 جرام'],['Frozen Burger','برجر مجمد',65,null,'4 قطع'],['Frozen Sausage','سجق مجمد',50,null,'500 جرام'],['Frozen Pie','فطيرة مجمدة',40,null,'قطعة'],['Frozen Waffles','وافل مجمد',35,null,'6 قطع']],
  8: [['Orange Juice','عصير برتقال',28,null,'1 لتر'],['Water','ماء',5,null,'1.5 لتر'],['Soda','مشروب غازي',15,null,'330 مل'],['Tea','شاي',30,null,'100 جرام'],['Coffee','قهوة',85,null,'250 جرام'],['Energy Drink','مشروب طاقة',25,null,'250 مل'],['Sports Drink','مشروب رياضي',20,null,'500 مل'],['Sparkling Water','ماء غازي',12,null,'500 مل'],['Milkshake','ميلك شيك',35,null,'300 مل'],['Smoothie','سموذي',40,null,'250 مل'],['Lemonade','ليموناضة',18,null,'1 لتر'],['Iced Tea','شاي مثلج',15,null,'500 مل'],['Hot Chocolate','شوكولاتة ساخنة',45,null,'400 جرام'],['Apple Juice','عصير تفاح',25,null,'1 لتر'],['Mango Juice','عصير مانجو',30,null,'1 لتر'],['Pineapple Juice','عصير أناناس',28,null,'1 لتر'],['Coconut Water','ماء جوز الهند',35,null,'500 مل'],['Kombucha','كمبوتشا',55,null,'330 مل']],
  9: [['Shampoo','شامبو',55,null,'500 مل'],['Soap','صابون',18,null,'قطعة'],['Toothpaste','معجون أسنان',25,null,'100 مل'],['Body Wash','غسول الجسم',45,null,'500 مل'],['Conditioner','بلسم الشعر',50,null,'400 مل'],['Hair Gel','جل الشعر',35,null,'250 مل'],['Deodorant','مزيل العرق',40,null,'150 مل'],['Perfume','عطر',150,null,'100 مل'],['Face Cream','كريم الوجه',85,null,'50 مل'],['Sunscreen','واقي شمس',95,null,'100 مل'],['Hand Cream','كريم اليدين',35,null,'75 مل'],['Body Lotion','لوشن الجسم',55,null,'400 مل'],['Razor','شفرة حلاقة',65,null,'4 قطع'],['Shaving Cream','كريم الحلاقة',45,null,'200 مل'],['Dental Floss','خيط الأسنان',25,null,'50 متر'],['Mouthwash','غسول الفم',35,null,'500 مل'],['Wet Wipes','مناديل مبللة',20,null,'80 منديل'],['Cotton Pads','قطن',15,null,'100 قطعة']],
  10: [['Detergent','مسحوق غسيل',250,189,'2.5 كيلو'],['Dish Soap','سائل جلي',22,null,'1 لتر'],['Bleach','مبيض',35,null,'1 لتر'],['Floor Cleaner','منظف أرضيات',30,null,'1 لتر'],['Glass Cleaner','منظف زجاج',25,null,'500 مل'],['Toilet Cleaner','منظف مراحيض',28,null,'750 مل'],['Air Freshener','معطر جو',35,null,'300 مل'],['Fabric Softener','منعم أقمشة',40,null,'1 لتر'],['Stain Remover','مزيل بقع',45,null,'500 مل'],['Disinfectant','مطهر',55,null,'1 لتر'],['Trash Bags','أكياس قمامة',25,null,'30 كيس'],['Sponges','إسفنج',15,null,'5 قطع'],['Scrub Brush','فرشاة تنظيف',20,null,'قطعة'],['Mop','ممسحة',55,null,'قطعة'],['Broom','مكنسة',45,null,'قطعة'],['Dustpan','جاروف',25,null,'قطعة'],['Garbage Bin','سلة مهملات',85,null,'قطعة'],['Cleaning Gloves','قفازات تنظيف',18,null,'زوج']],
  11: [['Chips','شيبس',15,null,'علبة'],['Chocolate','شوكولاتة',35,null,'علبة'],['Nuts','مكسرات',65,null,'250 جرام'],['Popcorn','فشار',20,null,'300 جرام'],['Crackers','بسكويت مالح',18,null,'200 جرام'],['Pretzels','بريتزل',25,null,'250 جرام'],['Granola Bar','بار جرانولا',15,null,'6 قطع'],['Energy Bar','بار طاقة',20,null,'5 قطع'],['Dried Fruits','فواكه مجففة',55,null,'250 جرام'],['Seeds','بذور',30,null,'250 جرام'],['Jelly Beans','حلوى جيلي',35,null,'200 جرام'],['Marshmallows','مارشميلو',25,null,'200 جرام'],['Caramel','كراميل',40,null,'250 جرام'],['Gum','علكة',12,null,'20 قطعة'],['Lollipops','مصاصات',18,null,'12 قطعة'],['Wafers','ويفر',22,null,'200 جرام'],['Biscuits','بسكويت',15,null,'400 جرام'],['Corn Puffs','بفك',20,null,'150 جرام']],
  12: [['Pain Relief','مسكن ألم',45,null,'علبة'],['Vitamins','فيتامينات',85,null,'علبة'],['Bandages','ضمادات',20,null,'علبة'],['Cough Syrup','شراب سعال',35,null,'100 مل'],['Antibiotic Ointment','مرهم مضاد حيوي',25,null,'20 جرام'],['Antiseptic','مطهر جروح',30,null,'250 مل'],['Thermometer','ميزان حرارة',55,null,'قطعة'],['Blood Pressure Monitor','جهاز ضغط',250,null,'قطعة'],['First Aid Kit','حقيبة إسعافات',120,null,'حقيبة'],['Electrolytes','إلكتروليت',35,null,'10 أكياس'],['Probiotics','بروبيوتيك',95,null,'30 كبسولة'],['Omega-3','أوميغا 3',110,null,'60 كبسولة'],['Vitamin C','فيتامين سي',45,null,'60 كبسولة'],['Calcium','كالسيوم',55,null,'60 كبسولة'],['Iron Supplement','حديد',50,null,'30 كبسولة'],['Eye Drops','قطرات عين',35,null,'10 مل'],['Nasal Spray','بخاخ أنف',40,null,'15 مل'],['Antacid','مضاد حموضة',30,null,'20 قرص']]
};

let id = 1;
const products = [];

for (const [catId, items] of Object.entries(productNames)) {
  for (const [index, item] of items.entries()) {
    const [name, nameAr, basePrice, salePrice, unit] = item;
    products.push({
      id: 'p' + id,
      name,
      nameAr,
      slug: name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + id,
      description: 'Fresh ' + name,
      descriptionAr: nameAr + ' طازج',
      basePrice,
      salePrice,
      unit,
      weight: 1,
      stockQuantity: Math.floor(Math.random() * 90) + 10,
      isActive: true,
      isFeatured: index < 6,
      isNew: index < 3,
      categoryId: catId,
      tags: [name.toLowerCase().split(' ')[0]],
      images: [{ url: 'https://placehold.co/400x400/f5f5f5/666?text=' + encodeURIComponent(nameAr), isPrimary: true }]
    });
    id++;
  }
}

const db = {
  categories,
  products,
  cities: ['Addis Ababa','Dire Dawa','Mekelle','Gondar','Bahir Dar','Hawassa','Adama','Jimma','Harar','Dessie','Jijiga','Shashamane','Bishoftu','Arba Minch','Hosaena','Debre Markos','Dilla','Nekemte','Axum','Gambela','Asosa','Semera','Kebri Dahar','Mizan Tepi','Woldiya','Goba','Konso','Aksum','Lalibela'],
  paymentMethods: [
    { id: 'cash', nameAr: 'الدفع عند الاستلام', nameEn: 'Cash on Delivery' },
    { id: 'telebirr', nameAr: 'تيليبير', nameEn: 'Telebirr' },
    { id: 'cbe_birr', nameAr: 'سي بي إي بير', nameEn: 'CBE Birr' },
    { id: 'bank_transfer', nameAr: 'تحويل بنكي', nameEn: 'Bank Transfer' },
    { id: 'credit_card', nameAr: 'بطاقة ائتمان', nameEn: 'Credit Card' }
  ]
};

fs.writeFileSync('public/data/db.json', JSON.stringify(db, null, 2));
console.log('Generated', products.length, 'products');

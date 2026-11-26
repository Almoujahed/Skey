import json, base64

def a(s):
    return base64.b64decode(s).decode('utf-8')

# Proper Arabic base64 strings
A = {
    'groceries': '2KjZgtin2YTYqQ==',
    'fruits': '2YHZiNin2YPZhw==',
    'vegetables': '2K7Yttix2YjYp9iq',
    'dairy': '2KPZhNio2KfZhg==',
    'bakery': '2YXYrtio2YjYstin2Ko=',
    'meat': '2YTYrdmI2YU=',
    'frozen': '2YXYrNmF2K/Yp9iq',
    'beverages': '2YXYtNix2YjYqNin2Ko=',
    'personal_care': '2LnZhtin2YrYqSDYtNiu2LXZitip',
    'cleaning': '2YXZhti42YHYp9iq',
    'snacks': '2YjYrNio2KfYqiDYrtmB2YrZgdip',
    'pharmacy': '2KPYr9mI2YrYqQ==',
    'daily_ess': '2KfZhNio2YLYp9mE2Kkg2KfZhNmK2YjZhdmK2Kkg2KfZhNij2LPYp9iz2YrYqQ==',
    'fresh_local': '2YHZiNin2YPZhyDYt9in2LLYrNipINmF2K3ZhNmK2Kkg2YjZhdiz2KrZiNix2K/YqQ==',
    'fresh_season': '2K7Yttix2YjYp9iqINmF2YjYs9mF2YrYqSDYt9in2LLYrNip',
    'milk_cheese': '2K3ZhNmK2Kgg2YjYrNio2YYg2YjZhdmG2KrYrNin2Kog2KfZhNij2YTYqNin2YY=',
    'bread_cakes': '2K7YqNiyINmI2YPYudmDINmI2YHYt9in2KbYsSDYt9in2LLYrNip',
    'fresh_meat': '2YTYrdmI2YUg2YjYr9mI2KfYrNmGINi32KfYstis2Kk=',
    'frozen_food': '2KPYt9i52YXYqSDZhdis2YXYr9ipINmI2YjYrNio2KfYqiDYrNin2YfYstip',
    'juice_water': '2LnYtdin2KbYsSDZiNmF2LTYsdmI2KjYp9iqINi62KfYstmK2Kkg2YjZhdmK2KfZhw==',
    'hygiene': '2YXZhtiq2KzYp9iqINin2YTZhti42KfZgdipINmI2KfZhNi52YbYp9mK2Kkg2KfZhNi02K7YtdmK2Kk=',
    'household': '2YXYs9iq2YTYstmF2KfYqiDYp9mE2KrZhti42YrZgSDYp9mE2YXZhtiy2YTZitip',
    'chips_bisc': '2LTZitio2LMg2YjYqNiz2YPZiNmK2Kog2YjZiNis2KjYp9iqINiu2YHZitmB2Kk=',
    'medicines': '2KPYr9mI2YrYqSDZiNmF2LPYqtmE2LLZhdin2Kog2KfZhNi12K3YqQ==',
    'cod': '2KfZhNiv2YHYuSDYudmG2K8g2KfZhNin2LPYqtmE2KfZhQ==',
    'telebirr': '2KrZitmE2YrYqNmK2LE=',
    'cbe_birr': '2LPZiiDYqNmKINio2YrYsQ==',
    'credit_card': '2KjYt9in2YLYqSDYp9mE2KfYptiq2YXYp9mG',
    'bank_transfer': '2K3ZiNin2YTYqSDYqNmG2YPZitip',
}

data = {
    "categories": [
        {"id": "groceries", "name": "Groceries", "nameAr": a(A['groceries']), "icon": "🛍️", "description": "Daily essential groceries", "descriptionAr": a(A['daily_ess']), "sortOrder": 1, "isActive": True},
        {"id": "fruits", "name": "Fruits", "nameAr": a(A['fruits']), "icon": "🍎", "description": "Fresh local and imported fruits", "descriptionAr": a(A['fresh_local']), "sortOrder": 2, "isActive": True},
        {"id": "vegetables", "name": "Vegetables", "nameAr": a(A['vegetables']), "icon": "🥦", "description": "Fresh seasonal vegetables", "descriptionAr": a(A['fresh_season']), "sortOrder": 3, "isActive": True},
        {"id": "dairy", "name": "Dairy", "nameAr": a(A['dairy']), "icon": "🥛", "description": "Milk, cheese, and dairy products", "descriptionAr": a(A['milk_cheese']), "sortOrder": 4, "isActive": True},
        {"id": "bakery", "name": "Bakery", "nameAr": a(A['bakery']), "icon": "🥖", "description": "Fresh bread, cakes, and pastries", "descriptionAr": a(A['bread_cakes']), "sortOrder": 5, "isActive": True},
        {"id": "meat", "name": "Meat", "nameAr": a(A['meat']), "icon": "🥩", "description": "Fresh meat and poultry", "descriptionAr": a(A['fresh_meat']), "sortOrder": 6, "isActive": True},
        {"id": "frozen", "name": "Frozen", "nameAr": a(A['frozen']), "icon": "❄️", "description": "Frozen foods and ready meals", "descriptionAr": a(A['frozen_food']), "sortOrder": 7, "isActive": True},
        {"id": "beverages", "name": "Beverages", "nameAr": a(A['beverages']), "icon": "🧃", "description": "Juices, soft drinks, and water", "descriptionAr": a(A['juice_water']), "sortOrder": 8, "isActive": True},
        {"id": "personal-care", "name": "Personal Care", "nameAr": a(A['personal_care']), "icon": "🧴", "description": "Hygiene and personal care items", "descriptionAr": a(A['hygiene']), "sortOrder": 9, "isActive": True},
        {"id": "cleaning", "name": "Cleaning", "nameAr": a(A['cleaning']), "icon": "🧼", "description": "Household cleaning supplies", "descriptionAr": a(A['household']), "sortOrder": 10, "isActive": True},
        {"id": "snacks", "name": "Snacks", "nameAr": a(A['snacks']), "icon": "🍿", "description": "Chips, biscuits, and light snacks", "descriptionAr": a(A['chips_bisc']), "sortOrder": 11, "isActive": True},
        {"id": "pharmacy", "name": "Pharmacy", "nameAr": a(A['pharmacy']), "icon": "💊", "description": "Medicines and health essentials", "descriptionAr": a(A['medicines']), "sortOrder": 12, "isActive": True}
    ],
    "cities": [
        {"id": 1, "name": "Addis Ababa", "deliveryFee": 25, "isActive": True},
        {"id": 2, "name": "Dire Dawa", "deliveryFee": 30, "isActive": True},
        {"id": 3, "name": "Mekelle", "deliveryFee": 35, "isActive": True},
        {"id": 4, "name": "Gondar", "deliveryFee": 30, "isActive": True},
        {"id": 5, "name": "Bahir Dar", "deliveryFee": 28, "isActive": True},
        {"id": 6, "name": "Hawassa", "deliveryFee": 32, "isActive": True},
        {"id": 7, "name": "Adama", "deliveryFee": 28, "isActive": True},
        {"id": 8, "name": "Jimma", "deliveryFee": 35, "isActive": True},
        {"id": 9, "name": "Dessie", "deliveryFee": 35, "isActive": True},
        {"id": 10, "name": "Jijiga", "deliveryFee": 40, "isActive": True},
        {"id": 11, "name": "Shashamane", "deliveryFee": 30, "isActive": True},
        {"id": 12, "name": "Bishoftu", "deliveryFee": 25, "isActive": True},
        {"id": 13, "name": "Arba Minch", "deliveryFee": 35, "isActive": True},
        {"id": 14, "name": "Harar", "deliveryFee": 30, "isActive": True},
        {"id": 15, "name": "Sodo", "deliveryFee": 35, "isActive": True},
        {"id": 16, "name": "Debre Berhan", "deliveryFee": 30, "isActive": True},
        {"id": 17, "name": "Nekemte", "deliveryFee": 35, "isActive": True},
        {"id": 18, "name": "Axum", "deliveryFee": 40, "isActive": True},
        {"id": 19, "name": "Lalibela", "deliveryFee": 40, "isActive": True},
        {"id": 20, "name": "Debre Markos", "deliveryFee": 35, "isActive": True},
        {"id": 21, "name": "Kombolcha", "deliveryFee": 32, "isActive": True},
        {"id": 22, "name": "Wolaita Sodo", "deliveryFee": 35, "isActive": True},
        {"id": 23, "name": "Hosaena", "deliveryFee": 35, "isActive": True},
        {"id": 24, "name": "Gambela", "deliveryFee": 45, "isActive": True},
        {"id": 25, "name": "Asosa", "deliveryFee": 40, "isActive": True},
        {"id": 26, "name": "Dilla", "deliveryFee": 35, "isActive": True},
        {"id": 27, "name": "Debre Tabor", "deliveryFee": 35, "isActive": True},
        {"id": 28, "name": "Woldiya", "deliveryFee": 35, "isActive": True},
        {"id": 29, "name": "Ambo", "deliveryFee": 30, "isActive": True},
        {"id": 30, "name": "Burayu", "deliveryFee": 25, "isActive": True}
    ],
    "paymentMethods": [
        {"id": 1, "name": "Cash on Delivery", "nameAr": a(A['cod']), "code": "COD", "isActive": True},
        {"id": 2, "name": "Telebirr", "nameAr": a(A['telebirr']), "code": "TELEBIRR", "isActive": True},
        {"id": 3, "name": "CBE Birr", "nameAr": a(A['cbe_birr']), "code": "CBE_BIRR", "isActive": True},
        {"id": 4, "name": "Credit Card", "nameAr": a(A['credit_card']), "code": "CARD", "isActive": True},
        {"id": 5, "name": "Bank Transfer", "nameAr": a(A['bank_transfer']), "code": "BANK", "isActive": True}
    ]
}

products = []

def add_prods(items, cat):
    for p in items:
        pid, name, nameAr_b64, slug, desc, basePrice, salePrice, unit, weight, stock, featured, new, tags, img_text = p
        prod = {
            "id": pid, "name": name, "nameAr": a(nameAr_b64), "slug": slug,
            "description": desc, "descriptionAr": a(nameAr_b64),
            "basePrice": basePrice, "unit": unit, "weight": weight,
            "stockQuantity": stock, "isActive": True, "isFeatured": featured, "isNew": new,
            "categoryId": cat, "tags": tags,
            "images": [{"url": f"https://placehold.co/400x400/f5f5f5/666?text={img_text}"}]
        }
        if salePrice is not None:
            prod["salePrice"] = salePrice
        products.append(prod)

# Generate proper Arabic base64 for product names
# Using a helper to encode Arabic text to base64
def ar(s):
    return base64.b64encode(s.encode('utf-8')).decode('ascii')

# Groceries (33 products)
add_prods([
    ("p001","Ethiopian Teff Flour",ar("دقيق التيف الإثيوبي"),"ethiopian-teff-flour","Premium whole grain teff flour for injera.",185,None,"kg",1,120,True,False,["teff","flour","staple"],"Teff+Flour"),
    ("p002","Shiro Powder",ar("مسحوق الشيرو"),"shiro-powder","Traditional chickpea flour blend for shiro wot.",95,85,"kg",1,200,False,False,["shiro","chickpea","spice"],"Shiro+Powder"),
    ("p003","Berbere Spice Mix",ar("خلطة البربري"),"berbere-spice-mix","Authentic Ethiopian berbere spice blend.",140,None,"g",250,80,True,False,["berbere","spice","hot"],"Berbere+Mix"),
    ("p004","White Rice",ar("أرز أبيض"),"white-rice","Long grain white rice, perfect for everyday meals.",110,None,"kg",5,150,False,False,["rice","grain","staple"],"White+Rice"),
    ("p005","Red Lentils",ar("عدس أحمر"),"red-lentils","Split red lentils for misir wot.",75,None,"kg",1,180,False,False,["lentils","pulse","vegan"],"Red+Lentils"),
    ("p006","Chickpeas",ar("حمص"),"chickpeas","Dried chickpeas for traditional dishes.",85,None,"kg",1,160,False,False,["chickpea","pulse","protein"],"Chickpeas"),
    ("p007","Sunflower Oil",ar("زيت عباد الشمس"),"sunflower-oil","Pure sunflower cooking oil.",320,None,"L",3,90,True,False,["oil","cooking","sunflower"],"Sunflower+Oil"),
    ("p008","Pasta Penne",ar("معكرونة بيني"),"pasta-penne","Italian style penne pasta.",55,None,"g",500,200,False,True,["pasta","italian","quick"],"Penne+Pasta"),
    ("p009","Tomato Paste",ar("معجون الطماطم"),"tomato-paste","Concentrated tomato paste for cooking.",45,None,"g",400,250,False,False,["tomato","paste","sauce"],"Tomato+Paste"),
    ("p010","Sugar",ar("سكر"),"sugar","White refined sugar.",90,None,"kg",2,300,False,False,["sugar","sweetener","staple"],"Sugar"),
    ("p011","Salt",ar("ملح"),"salt","Iodized table salt.",25,None,"g",500,400,False,False,["salt","iodized","staple"],"Salt"),
    ("p012","Coffee Beans",ar("حبوب القهوة"),"coffee-beans","Ethiopian Yirgacheffe coffee beans.",350,310,"g",500,70,True,False,["coffee","yirgacheffe","premium"],"Coffee+Beans"),
    ("p013","Niter Kibbeh",ar("زبدة النيتير"),"niter-kibbeh","Spiced clarified butter.",210,None,"g",500,60,False,False,["butter","spiced","traditional"],"Niter+Kibbeh"),
    ("p014","Honey",ar("عسل"),"honey","Pure Ethiopian white honey.",280,None,"g",500,50,True,False,["honey","natural","sweet"],"Honey"),
    ("p015","Oats",ar("شوفان"),"oats","Rolled oats for breakfast.",120,None,"g",500,100,False,True,["oats","breakfast","healthy"],"Oats"),
    ("p016","Wheat Flour",ar("دقيق القمح"),"wheat-flour","All-purpose wheat flour.",100,None,"kg",2,180,False,False,["flour","wheat","baking"],"Wheat+Flour"),
    ("p017","Moringa Powder",ar("مسحوق المورينجا"),"moringa-powder","Organic moringa leaf powder.",150,None,"g",200,90,False,True,["moringa","superfood","organic"],"Moringa+Powder"),
    ("p185","Cinnamon",ar("قرفة"),"cinnamon","Ground cinnamon spice.",85,None,"g",50,100,False,False,["cinnamon","spice","baking"],"Cinnamon"),
    ("p186","Turmeric",ar("كركم"),"turmeric","Ground turmeric powder.",90,None,"g",50,80,False,False,["turmeric","spice","anti-inflammatory"],"Turmeric"),
    ("p187","Cumin",ar("كمون"),"cumin","Whole cumin seeds.",75,None,"g",100,120,False,False,["cumin","spice","seeds"],"Cumin"),
    ("p188","Coriander",ar("كزبرة"),"coriander","Ground coriander powder.",65,None,"g",100,110,False,False,["coriander","spice","ground"],"Coriander"),
    ("p189","Black Pepper",ar("فلفل أسود"),"black-pepper","Whole black peppercorns.",120,None,"g",100,90,False,False,["pepper","black","whole"],"Black+Pepper"),
    ("p190","Cloves",ar("قرنفل"),"cloves","Whole dried cloves.",150,None,"g",50,70,False,False,["cloves","spice","aromatic"],"Cloves"),
    ("p191","Vanilla Extract",ar("خلاصة الفانيليا"),"vanilla-extract","Pure vanilla extract.",200,None,"ml",50,60,False,False,["vanilla","extract","baking"],"Vanilla+Extract"),
    ("p192","Baking Powder",ar("مسحوق الخبز"),"baking-powder","Double-acting baking powder.",55,None,"g",200,150,False,False,["baking","powder","leavening"],"Baking+Powder"),
    ("p193","Baking Soda",ar("صودا الخبز"),"baking-soda","Pure baking soda.",40,None,"g",200,180,False,False,["baking","soda","cleaning"],"Baking+Soda"),
    ("p194","Yeast",ar("خميرة"),"yeast","Active dry yeast.",70,None,"g",100,100,False,False,["yeast","baking","rising"],"Yeast"),
    ("p195","Cocoa Powder",ar("مسحوق الكاكاو"),"cocoa-powder","Unsweetened cocoa powder.",110,None,"g",200,80,False,False,["cocoa","chocolate","baking"],"Cocoa+Powder"),
    ("p196","Cornstarch",ar("نشا الذرة"),"cornstarch","Thickening cornstarch.",50,None,"g",400,130,False,False,["cornstarch","thickener","cooking"],"Cornstarch"),
    ("p197","Vinegar",ar("خل"),"vinegar","White distilled vinegar.",60,None,"L",1,140,False,False,["vinegar","white","cooking"],"Vinegar"),
    ("p198","Soy Sauce",ar("صلصة الصويا"),"soy-sauce","Dark soy sauce.",85,None,"ml",500,90,False,False,["soy","sauce","asian"],"Soy+Sauce"),
    ("p199","Mayonnaise",ar("مايونيز"),"mayonnaise","Creamy mayonnaise.",95,None,"g",400,110,False,False,["mayonnaise","creamy","spread"],"Mayonnaise"),
    ("p200","Ketchup",ar("كاتشب"),"ketchup","Tomato ketchup.",65,None,"g",400,160,False,False,["ketchup","tomato","condiment"],"Ketchup"),
], "groceries")

# Fruits (17)
add_prods([
    ("p018","Bananas",ar("موز"),"bananas","Fresh ripe bananas.",35,None,"kg",1,200,True,False,["banana","fresh","potassium"],"Bananas"),
    ("p019","Mangoes",ar("مانجو"),"mangoes","Sweet juicy mangoes.",80,70,"kg",1,120,True,False,["mango","sweet","tropical"],"Mangoes"),
    ("p020","Papaya",ar("بابايا"),"papaya","Ripe papaya fruit.",60,None,"kg",1,100,False,False,["papaya","tropical","digestive"],"Papaya"),
    ("p021","Pineapple",ar("أناناس"),"pineapple","Fresh pineapple.",90,None,"pc",1.5,80,False,False,["pineapple","tropical","juicy"],"Pineapple"),
    ("p022","Avocado",ar("أفوكادو"),"avocado","Creamy ripe avocados.",55,None,"kg",1,150,True,False,["avocado","healthy","fat"],"Avocado"),
    ("p023","Oranges",ar("برتقال"),"oranges","Sweet navel oranges.",50,None,"kg",1,180,False,False,["orange","citrus","vitamin-c"],"Oranges"),
    ("p024","Watermelon",ar("بطيخ"),"watermelon","Large sweet watermelon.",120,100,"pc",5,60,True,False,["watermelon","summer","hydrating"],"Watermelon"),
    ("p025","Apples",ar("تفاح"),"apples","Crisp red apples.",130,None,"kg",1,110,False,False,["apple","fresh","crisp"],"Apples"),
    ("p026","Grapes",ar("عنب"),"grapes","Sweet seedless grapes.",160,None,"kg",1,70,False,True,["grape","sweet","seedless"],"Grapes"),
    ("p027","Guava",ar("جوافة"),"guava","Fragrant tropical guava.",45,None,"kg",1,130,False,False,["guava","tropical","vitamin-c"],"Guava"),
    ("p028","Lemons",ar("ليمون"),"lemons","Fresh sour lemons.",70,None,"kg",1,140,False,False,["lemon","citrus","sour"],"Lemons"),
    ("p029","Pomegranate",ar("رمان"),"pomegranate","Juicy red pomegranate.",140,None,"kg",1,90,True,False,["pomegranate","antioxidant","juicy"],"Pomegranate"),
    ("p030","Strawberries",ar("فراولة"),"strawberries","Fresh red strawberries.",180,160,"g",250,50,False,True,["strawberry","berry","sweet"],"Strawberries"),
    ("p141","Papayas",ar("بابايا"),"papayas","Large ripe papayas.",70,None,"kg",1,90,False,False,["papaya","ripe","tropical"],"Papayas"),
    ("p142","Peaches",ar("خوخ"),"peaches","Sweet juicy peaches.",100,None,"kg",1,70,False,True,["peach","sweet","juicy"],"Peaches"),
    ("p143","Dates",ar("تمور"),"dates","Premium Ethiopian dates.",150,None,"kg",1,100,True,False,["dates","sweet","energy"],"Dates"),
    ("p144","Figs",ar("تين"),"figs","Fresh figs.",110,98,"kg",1,80,False,False,["fig","fresh","sweet"],"Figs"),
], "fruits")

# Vegetables (17)
add_prods([
    ("p031","Tomatoes",ar("طماطم"),"tomatoes","Ripe red tomatoes.",40,None,"kg",1,250,True,False,["tomato","fresh","salad"],"Tomatoes"),
    ("p032","Onions",ar("بصل"),"onions","Red onions for cooking.",35,None,"kg",1,300,False,False,["onion","cooking","staple"],"Onions"),
    ("p033","Potatoes",ar("بطاطس"),"potatoes","Fresh potatoes.",30,None,"kg",1,280,False,False,["potato","staple","versatile"],"Potatoes"),
    ("p034","Carrots",ar("جزر"),"carrots","Fresh orange carrots.",25,None,"kg",1,220,False,False,["carrot","orange","crunchy"],"Carrots"),
    ("p035","Cabbage",ar("ملفوف"),"cabbage","Green cabbage head.",30,None,"pc",1,150,False,False,["cabbage","green","leafy"],"Cabbage"),
    ("p036","Green Beans",ar("فاصوليا خضراء"),"green-beans","Fresh green beans.",40,35,"kg",1,120,False,False,["beans","green","fresh"],"Green+Beans"),
    ("p037","Spinach",ar("سبانخ"),"spinach","Fresh spinach leaves.",35,None,"bunch",0.5,180,True,False,["spinach","leafy","iron"],"Spinach"),
    ("p038","Garlic",ar("ثوم"),"garlic","Fresh garlic bulbs.",80,None,"kg",1,200,False,False,["garlic","aromatic","cooking"],"Garlic"),
    ("p039","Ginger",ar("زنجبيل"),"ginger","Fresh ginger root.",90,None,"kg",1,160,False,False,["ginger","spice","root"],"Ginger"),
    ("p040","Beetroot",ar("شمندر"),"beetroot","Fresh beetroot.",45,None,"kg",1,100,False,True,["beetroot","root","earthy"],"Beetroot"),
    ("p041","Green Peppers",ar("فلفل أخضر"),"green-peppers","Fresh green bell peppers.",50,None,"kg",1,140,False,False,["pepper","green","crunchy"],"Green+Peppers"),
    ("p042","Lettuce",ar("خس"),"lettuce","Crisp green lettuce.",30,25,"pc",0.5,170,False,False,["lettuce","salad","green"],"Lettuce"),
    ("p043","Eggplant",ar("باذنجان"),"eggplant","Purple eggplants.",35,None,"kg",1,130,False,False,["eggplant","purple","cooking"],"Eggplant"),
    ("p145","Sweet Potatoes",ar("بطاطا حلوة"),"sweet-potatoes","Orange sweet potatoes.",40,None,"kg",1,160,False,False,["sweet potato","orange","healthy"],"Sweet+Potatoes"),
    ("p146","Zucchini",ar("كوسة"),"zucchini","Fresh green zucchini.",35,None,"kg",1,140,False,True,["zucchini","green","fresh"],"Zucchini"),
    ("p147","Cauliflower",ar("قرنبيط"),"cauliflower","Fresh cauliflower head.",45,None,"pc",1,100,False,False,["cauliflower","white","fresh"],"Cauliflower"),
    ("p148","Okra",ar("بامية"),"okra","Fresh green okra.",50,None,"kg",1,120,False,False,["okra","green","slimy"],"Okra"),
], "vegetables")

# Dairy (17)
add_prods([
    ("p044","Fresh Milk",ar("حليب طازج"),"fresh-milk","Pasteurized fresh cow milk.",45,None,"L",1,200,True,False,["milk","fresh","calcium"],"Fresh+Milk"),
    ("p045","Ethiopian Cheese",ar("جبنة إثيوبية"),"ethiopian-cheese","Local fresh cheese (ayib).",120,None,"g",500,80,True,False,["cheese","local","fresh"],"Ethiopian+Cheese"),
    ("p046","Yogurt",ar("زبادي"),"yogurt","Creamy natural yogurt.",55,48,"g",500,150,False,False,["yogurt","probiotic","creamy"],"Yogurt"),
    ("p047","Butter",ar("زبدة"),"butter","Pure creamy butter.",180,None,"g",250,100,False,False,["butter","creamy","spread"],"Butter"),
    ("p048","Eggs",ar("بيض"),"eggs","Farm fresh brown eggs.",85,None,"dozen",0.7,300,True,False,["eggs","protein","fresh"],"Eggs"),
    ("p049","Cream",ar("كريمة"),"cream","Fresh cooking cream.",95,None,"g",250,90,False,True,["cream","cooking","rich"],"Cream"),
    ("p050","Labneh",ar("لبنة"),"labneh","Strained yogurt cheese.",110,None,"g",250,70,False,False,["labneh","yogurt","spread"],"Labneh"),
    ("p051","UHT Milk",ar("حليب طويل الأمد"),"uht-milk","Long-life UHT milk.",40,None,"L",1,250,False,False,["milk","UHT","long-life"],"UHT+Milk"),
    ("p052","Cheese Spread",ar("جبنة مدهونة"),"cheese-spread","Creamy cheese spread.",75,None,"g",200,120,False,True,["cheese","spread","snack"],"Cheese+Spread"),
    ("p136","Ethiopian Coffee",ar("قهوة إثيوبية"),"ethiopian-coffee","Premium Ethiopian coffee beans.",400,None,"g",500,60,True,False,["coffee","ethiopian","premium"],"Ethiopian+Coffee"),
    ("p137","Injera Flour",ar("دقيق إنجيرا"),"injera-flour","Pre-mixed injera flour.",160,None,"kg",1,100,False,True,["injera","flour","mix"],"Injera+Flour"),
    ("p138","Kolo",ar("كولو"),"kolo","Roasted barley and chickpea snack.",50,None,"g",250,150,False,False,["kolo","snack","traditional"],"Kolo"),
    ("p139","Besobela",ar("بيسوبيلا"),"besobela","Ethiopian basil spice.",70,None,"g",50,80,False,False,["besobela","basil","spice"],"Besobela"),
    ("p140","Korerima",ar("كوريريما"),"korerima","Ethiopian cardamom spice.",130,115,"g",50,60,False,False,["korerima","cardamom","spice"],"Korerima"),
    ("p149","Feta Cheese",ar("جبنة فيتا"),"feta-cheese","Crumbly feta cheese.",160,None,"g",250,80,True,False,["feta","cheese","crumbly"],"Feta+Cheese"),
    ("p150","Condensed Milk",ar("حليب مكثف"),"condensed-milk","Sweetened condensed milk.",85,75,"g",400,130,False,False,["milk","condensed","sweet"],"Condensed+Milk"),
    ("p151","Sour Cream",ar("كريمة حامضة"),"sour-cream","Creamy sour cream.",100,None,"g",200,70,False,True,["sour","cream","rich"],"Sour+Cream"),
], "dairy")

# Bakery (14)
add_prods([
    ("p053","Fresh Injera",ar("إنجيرا طازجة"),"fresh-injera","Traditional sourdough flatbread.",60,None,"pc",0.5,150,True,False,["injera","traditional","staple"],"Fresh+Injera"),
    ("p054","Ambasha Bread",ar("خبز أمباشا"),"ambasha-bread","Sweet Ethiopian celebration bread.",90,80,"pc",0.6,70,True,False,["ambasha","bread","sweet"],"Ambasha+Bread"),
    ("p055","Dabo Bread",ar("خبز دابو"),"dabo-bread","Traditional Ethiopian wheat bread.",50,None,"pc",0.5,180,False,False,["dabo","bread","wheat"],"Dabo+Bread"),
    ("p056","Croissants",ar("كرواسان"),"croissants","Buttery French croissants.",65,None,"pc",0.1,100,False,True,["croissant","pastry","buttery"],"Croissants"),
    ("p057","Cupcakes",ar("كب كيك"),"cupcakes","Assorted flavored cupcakes.",120,None,"box",0.4,60,True,False,["cupcake","sweet","dessert"],"Cupcakes"),
    ("p058","Cookies",ar("بسكويت"),"cookies","Crunchy chocolate chip cookies.",85,None,"g",200,150,False,False,["cookie","chocolate","snack"],"Cookies"),
    ("p059","Birthday Cake",ar("كعكة عيد ميلاد"),"birthday-cake","Chocolate birthday cake.",350,300,"pc",1,30,True,False,["cake","birthday","chocolate"],"Birthday+Cake"),
    ("p060","Donuts",ar("دونات"),"donuts","Glazed donuts pack.",100,None,"box",0.4,80,False,True,["donut","glazed","sweet"],"Donuts"),
    ("p061","Sourdough Bread",ar("خبز العجين المخمر"),"sourdough-bread","Rustic sourdough loaf.",70,None,"pc",0.5,90,False,False,["sourdough","bread","artisan"],"Sourdough+Bread"),
    ("p062","Pizza Dough",ar("عجينة بيتزا"),"pizza-dough","Ready-to-bake pizza dough.",55,None,"pc",0.4,110,False,True,["pizza","dough","baking"],"Pizza+Dough"),
    ("p063","Muffins",ar("مافن"),"muffins","Blueberry muffins.",95,None,"box",0.3,70,False,False,["muffin","blueberry","breakfast"],"Muffins"),
    ("p152","Whole Wheat Bread",ar("خبز القمح الكامل"),"whole-wheat-bread","Healthy whole wheat bread.",60,None,"pc",0.5,150,False,False,["bread","whole wheat","healthy"],"Whole+Wheat+Bread"),
    ("p153","Brownies",ar("براونيز"),"brownies","Chocolate fudge brownies.",130,115,"box",300,60,True,False,["brownies","chocolate","fudge"],"Brownies"),
    ("p154","Pita Bread",ar("خبز بيتا"),"pita-bread","Soft pita bread pockets.",45,None,"pack",0.4,120,False,True,["pita","bread","pocket"],"Pita+Bread"),
], "bakery")

# Meat (13)
add_prods([
    ("p064","Beef Cubes",ar("مكعبات لحم بقري"),"beef-cubes","Fresh beef cubes for stewing.",450,None,"kg",1,80,True,False,["beef","cubes","stew"],"Beef+Cubes"),
    ("p065","Chicken Breast",ar("صدر دجاج"),"chicken-breast","Boneless chicken breast fillets.",320,290,"kg",1,120,True,False,["chicken","breast","lean"],"Chicken+Breast"),
    ("p066","Lamb Chops",ar("قطع لحم ضأن"),"lamb-chops","Tender lamb chops.",520,None,"kg",1,60,True,False,["lamb","chops","premium"],"Lamb+Chops"),
    ("p067","Ground Beef",ar("لحم مفروم"),"ground-beef","Lean ground beef.",380,None,"kg",1,100,False,False,["beef","ground","mince"],"Ground+Beef"),
    ("p068","Whole Chicken",ar("دجاجة كاملة"),"whole-chicken","Fresh whole chicken.",280,None,"kg",1.5,90,False,False,["chicken","whole","roast"],"Whole+Chicken"),
    ("p069","Goat Meat",ar("لحم ماعز"),"goat-meat","Fresh goat meat cuts.",400,None,"kg",1,70,False,False,["goat","meat","local"],"Goat+Meat"),
    ("p070","Chicken Wings",ar("أجنحة دجاج"),"chicken-wings","Fresh chicken wings.",220,195,"kg",1,130,False,False,["chicken","wings","snack"],"Chicken+Wings"),
    ("p071","Beef Steak",ar("ستيك لحم بقري"),"beef-steak","Premium beef steak cuts.",550,None,"kg",1,50,True,True,["beef","steak","premium"],"Beef+Steak"),
    ("p072","Liver",ar("كبد"),"liver","Fresh beef liver.",250,None,"kg",1,80,False,False,["liver","beef","iron"],"Liver"),
    ("p073","Fish Tilapia",ar("سمك تيلابيا"),"fish-tilapia","Fresh tilapia fish.",200,None,"kg",1,100,False,False,["fish","tilapia","fresh"],"Fish+Tilapia"),
    ("p155","Sausages",ar("سجق"),"sausages","Beef sausages pack.",200,None,"g",400,100,False,False,["sausage","beef","grill"],"Sausages"),
    ("p156","Turkey Breast",ar("صدر ديك رومي"),"turkey-breast","Sliced turkey breast.",350,None,"kg",1,70,False,True,["turkey","breast","lean"],"Turkey+Breast"),
    ("p157","Minced Chicken",ar("دجاج مفروم"),"minced-chicken","Lean minced chicken.",240,None,"kg",1,90,False,False,["chicken","minced","lean"],"Minced+Chicken"),
], "meat")

# Frozen (16)
add_prods([
    ("p074","Frozen Pizza",ar("بيتزا مجمدة"),"frozen-pizza","Ready-to-bake frozen pizza.",180,160,"pc",0.5,90,True,False,["pizza","frozen","quick"],"Frozen+Pizza"),
    ("p075","Frozen Chicken Nuggets",ar("ناجتس دجاج مجمد"),"frozen-chicken-nuggets","Breaded chicken nuggets.",220,None,"g",500,110,False,False,["nuggets","chicken","frozen"],"Frozen+Nuggets"),
    ("p076","Frozen Peas",ar("بازلاء مجمدة"),"frozen-peas","Frozen green peas.",85,None,"g",500,150,False,False,["peas","green","frozen"],"Frozen+Peas"),
    ("p077","Frozen French Fries",ar("بطاطس مقلية مجمدة"),"frozen-french-fries","Pre-cut frozen french fries.",95,None,"g",1,200,False,False,["fries","potato","frozen"],"Frozen+Fries"),
    ("p078","Frozen Fish Fillets",ar("فيليه سمك مجمد"),"frozen-fish-fillets","Frozen white fish fillets.",280,None,"g",500,80,True,False,["fish","fillet","frozen"],"Frozen+Fish"),
    ("p079","Frozen Sambusa",ar("سمبوسة مجمدة"),"frozen-sambusa","Ready-to-fry frozen sambusa.",110,None,"g",400,120,False,True,["sambusa","snack","frozen"],"Frozen+Sambusa"),
    ("p080","Frozen Mixed Vegetables",ar("خضروات مشكلة مجمدة"),"frozen-mixed-vegetables","Mixed frozen vegetables.",100,88,"g",500,140,False,False,["vegetables","mixed","frozen"],"Frozen+Veg"),
    ("p081","Frozen Berries",ar("توت مجمد"),"frozen-berries","Mixed frozen berries.",250,None,"g",300,60,False,True,["berries","mixed","frozen"],"Frozen+Berries"),
    ("p082","Frozen Dough",ar("عجينة مجمدة"),"frozen-dough","Frozen pastry dough.",75,None,"g",400,90,False,False,["dough","pastry","frozen"],"Frozen+Dough"),
    ("p083","Frozen Shrimp",ar("جمبري مجمد"),"frozen-shrimp","Peeled frozen shrimp.",380,None,"g",400,50,True,False,["shrimp","seafood","frozen"],"Frozen+Shrimp"),
    ("p158","Frozen Meatballs",ar("كرات لحم مجمدة"),"frozen-meatballs","Ready-to-cook frozen meatballs.",260,230,"g",500,80,False,False,["meatballs","frozen","quick"],"Frozen+Meatballs"),
    ("p159","Frozen Spring Rolls",ar("رولات الربيع المجمدة"),"frozen-spring-rolls","Vegetable spring rolls.",130,None,"g",400,100,False,True,["spring rolls","vegetable","frozen"],"Frozen+Spring+Rolls"),
    ("p160","Frozen Waffles",ar("وافل مجمد"),"frozen-waffles","Frozen breakfast waffles.",140,None,"g",300,70,False,False,["waffles","breakfast","frozen"],"Frozen+Waffles"),
    ("p161","Frozen Dumplings",ar("دمبلنج مجمد"),"frozen-dumplings","Frozen meat dumplings.",170,None,"g",400,60,False,True,["dumplings","meat","frozen"],"Frozen+Dumplings"),
    ("p162","Frozen Spinach",ar("سبانخ مجمد"),"frozen-spinach","Frozen chopped spinach.",90,None,"g",400,110,False,False,["spinach","frozen","chopped"],"Frozen+Spinach"),
    ("p163","Frozen Corn",ar("ذرة مجمدة"),"frozen-corn","Frozen sweet corn kernels.",80,70,"g",400,130,False,False,["corn","sweet","frozen"],"Frozen+Corn"),
], "frozen")

# Beverages (17)
add_prods([
    ("p084","Coca-Cola",ar("كوكاكولا"),"coca-cola","Classic Coca-Cola soft drink.",35,None,"L",1,300,True,False,["cola","soda","classic"],"Coca-Cola"),
    ("p085","Sprite",ar("سبرايت"),"sprite","Lemon-lime Sprite soda.",35,None,"L",1,280,False,False,["sprite","soda","lemon"],"Sprite"),
    ("p086","Orange Juice",ar("عصير برتقال"),"orange-juice","100% natural orange juice.",85,75,"L",1,150,True,False,["juice","orange","natural"],"Orange+Juice"),
    ("p087","Bottled Water",ar("مياه معبأة"),"bottled-water","Pure mineral water.",20,None,"L",1.5,500,False,False,["water","mineral","pure"],"Bottled+Water"),
    ("p088","Mango Juice",ar("عصير مانجو"),"mango-juice","Sweet mango nectar.",90,None,"L",1,120,False,True,["juice","mango","sweet"],"Mango+Juice"),
    ("p089","Energy Drink",ar("مشروب طاقة"),"energy-drink","Caffeinated energy drink.",55,None,"ml",250,200,False,False,["energy","caffeine","boost"],"Energy+Drink"),
    ("p090","Green Tea",ar("شاي أخضر"),"green-tea","Premium green tea bags.",120,None,"box",100,100,True,False,["tea","green","antioxidant"],"Green+Tea"),
    ("p091","Black Tea",ar("شاي أسود"),"black-tea","Ethiopian black tea.",100,88,"box",100,180,False,False,["tea","black","traditional"],"Black+Tea"),
    ("p092","Sparkling Water",ar("مياه غازية"),"sparkling-water","Carbonated mineral water.",45,None,"L",1,150,False,True,["water","sparkling","refreshing"],"Sparkling+Water"),
    ("p093","Coffee Drink",ar("مشروب قهوة"),"coffee-drink","Ready-to-drink iced coffee.",65,None,"ml",250,110,False,False,["coffee","iced","ready"],"Coffee+Drink"),
    ("p094","Smoothie Mix",ar("خليط سموذي"),"smoothie-mix","Frozen smoothie fruit mix.",150,None,"g",400,70,False,True,["smoothie","fruit","healthy"],"Smoothie+Mix"),
    ("p164","Fanta",ar("فانتا"),"fanta","Orange flavored soda.",35,None,"L",1,250,False,False,["fanta","orange","soda"],"Fanta"),
    ("p165","Apple Juice",ar("عصير تفاح"),"apple-juice","Natural apple juice.",80,None,"L",1,100,False,False,["juice","apple","natural"],"Apple+Juice"),
    ("p166","Lemonade",ar("ليموناضة"),"lemonade","Fresh lemonade drink.",50,42,"L",1,120,False,True,["lemonade","fresh","citrus"],"Lemonade"),
    ("p167","Hot Chocolate",ar("شوكولاتة ساخنة"),"hot-chocolate","Instant hot chocolate powder.",110,None,"g",250,90,False,False,["hot chocolate","cocoa","warm"],"Hot+Chocolate"),
    ("p183","Herbal Tea",ar("شاي أعشاب"),"herbal-tea","Caffeine-free herbal tea blend.",95,82,"box",100,120,False,True,["herbal","tea","caffeine-free"],"Herbal+Tea"),
    ("p184","Tonic Water",ar("مياه تونيك"),"tonic-water","Bitter tonic water.",55,None,"L",1,90,False,False,["tonic","water","bitter"],"Tonic+Water"),
], "beverages")

# Personal Care (15)
add_prods([
    ("p095","Shampoo",ar("شامبو"),"shampoo","Nourishing hair shampoo.",140,None,"ml",400,200,True,False,["shampoo","hair","care"],"Shampoo"),
    ("p096","Body Lotion",ar("لوشن الجسم"),"body-lotion","Moisturizing body lotion.",110,98,"ml",300,150,False,False,["lotion","body","moisture"],"Body+Lotion"),
    ("p097","Toothpaste",ar("معجون أسنان"),"toothpaste","Fluoride toothpaste.",65,None,"g",150,250,False,False,["toothpaste","oral","hygiene"],"Toothpaste"),
    ("p098","Soap Bar",ar("صابونة"),"soap-bar","Gentle cleansing soap.",35,None,"g",100,300,False,False,["soap","clean","hygiene"],"Soap+Bar"),
    ("p099","Deodorant",ar("مزيل عرق"),"deodorant","Roll-on deodorant.",95,None,"ml",50,180,False,True,["deodorant","fresh","roll-on"],"Deodorant"),
    ("p100","Face Cream",ar("كريم الوجه"),"face-cream","Hydrating face cream.",180,None,"ml",50,100,True,False,["face","cream","hydrating"],"Face+Cream"),
    ("p101","Hand Sanitizer",ar("معقم اليدين"),"hand-sanitizer","Alcohol-based hand sanitizer.",75,None,"ml",100,220,False,False,["sanitizer","hand","hygiene"],"Hand+Sanitizer"),
    ("p102","Hair Oil",ar("زيت الشعر"),"hair-oil","Nourishing hair oil.",130,None,"ml",100,90,False,True,["hair","oil","nourish"],"Hair+Oil"),
    ("p103","Razor Blades",ar("شفرات حلاقة"),"razor-blades","Disposable razor blades.",85,None,"pc",5,200,False,False,["razor","shave","blades"],"Razor+Blades"),
    ("p104","Sunscreen",ar("واقي شمس"),"sunscreen","SPF 50 sunscreen lotion.",220,195,"ml",100,80,True,False,["sunscreen","SPF","protection"],"Sunscreen"),
    ("p168","Conditioner",ar("بلسم الشعر"),"conditioner","Smoothing hair conditioner.",125,None,"ml",300,150,False,False,["conditioner","hair","smooth"],"Conditioner"),
    ("p169","Body Wash",ar("غسول الجسم"),"body-wash","Refreshing body wash gel.",100,None,"ml",400,180,False,True,["body wash","gel","refreshing"],"Body+Wash"),
    ("p170","Lip Balm",ar("مرطب شفاه"),"lip-balm","Moisturizing lip balm.",40,None,"pc",10,200,False,False,["lip balm","moisture","care"],"Lip+Balm"),
    ("p171","Wet Wipes",ar("مناديل مبللة"),"wet-wipes","Gentle baby wet wipes.",60,None,"pack",200,250,False,False,["wipes","wet","baby"],"Wet+Wipes"),
    ("p172","Shaving Cream",ar("كريم الحلاقة"),"shaving-cream","Smooth shaving cream.",90,78,"ml",150,120,False,False,["shaving","cream","smooth"],"Shaving+Cream"),
], "personal-care")

# Cleaning (13)
add_prods([
    ("p105","Dish Soap",ar("صابون أطباق"),"dish-soap","Lemon dishwashing liquid.",55,None,"ml",500,250,True,False,["dish","soap","lemon"],"Dish+Soap"),
    ("p106","Laundry Detergent",ar("مسحوق غسيل"),"laundry-detergent","Powder laundry detergent.",120,108,"kg",2,180,True,False,["laundry","detergent","powder"],"Laundry+Detergent"),
    ("p107","Floor Cleaner",ar("منظف أرضيات"),"floor-cleaner","Multi-surface floor cleaner.",85,None,"L",1,150,False,False,["floor","cleaner","multi"],"Floor+Cleaner"),
    ("p108","Bleach",ar("مبيض"),"bleach","Household bleach cleaner.",60,None,"L",1,200,False,False,["bleach","disinfectant","clean"],"Bleach"),
    ("p109","Toilet Paper",ar("ورق تواليت"),"toilet-paper","Soft toilet paper rolls.",95,None,"pack",500,300,False,False,["toilet","paper","hygiene"],"Toilet+Paper"),
    ("p110","Glass Cleaner",ar("منظف زجاج"),"glass-cleaner","Streak-free glass cleaner.",70,None,"ml",500,120,False,True,["glass","cleaner","streak-free"],"Glass+Cleaner"),
    ("p111","Air Freshener",ar("معطر جو"),"air-freshener","Lavender air freshener spray.",110,None,"ml",300,140,False,False,["air","freshener","lavender"],"Air+Freshener"),
    ("p112","Trash Bags",ar("أكياس قمامة"),"trash-bags","Heavy-duty trash bags.",65,None,"pack",300,200,False,False,["trash","bags","heavy"],"Trash+Bags"),
    ("p113","Sponge Scrub",ar("إسفنجة تنظيف"),"sponge-scrub","Kitchen sponge scrubbers.",30,None,"pack",100,250,False,False,["sponge","scrub","kitchen"],"Sponge+Scrub"),
    ("p114","Fabric Softener",ar("منعم أقمشة"),"fabric-softener","Lavender fabric softener.",100,None,"L",1,110,False,True,["fabric","softener","lavender"],"Fabric+Softener"),
    ("p173","All-Purpose Cleaner",ar("منظف متعدد الاستخدامات"),"all-purpose-cleaner","Multi-purpose surface cleaner.",95,None,"L",1,140,False,True,["all-purpose","cleaner","surface"],"All+Purpose+Cleaner"),
    ("p174","Insect Spray",ar("بخاخ حشرات"),"insect-spray","Household insect repellent spray.",130,None,"ml",300,100,False,False,["insect","spray","repellent"],"Insect+Spray"),
    ("p175","Paper Towels",ar("مناديل ورقية"),"paper-towels","Absorbent kitchen paper towels.",75,None,"pack",400,200,False,False,["paper towels","kitchen","absorbent"],"Paper+Towels"),
], "cleaning")

# Snacks (14)
add_prods([
    ("p115","Potato Chips",ar("شيبس بطاطس"),"potato-chips","Crispy salted potato chips.",45,None,"g",150,250,True,False,["chips","potato","crispy"],"Potato+Chips"),
    ("p116","Chocolate Bar",ar("لوح شوكولاتة"),"chocolate-bar","Milk chocolate bar.",55,48,"g",100,200,True,False,["chocolate","milk","sweet"],"Chocolate+Bar"),
    ("p117","Biscuits",ar("بسكويت"),"biscuits","Butter biscuits pack.",65,None,"g",200,180,False,False,["biscuit","butter","crunchy"],"Biscuits"),
    ("p118","Popcorn",ar("فشار"),"popcorn","Microwave popcorn.",40,None,"g",100,220,False,False,["popcorn","microwave","movie"],"Popcorn"),
    ("p119","Nuts Mix",ar("مكسرات مشكلة"),"nuts-mix","Mixed roasted nuts.",180,None,"g",250,100,True,False,["nuts","mixed","roasted"],"Nuts+Mix"),
    ("p120","Candy",ar("حلوى"),"candy","Assorted fruit candies.",50,None,"g",150,300,False,False,["candy","sweet","fruit"],"Candy"),
    ("p121","Energy Bar",ar("لوح طاقة"),"energy-bar","Protein energy bar.",70,62,"g",50,150,False,True,["energy","bar","protein"],"Energy+Bar"),
    ("p122","Dried Fruit",ar("فواكه مجففة"),"dried-fruit","Mixed dried fruit pack.",140,None,"g",200,90,False,False,["dried","fruit","healthy"],"Dried+Fruit"),
    ("p123","Seeds",ar("بذور"),"seeds","Roasted sunflower seeds.",60,None,"g",150,170,False,False,["seeds","sunflower","roasted"],"Seeds"),
    ("p124","Crackers",ar("كراكرز"),"crackers","Salty crackers pack.",55,None,"g",150,200,False,True,["crackers","salty","snack"],"Crackers"),
    ("p125","Jelly Beans",ar("حلوى الجيلي"),"jelly-beans","Colorful jelly beans.",75,None,"g",150,130,False,False,["jelly","beans","colorful"],"Jelly+Beans"),
    ("p176","Pretzels",ar("بريتزل"),"pretzels","Salty baked pretzels.",65,None,"g",150,150,False,True,["pretzels","salty","baked"],"Pretzels"),
    ("p177","Granola Bars",ar("ألواح غرانولا"),"granola-bars","Healthy granola bars.",80,70,"g",50,180,False,False,["granola","healthy","bars"],"Granola+Bars"),
    ("p178","Cheese Puffs",ar("بفات الجبن"),"cheese-puffs","Cheese flavored puffs.",50,None,"g",100,200,False,False,["cheese","puffs","crunchy"],"Cheese+Puffs"),
], "snacks")

# Pharmacy (14)
add_prods([
    ("p126","Paracetamol",ar("باراسيتامول"),"paracetamol","Pain relief tablets.",55,None,"box",50,200,True,False,["paracetamol","pain","relief"],"Paracetamol"),
    ("p127","Vitamin C",ar("فيتامين سي"),"vitamin-c","Vitamin C supplement tablets.",95,85,"box",50,150,True,False,["vitamin","C","immune"],"Vitamin+C"),
    ("p128","Cough Syrup",ar("شراب للسعال"),"cough-syrup","Honey lemon cough syrup.",110,None,"ml",100,120,False,False,["cough","syrup","honey"],"Cough+Syrup"),
    ("p129","Bandages",ar("ضمادات"),"bandages","Adhesive bandage pack.",40,None,"box",50,250,False,False,["bandage","first-aid","wound"],"Bandages"),
    ("p130","Antiseptic",ar("مطهر"),"antiseptic","Antiseptic liquid for wounds.",75,None,"ml",100,180,False,False,["antiseptic","wound","clean"],"Antiseptic"),
    ("p131","Thermometer",ar("ميزان حرارة"),"thermometer","Digital thermometer.",180,None,"pc",100,80,True,False,["thermometer","digital","fever"],"Thermometer"),
    ("p132","Antihistamine",ar("مضاد الهيستامين"),"antihistamine","Allergy relief tablets.",85,None,"box",50,140,False,True,["antihistamine","allergy","relief"],"Antihistamine"),
    ("p133","Multivitamin",ar("فيتامينات متعددة"),"multivitamin","Daily multivitamin tablets.",150,135,"box",100,100,False,False,["multivitamin","daily","health"],"Multivitamin"),
    ("p134","Oral Rehydration",ar("محلول إماهة فموي"),"oral-rehydration","Oral rehydration salts.",35,None,"sachet",20,300,False,False,["rehydration","oral","salts"],"Oral+Rehydration"),
    ("p135","Eye Drops",ar("قطرات للعين"),"eye-drops","Lubricating eye drops.",120,None,"ml",10,90,False,False,["eye","drops","lubricating"],"Eye+Drops"),
    ("p179","Pain Relief Gel",ar("جل مسكن للألم"),"pain-relief-gel","Topical pain relief gel.",140,None,"g",50,110,False,True,["pain relief","gel","topical"],"Pain+Relief+Gel"),
    ("p180","First Aid Kit",ar("حقيبة إسعافات أولية"),"first-aid-kit","Compact first aid kit.",250,220,"pc",500,60,True,False,["first aid","kit","emergency"],"First+Aid+Kit"),
    ("p181","Probiotic Supplement",ar("مكمل بروبيوتيك"),"probiotic-supplement","Digestive health probiotic capsules.",200,None,"box",100,80,False,True,["probiotic","digestive","health"],"Probiotic"),
    ("p182","Nasal Spray",ar("بخاخ أنفي"),"nasal-spray","Saline nasal spray.",85,None,"ml",30,100,False,False,["nasal","spray","saline"],"Nasal+Spray"),
], "pharmacy")

data["products"] = products
with open('frontend-react19/public/data/db.json','w',encoding='utf-8') as f:
    json.dump(data,f,ensure_ascii=False,indent=2)

print(f"Total products: {len(products)}")
from collections import Counter
counts = Counter(p['categoryId'] for p in products)
for cat, count in sorted(counts.items()):
    print(f"  {cat}: {count}")
sale_count = sum(1 for p in products if 'salePrice' in p)
print(f"Sale items: {sale_count}")

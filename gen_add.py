import json, base64

def a(s):
    return base64.b64decode(s).decode('utf-8')

with open('frontend-react19/public/data/db.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

products = data["products"]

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

# Add 16 more products to reach 200
add_prods([
    ("p185","Cinnamon","2KfZhtin2YQg2KfYqNmF2KfZhNmE2YrZitmG2KfYqg==","cinnamon","Ground cinnamon spice.",85,None,"g",50,100,False,False,["cinnamon","spice","baking"],"Cinnamon"),
    ("p186","Turmeric","2KfZhtin2YQg2KfYqNmF2KfZhNmE2YrZitmG2KfYqg==","turmeric","Ground turmeric powder.",90,None,"g",50,80,False,False,["turmeric","spice","anti-inflammatory"],"Turmeric"),
    ("p187","Cumin","2KfZhtin2YQg2KfYqNmF2KfZhNmE2YrZitmG2KfYqg==","cumin","Whole cumin seeds.",75,None,"g",100,120,False,False,["cumin","spice","seeds"],"Cumin"),
    ("p188","Coriander","2KfZhtin2YQg2KfYqNmF2KfZhNmE2YrZitmG2KfYqg==","coriander","Ground coriander powder.",65,None,"g",100,110,False,False,["coriander","spice","ground"],"Coriander"),
    ("p189","Black Pepper","2KfZhtin2YQg2KfYqNmF2KfZhNmE2YrZitmG2KfYqg==","black-pepper","Whole black peppercorns.",120,None,"g",100,90,False,False,["pepper","black","whole"],"Black+Pepper"),
    ("p190","Cloves","2KfZhtin2YQg2KfYqNmF2KfZhNmE2YrZitmG2KfYqg==","cloves","Whole dried cloves.",150,None,"g",50,70,False,False,["cloves","spice","aromatic"],"Cloves"),
    ("p191","Vanilla Extract","2KfZhtin2YQg2KfYqNmF2KfZhNmE2YrZitmG2KfYqg==","vanilla-extract","Pure vanilla extract.",200,None,"ml",50,60,False,False,["vanilla","extract","baking"],"Vanilla+Extract"),
    ("p192","Baking Powder","2KfZhtin2YQg2KfYqNmF2KfZhNmE2YrZitmG2KfYqg==","baking-powder","Double-acting baking powder.",55,None,"g",200,150,False,False,["baking","powder","leavening"],"Baking+Powder"),
    ("p193","Baking Soda","2KfZhtin2YQg2KfYqNmF2KfZhNmE2YrZitmG2KfYqg==","baking-soda","Pure baking soda.",40,None,"g",200,180,False,False,["baking","soda","cleaning"],"Baking+Soda"),
    ("p194","Yeast","2KfZhtin2YQg2KfYqNmF2KfZhNmE2YrZitmG2KfYqg==","yeast","Active dry yeast.",70,None,"g",100,100,False,False,["yeast","baking","rising"],"Yeast"),
    ("p195","Cocoa Powder","2KfZhtin2YQg2KfYqNmF2KfZhNmE2YrZitmG2KfYqg==","cocoa-powder","Unsweetened cocoa powder.",110,None,"g",200,80,False,False,["cocoa","chocolate","baking"],"Cocoa+Powder"),
    ("p196","Cornstarch","2KfZhtin2YQg2KfYqNmF2KfZhNmE2YrZitmG2KfYqg==","cornstarch","Thickening cornstarch.",50,None,"g",400,130,False,False,["cornstarch","thickener","cooking"],"Cornstarch"),
    ("p197","Vinegar","2KfZhtin2YQg2KfYqNmF2KfZhNmE2YrZitmG2KfYqg==","vinegar","White distilled vinegar.",60,None,"L",1,140,False,False,["vinegar","white","cooking"],"Vinegar"),
    ("p198","Soy Sauce","2KfZhtin2YQg2KfYqNmF2KfZhNmE2YrZitmG2KfYqg==","soy-sauce","Dark soy sauce.",85,None,"ml",500,90,False,False,["soy","sauce","asian"],"Soy+Sauce"),
    ("p199","Mayonnaise","2KfZhtin2YQg2KfYqNmF2KfZhNmE2YrZitmG2KfYqg==","mayonnaise","Creamy mayonnaise.",95,None,"g",400,110,False,False,["mayonnaise","creamy","spread"],"Mayonnaise"),
    ("p200","Ketchup","2KfZhtin2YQg2KfYqNmF2KfZhNmE2YrZitmG2KfYqg==","ketchup","Tomato ketchup.",65,None,"g",400,160,False,False,["ketchup","tomato","condiment"],"Ketchup"),
], "groceries")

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

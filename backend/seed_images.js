const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('skey_commerce.db');

function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Product images mapping - using picsum.photos for reliable images
const productImages = {
  // Vegetables & Fruits (VF)
  'VF-001': 'https://picsum.photos/seed/apple1/400/400',
  'VF-002': 'https://picsum.photos/seed/banana1/400/400',
  'VF-003': 'https://picsum.photos/seed/tomato1/400/400',
  'VF-004': 'https://picsum.photos/seed/cucumber1/400/400',
  'VF-005': 'https://picsum.photos/seed/watermelon1/400/400',
  'VF-006': 'https://picsum.photos/seed/grapes1/400/400',
  'VF-007': 'https://picsum.photos/seed/carrot1/400/400',
  'VF-008': 'https://picsum.photos/seed/onion1/400/400',
  
  // Dairy & Breakfast (DB)
  'DB-001': 'https://picsum.photos/seed/milk1/400/400',
  'DB-002': 'https://picsum.photos/seed/yogurt1/400/400',
  'DB-003': 'https://picsum.photos/seed/cheese1/400/400',
  'DB-004': 'https://picsum.photos/seed/butter1/400/400',
  'DB-005': 'https://picsum.photos/seed/eggs1/400/400',
  'DB-006': 'https://picsum.photos/seed/cereal1/400/400',
  'DB-007': 'https://picsum.photos/seed/honey1/400/400',
  'DB-008': 'https://picsum.photos/seed/jam1/400/400',
  
  // Munchies (MN)
  'MN-001': 'https://picsum.photos/seed/chips1/400/400',
  'MN-002': 'https://picsum.photos/seed/chocolate1/400/400',
  'MN-003': 'https://picsum.photos/seed/cookies1/400/400',
  'MN-004': 'https://picsum.photos/seed/popcorn1/400/400',
  'MN-005': 'https://picsum.photos/seed/nuts1/400/400',
  'MN-006': 'https://picsum.photos/seed/candy1/400/400',
  'MN-007': 'https://picsum.photos/seed/biscuits1/400/400',
  'MN-008': 'https://picsum.photos/seed/cake1/400/400',
  
  // Cold Drinks & Juices (CD)
  'CD-001': 'https://picsum.photos/seed/cola1/400/400',
  'CD-002': 'https://picsum.photos/seed/orangejuice1/400/400',
  'CD-003': 'https://picsum.photos/seed/water1/400/400',
  'CD-004': 'https://picsum.photos/seed/soda1/400/400',
  'CD-005': 'https://picsum.photos/seed/mangojuice1/400/400',
  'CD-006': 'https://picsum.photos/seed/energy1/400/400',
  'CD-007': 'https://picsum.photos/seed/applejuice1/400/400',
  'CD-008': 'https://picsum.photos/seed/orangesoda1/400/400',
  
  // Instant & Frozen Food (IF)
  'IF-001': 'https://picsum.photos/seed/noodles1/400/400',
  'IF-002': 'https://picsum.photos/seed/pizza1/400/400',
  'IF-003': 'https://picsum.photos/seed/samosa1/400/400',
  'IF-004': 'https://picsum.photos/seed/nuggets1/400/400',
  'IF-005': 'https://picsum.photos/seed/soup1/400/400',
  'IF-006': 'https://picsum.photos/seed/fries1/400/400',
  'IF-007': 'https://picsum.photos/seed/pasta1/400/400',
  'IF-008': 'https://picsum.photos/seed/pastry1/400/400',
  
  // Tea, Coffee & Milk Drinks (TC)
  'TC-001': 'https://picsum.photos/seed/tea1/400/400',
  'TC-002': 'https://picsum.photos/seed/coffee1/400/400',
  'TC-003': 'https://picsum.photos/seed/nescafe1/400/400',
  'TC-004': 'https://picsum.photos/seed/cappuccino1/400/400',
  'TC-005': 'https://picsum.photos/seed/turkishcoffee1/400/400',
  'TC-006': 'https://picsum.photos/seed/greentea1/400/400',
  'TC-007': 'https://picsum.photos/seed/chocmilk1/400/400',
  'TC-008': 'https://picsum.photos/seed/americano1/400/400',
  
  // Bakery & Biscuits (BB)
  'BB-001': 'https://picsum.photos/seed/bread1/400/400',
  'BB-002': 'https://picsum.photos/seed/croissant1/400/400',
  'BB-003': 'https://picsum.photos/seed/chocchip1/400/400',
  'BB-004': 'https://picsum.photos/seed/muffin1/400/400',
  'BB-005': 'https://picsum.photos/seed/donut1/400/400',
  'BB-006': 'https://picsum.photos/seed/burgerbun1/400/400',
  'BB-007': 'https://picsum.photos/seed/plainbisc1/400/400',
  'BB-008': 'https://picsum.photos/seed/vanillacake1/400/400',
  
  // Sweet Tooth (ST)
  'ST-001': 'https://picsum.photos/seed/jelly1/400/400',
  'ST-002': 'https://picsum.photos/seed/kinder1/400/400',
  'ST-003': 'https://picsum.photos/seed/mars1/400/400',
  'ST-004': 'https://picsum.photos/seed/icecream1/400/400',
  'ST-005': 'https://picsum.photos/seed/marshmallow1/400/400',
  'ST-006': 'https://picsum.photos/seed/pudding1/400/400',
  'ST-007': 'https://picsum.photos/seed/lollipop1/400/400',
  'ST-008': 'https://picsum.photos/seed/chocchips1/400/400',
  
  // Atta, Rice & Dal (AR)
  'AR-001': 'https://picsum.photos/seed/rice1/400/400',
  'AR-002': 'https://picsum.photos/seed/flour1/400/400',
  'AR-003': 'https://picsum.photos/seed/lentils1/400/400',
  'AR-004': 'https://picsum.photos/seed/egyptianrice1/400/400',
  'AR-005': 'https://picsum.photos/seed/chickpeas1/400/400',
  'AR-006': 'https://picsum.photos/seed/blackeyed1/400/400',
  'AR-007': 'https://picsum.photos/seed/bulgur1/400/400',
  'AR-008': 'https://picsum.photos/seed/semolina1/400/400',
  
  // Dry Fruits, Masala & Oil (DM)
  'DM-001': 'https://picsum.photos/seed/oliveoil1/400/400',
  'DM-002': 'https://picsum.photos/seed/spices1/400/400',
  'DM-003': 'https://picsum.photos/seed/almonds1/400/400',
  'DM-004': 'https://picsum.photos/seed/vegoil1/400/400',
  'DM-005': 'https://picsum.photos/seed/turmeric1/400/400',
  'DM-006': 'https://picsum.photos/seed/dates1/400/400',
  'DM-007': 'https://picsum.photos/seed/saffron1/400/400',
  'DM-008': 'https://picsum.photos/seed/pistachio1/400/400',
  
  // Sauces & Spreads (SS)
  'SS-001': 'https://picsum.photos/seed/ketchup1/400/400',
  'SS-002': 'https://picsum.photos/seed/mayo1/400/400',
  'SS-003': 'https://picsum.photos/seed/mustard1/400/400',
  'SS-004': 'https://picsum.photos/seed/bbqsauce1/400/400',
  'SS-005': 'https://picsum.photos/seed/soysauce1/400/400',
  'SS-006': 'https://picsum.photos/seed/nutella1/400/400',
  'SS-007': 'https://picsum.photos/seed/pizzasauce1/400/400',
  'SS-008': 'https://picsum.photos/seed/tahini1/400/400',
  
  // Chicken, Meat & Fish (MF)
  'MF-001': 'https://picsum.photos/seed/chicken1/400/400',
  'MF-002': 'https://picsum.photos/seed/lamb1/400/400',
  'MF-003': 'https://picsum.photos/seed/fish1/400/400',
  'MF-004': 'https://picsum.photos/seed/kofta1/400/400',
  'MF-005': 'https://picsum.photos/seed/burger1/400/400',
  'MF-006': 'https://picsum.photos/seed/shrimp1/400/400',
  'MF-007': 'https://picsum.photos/seed/sausage1/400/400',
  'MF-008': 'https://picsum.photos/seed/steak1/400/400',
  
  // Organic & Premium (OP)
  'OP-001': 'https://picsum.photos/seed/organichoney1/400/400',
  'OP-002': 'https://picsum.photos/seed/organic olive1/400/400',
  'OP-003': 'https://picsum.photos/seed/organicrice1/400/400',
  'OP-004': 'https://picsum.photos/seed/organicmilk1/400/400',
  'OP-005': 'https://picsum.photos/seed/organiceggs1/400/400',
  'OP-006': 'https://picsum.photos/seed/organicveg1/400/400',
  'OP-007': 'https://picsum.photos/seed/organiccoffee1/400/400',
  'OP-008': 'https://picsum.photos/seed/organictea1/400/400',
  
  // Baby Care (BC)
  'BC-001': 'https://picsum.photos/seed/diapers1/400/400',
  'BC-002': 'https://picsum.photos/seed/babyformula1/400/400',
  'BC-003': 'https://picsum.photos/seed/babyshampoo1/400/400',
  'BC-004': 'https://picsum.photos/seed/wipes1/400/400',
  'BC-005': 'https://picsum.photos/seed/bottle1/400/400',
  'BC-006': 'https://picsum.photos/seed/rashcream1/400/400',
  'BC-007': 'https://picsum.photos/seed/babyfood1/400/400',
  'BC-008': 'https://picsum.photos/seed/pacifier1/400/400',
  
  // Pharma & Wellness (PW)
  'PW-001': 'https://picsum.photos/seed/vitaminc1/400/400',
  'PW-002': 'https://picsum.photos/seed/panadol1/400/400',
  'PW-003': 'https://picsum.photos/seed/toothpaste1/400/400',
  'PW-004': 'https://picsum.photos/seed/omega31/400/400',
  'PW-005': 'https://picsum.photos/seed/sanitizer1/400/400',
  'PW-006': 'https://picsum.photos/seed/vitamind1/400/400',
  'PW-007': 'https://picsum.photos/seed/moisturizer1/400/400',
  'PW-008': 'https://picsum.photos/seed/gauze1/400/400',
  
  // Cleaning Essentials (CL)
  'CL-001': 'https://picsum.photos/seed/floorcleaner1/400/400',
  'CL-002': 'https://picsum.photos/seed/laundry1/400/400',
  'CL-003': 'https://picsum.photos/seed/glasscleaner1/400/400',
  'CL-004': 'https://picsum.photos/seed/disinfectant1/400/400',
  'CL-005': 'https://picsum.photos/seed/kitchentowels1/400/400',
  'CL-006': 'https://picsum.photos/seed/airfreshener1/400/400',
  'CL-007': 'https://picsum.photos/seed/gloves1/400/400',
  'CL-008': 'https://picsum.photos/seed/steelwool1/400/400',
  
  // Personal Care (PC)
  'PC-001': 'https://picsum.photos/seed/shampoo1/400/400',
  'PC-002': 'https://picsum.photos/seed/conditioner1/400/400',
  'PC-003': 'https://picsum.photos/seed/showergel1/400/400',
  'PC-004': 'https://picsum.photos/seed/deodorant1/400/400',
  'PC-005': 'https://picsum.photos/seed/toothbrush1/400/400',
  'PC-006': 'https://picsum.photos/seed/razor1/400/400',
  'PC-007': 'https://picsum.photos/seed/tissues1/400/400',
  'PC-008': 'https://picsum.photos/seed/shavingcream1/400/400',
  
  // Pet Care (PT)
  'PT-001': 'https://picsum.photos/seed/catfood1/400/400',
  'PT-002': 'https://picsum.photos/seed/dogfood1/400/400',
  'PT-003': 'https://picsum.photos/seed/catlitter1/400/400',
  'PT-004': 'https://picsum.photos/seed/cattoys1/400/400',
  'PT-005': 'https://picsum.photos/seed/petbowl1/400/400',
  'PT-006': 'https://picsum.photos/seed/petshampoo1/400/400',
  'PT-007': 'https://picsum.photos/seed/nailclipper1/400/400',
  'PT-008': 'https://picsum.photos/seed/petbrush1/400/400',
  
  // Beauty & Cosmetics (BT)
  'BT-001': 'https://picsum.photos/seed/foundation1/400/400',
  'BT-002': 'https://picsum.photos/seed/mascara1/400/400',
  'BT-003': 'https://picsum.photos/seed/lipstick1/400/400',
  'BT-004': 'https://picsum.photos/seed/perfume1/400/400',
  'BT-005': 'https://picsum.photos/seed/nightcream1/400/400',
  'BT-006': 'https://picsum.photos/seed/makeupremover1/400/400',
  'BT-007': 'https://picsum.photos/seed/nailpolish1/400/400',
  'BT-008': 'https://picsum.photos/seed/hairserum1/400/400',
  
  // Kitchen & Dining (KD)
  'KD-001': 'https://picsum.photos/seed/cookware1/400/400',
  'KD-002': 'https://picsum.photos/seed/knife1/400/400',
  'KD-003': 'https://picsum.photos/seed/cuttingboard1/400/400',
  'KD-004': 'https://picsum.photos/seed/spoons1/400/400',
  'KD-005': 'https://picsum.photos/seed/glasscup1/400/400',
  'KD-006': 'https://picsum.photos/seed/plate1/400/400',
  'KD-007': 'https://picsum.photos/seed/container1/400/400',
  'KD-008': 'https://picsum.photos/seed/pan1/400/400',
  
  // Fashion & Accessories (FS)
  'FS-001': 'https://picsum.photos/seed/tshirt1/400/400',
  'FS-002': 'https://picsum.photos/seed/socks1/400/400',
  'FS-003': 'https://picsum.photos/seed/sunglasses1/400/400',
  'FS-004': 'https://picsum.photos/seed/belt1/400/400',
  'FS-005': 'https://picsum.photos/seed/wallet1/400/400',
  'FS-006': 'https://picsum.photos/seed/watch1/400/400',
  'FS-007': 'https://picsum.photos/seed/scarf1/400/400',
  'FS-008': 'https://picsum.photos/seed/cap1/400/400',
  
  // Electronics & Electricals (EL)
  'EL-001': 'https://picsum.photos/seed/usb1/400/400',
  'EL-002': 'https://picsum.photos/seed/earphones1/400/400',
  'EL-003': 'https://picsum.photos/seed/adapter1/400/400',
  'EL-004': 'https://picsum.photos/seed/batteries1/400/400',
  'EL-005': 'https://picsum.photos/seed/led1/400/400',
  'EL-006': 'https://picsum.photos/seed/speaker1/400/400',
  'EL-007': 'https://picsum.photos/seed/carholder1/400/400',
  'EL-008': 'https://picsum.photos/seed/hdmi1/400/400',
  
  // Stationery Needs (STY)
  'STY-001': 'https://picsum.photos/seed/pens1/400/400',
  'STY-002': 'https://picsum.photos/seed/notebook1/400/400',
  'STY-003': 'https://picsum.photos/seed/eraser1/400/400',
  'STY-004': 'https://picsum.photos/seed/ruler1/400/400',
  'STY-005': 'https://picsum.photos/seed/scissors1/400/400',
  'STY-006': 'https://picsum.photos/seed/highlighters1/400/400',
  'STY-007': 'https://picsum.photos/seed/paperclips1/400/400',
  'STY-008': 'https://picsum.photos/seed/folders1/400/400',
  
  // Books (BK)
  'BK-001': 'https://picsum.photos/seed/alchemist1/400/400',
  'BK-002': 'https://picsum.photos/seed/cookbook1/400/400',
  'BK-003': 'https://picsum.photos/seed/dictionary1/400/400',
  'BK-004': 'https://picsum.photos/seed/parenting1/400/400',
  'BK-005': 'https://picsum.photos/seed/magazine1/400/400',
  'BK-006': 'https://picsum.photos/seed/religious1/400/400',
  'BK-007': 'https://picsum.photos/seed/educational1/400/400',
  'BK-008': 'https://picsum.photos/seed/puzzlebook1/400/400',
  
  // Toys & Games (TG)
  'TG-001': 'https://picsum.photos/seed/teddy1/400/400',
  'TG-002': 'https://picsum.photos/seed/blocks1/400/400',
  'TG-003': 'https://picsum.photos/seed/toycar1/400/400',
  'TG-004': 'https://picsum.photos/seed/chess1/400/400',
  'TG-005': 'https://picsum.photos/seed/barbie1/400/400',
  'TG-006': 'https://picsum.photos/seed/football1/400/400',
  'TG-007': 'https://picsum.photos/seed/jigsaw1/400/400',
  'TG-008': 'https://picsum.photos/seed/videogame1/400/400',
  
  // Gift Cards, Printing & Seasonal (GC)
  'GC-001': 'https://picsum.photos/seed/giftcard1/400/400',
  'GC-002': 'https://picsum.photos/seed/giftcard2/400/400',
  'GC-003': 'https://picsum.photos/seed/photoprint1/400/400',
  'GC-004': 'https://picsum.photos/seed/flowers1/400/400',
  'GC-005': 'https://picsum.photos/seed/giftbox1/400/400',
  'GC-006': 'https://picsum.photos/seed/greeting1/400/400',
  'GC-007': 'https://picsum.photos/seed/giftchoc1/400/400',
  'GC-008': 'https://picsum.photos/seed/giantteddy1/400/400',
};

console.log('Starting image seed...');

// Clear existing images
db.run('DELETE FROM product_images', [], function(err) {
  if (err) console.log('Error deleting images:', err.message);
  
  // Get all products
  db.all('SELECT id, sku, name FROM products', [], function(err, products) {
    if (err) {
      console.log('Error fetching products:', err.message);
      db.close();
      return;
    }
    
    console.log(`Found ${products.length} products`);
    
    const stmt = db.prepare('INSERT INTO product_images (id, product_id, image_url, sort_order, is_primary) VALUES (?, ?, ?, ?, ?)');
    let inserted = 0;
    
    for (const prod of products) {
      const imageUrl = productImages[prod.sku];
      if (imageUrl) {
        const id = uuid();
        stmt.run([id, prod.id, imageUrl, 0, 1], function(err) {
          if (err) {
            console.log('Error inserting image for', prod.sku, ':', err.message);
          } else {
            inserted++;
          }
        });
      } else {
        console.log('No image found for SKU:', prod.sku, prod.name);
      }
    }
    
    stmt.finalize(() => {
      console.log(`Inserted ${inserted} product images`);
      
      // Verify
      db.all('SELECT COUNT(*) as count FROM product_images', [], (err, rows) => {
        console.log('Total images in database:', rows[0].count);
        db.close();
        console.log('Done!');
      });
    });
  });
});

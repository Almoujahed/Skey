const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('skey_commerce.db');

function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

const productKeywords = {
  'VF-001': 'apple', 'VF-002': 'banana', 'VF-003': 'tomato', 'VF-004': 'cucumber',
  'VF-005': 'watermelon', 'VF-006': 'grapes', 'VF-007': 'carrots', 'VF-008': 'onion',
  'DB-001': 'milk', 'DB-002': 'yogurt', 'DB-003': 'cheese', 'DB-004': 'butter',
  'DB-005': 'eggs', 'DB-006': 'cereal', 'DB-007': 'honey', 'DB-008': 'jam',
  'MN-001': 'chips', 'MN-002': 'chocolate', 'MN-003': 'cookies', 'MN-004': 'popcorn',
  'MN-005': 'nuts', 'MN-006': 'chocolate-box', 'MN-007': 'biscuits', 'MN-008': 'cake',
  'CD-001': 'soda', 'CD-002': 'orange-juice', 'CD-003': 'water', 'CD-004': 'soda-can',
  'CD-005': 'mango-juice', 'CD-006': 'energy-drink', 'CD-007': 'apple-juice', 'CD-008': 'orange-soda',
  'IF-001': 'noodles', 'IF-002': 'pizza', 'IF-003': 'samosa', 'IF-004': 'chicken-nuggets',
  'IF-005': 'soup', 'IF-006': 'fries', 'IF-007': 'pasta', 'IF-008': 'pastry',
  'TC-001': 'tea', 'TC-002': 'coffee', 'TC-003': 'instant-coffee', 'TC-004': 'cappuccino',
  'TC-005': 'turkish-coffee', 'TC-006': 'green-tea', 'TC-007': 'chocolate-milk', 'TC-008': 'coffee-beans',
  'BB-001': 'bread', 'BB-002': 'croissant', 'BB-003': 'chocolate-cookies', 'BB-004': 'muffin',
  'BB-005': 'donuts', 'BB-006': 'burger-buns', 'BB-007': 'biscuits', 'BB-008': 'vanilla-cake',
  'ST-001': 'jelly', 'ST-002': 'chocolate-bar', 'ST-003': 'candy', 'ST-004': 'ice-cream',
  'ST-005': 'marshmallow', 'ST-006': 'pudding', 'ST-007': 'lollipop', 'ST-008': 'chocolate-chips',
  'AR-001': 'rice', 'AR-002': 'flour', 'AR-003': 'lentils', 'AR-004': 'rice-bowl',
  'AR-005': 'chickpeas', 'AR-006': 'beans', 'AR-007': 'bulgur', 'AR-008': 'semolina',
  'DM-001': 'olive-oil', 'DM-002': 'spices', 'DM-003': 'almonds', 'DM-004': 'cooking-oil',
  'DM-005': 'turmeric', 'DM-006': 'dates', 'DM-007': 'saffron', 'DM-008': 'pistachios',
  'SS-001': 'ketchup', 'SS-002': 'mayonnaise', 'SS-003': 'mustard', 'SS-004': 'bbq-sauce',
  'SS-005': 'soy-sauce', 'SS-006': 'nutella', 'SS-007': 'pizza-sauce', 'SS-008': 'tahini',
  'MF-001': 'chicken', 'MF-002': 'lamb', 'MF-003': 'fish', 'MF-004': 'meatballs',
  'MF-005': 'burger', 'MF-006': 'shrimp', 'MF-007': 'sausage', 'MF-008': 'steak',
  'OP-001': 'organic-honey', 'OP-002': 'organic-oil', 'OP-003': 'organic-rice', 'OP-004': 'organic-milk',
  'OP-005': 'organic-eggs', 'OP-006': 'organic-vegetables', 'OP-007': 'organic-coffee', 'OP-008': 'organic-tea',
  'BC-001': 'diapers', 'BC-002': 'baby-formula', 'BC-003': 'baby-shampoo', 'BC-004': 'wet-wipes',
  'BC-005': 'baby-bottle', 'BC-006': 'baby-cream', 'BC-007': 'baby-food', 'BC-008': 'pacifier',
  'PW-001': 'vitamins', 'PW-002': 'pills', 'PW-003': 'toothpaste', 'PW-004': 'omega3',
  'PW-005': 'sanitizer', 'PW-006': 'vitamin-d', 'PW-007': 'moisturizer', 'PW-008': 'gauze',
  'CL-001': 'floor-cleaner', 'CL-002': 'laundry', 'CL-003': 'glass-cleaner', 'CL-004': 'disinfectant',
  'CL-005': 'paper-towels', 'CL-006': 'air-freshener', 'CL-007': 'gloves', 'CL-008': 'steel-wool',
  'PC-001': 'shampoo', 'PC-002': 'conditioner', 'PC-003': 'shower-gel', 'PC-004': 'deodorant',
  'PC-005': 'toothbrush', 'PC-006': 'razor', 'PC-007': 'tissues', 'PC-008': 'shaving-cream',
  'PT-001': 'cat-food', 'PT-002': 'dog-food', 'PT-003': 'cat-litter', 'PT-004': 'cat-toys',
  'PT-005': 'pet-bowl', 'PT-006': 'pet-shampoo', 'PT-007': 'pet-nail', 'PT-008': 'pet-brush',
  'BT-001': 'foundation', 'BT-002': 'mascara', 'BT-003': 'lipstick', 'BT-004': 'perfume',
  'BT-005': 'night-cream', 'BT-006': 'makeup-remover', 'BT-007': 'nail-polish', 'BT-008': 'hair-serum',
  'KD-001': 'cookware', 'KD-002': 'kitchen-knife', 'KD-003': 'cutting-board', 'KD-004': 'spoons',
  'KD-005': 'glass-cup', 'KD-006': 'plate', 'KD-007': 'container', 'KD-008': 'frying-pan',
  'FS-001': 'tshirt', 'FS-002': 'socks', 'FS-003': 'sunglasses', 'FS-004': 'belt',
  'FS-005': 'wallet', 'FS-006': 'watch', 'FS-007': 'scarf', 'FS-008': 'cap',
  'EL-001': 'usb-cable', 'EL-002': 'earphones', 'EL-003': 'charger', 'EL-004': 'batteries',
  'EL-005': 'lamp', 'EL-006': 'speaker', 'EL-007': 'car-mount', 'EL-008': 'hdmi',
  'STY-001': 'pens', 'STY-002': 'notebook', 'STY-003': 'eraser', 'STY-004': 'ruler',
  'STY-005': 'scissors', 'STY-006': 'highlighters', 'STY-007': 'paper-clips', 'STY-008': 'folders',
  'BK-001': 'book', 'BK-002': 'cookbook', 'BK-003': 'dictionary', 'BK-004': 'parenting-book',
  'BK-005': 'magazine', 'BK-006': 'religious-book', 'BK-007': 'textbook', 'BK-008': 'puzzle-book',
  'TG-001': 'teddy-bear', 'TG-002': 'blocks', 'TG-003': 'toy-car', 'TG-004': 'chess',
  'TG-005': 'doll', 'TG-006': 'football', 'TG-007': 'puzzle', 'TG-008': 'video-game',
  'GC-001': 'gift-card', 'GC-002': 'gift-card2', 'GC-003': 'photo-print', 'GC-004': 'flowers',
  'GC-005': 'gift-box', 'GC-006': 'greeting-card', 'GC-007': 'chocolate-gift', 'GC-008': 'giant-teddy'
};

function getImageUrl(sku) {
  const keyword = productKeywords[sku] || 'product';
  return 'https://loremflickr.com/400/400/' + keyword + '?lock=' + sku.replace(/\D/g, '');
}

console.log('Starting real image seed...');

db.all('SELECT id, sku FROM products', [], function(err, products) {
  if (err) { console.log('Error:', err); db.close(); return; }
  
  db.run('DELETE FROM product_images', [], function(err) {
    const stmt = db.prepare('INSERT INTO product_images (id, product_id, image_url, sort_order, is_primary) VALUES (?, ?, ?, ?, ?)');
    let inserted = 0;
    
    for (const prod of products) {
      const imageUrl = getImageUrl(prod.sku);
      const id = uuid();
      stmt.run([id, prod.id, imageUrl, 0, 1], function(err) {
        if (err) console.log('Error for', prod.sku, ':', err.message);
        else inserted++;
      });
    }
    
    stmt.finalize(() => {
      console.log('Inserted', inserted, 'real product images');
      db.close();
    });
  });
});

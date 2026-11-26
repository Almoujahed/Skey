const axios = require('axios');
const API = 'http://localhost:3001/api';

async function seed() {
  const products = [
    { name: 'تفاح أحمر', slug: 'red-apple', price: 12.99, originalPrice: 15.99, unit: 'كجم', category: 'فواكه', image: 'https://images.unsplash.com/photo-1560806887-1e4cd0e6f25e?w=300', inStock: 50, featured: true },
    { name: 'موز', slug: 'banana', price: 8.50, originalPrice: 10.00, unit: 'كجم', category: 'فواكه', image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11e08d?w=300', inStock: 100, featured: true },
    { name: 'طماطم', slug: 'tomato', price: 6.75, originalPrice: 8.00, unit: 'كجم', category: 'خضروات', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=300', inStock: 80, featured: true },
    { name: 'خيار', slug: 'cucumber', price: 4.50, originalPrice: 5.50, unit: 'كجم', category: 'خضروات', image: 'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=300', inStock: 60, featured: false },
    { name: 'حليب كامل الدسم', slug: 'whole-milk', price: 9.99, originalPrice: 11.50, unit: 'لتر', category: 'ألبان', image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=300', inStock: 40, featured: true },
    { name: 'جبنة شيدر', slug: 'cheddar-cheese', price: 24.99, originalPrice: 29.99, unit: '500غ', category: 'ألبان', image: 'https://images.unsplash.com/photo-1618167277088-3c3d0136f0b0?w=300', inStock: 30, featured: false },
    { name: 'خبز أبيض', slug: 'white-bread', price: 3.50, originalPrice: 4.00, unit: 'رغيف', category: 'مخبوزات', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300', inStock: 120, featured: true },
    { name: 'كرواسان', slug: 'croissant', price: 5.00, originalPrice: 6.00, unit: 'قطعة', category: 'مخبوزات', image: 'https://images.unsplash.com/photo-1555507036-ab1f40380225?w=300', inStock: 45, featured: false },
    { name: 'مشروب غازي', slug: 'soda', price: 2.50, originalPrice: 3.00, unit: 'علبة', category: 'مشروبات', image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=300', inStock: 200, featured: false },
    { name: 'عصير برتقال', slug: 'orange-juice', price: 7.99, originalPrice: 9.50, unit: 'لتر', category: 'مشروبات', image: 'https://images.unsplash.com/photo-1613478223719-2ab802604423?w=300', inStock: 55, featured: true },
    { name: 'شيبس', slug: 'chips', price: 5.00, originalPrice: 6.50, unit: 'كيس', category: 'وجبات خفيفة', image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=300', inStock: 90, featured: false },
    { name: 'شوكولاتة', slug: 'chocolate', price: 8.00, originalPrice: 10.00, unit: 'قطعة', category: 'وجبات خفيفة', image: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=300', inStock: 70, featured: true },
  ];

  for (const p of products) {
    try {
      await axios.post(`${API}/products`, p);
      console.log('✓', p.name);
    } catch (e) {
      console.log('✗', p.name, e.response?.status || e.message);
    }
  }
  console.log('\nDone!');
}
seed();

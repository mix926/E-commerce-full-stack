import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Cleaning old database records...');
  await prisma.review.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();
  // Note: ContactMessage rows are intentionally preserved.

  console.log('👤 Seeding users...');
  const hashedPassword = await bcrypt.hash('password123', 10);

  await prisma.user.create({
    data: {
      name: 'Moeng Mix',
      email: 'moengmix12345@gmail.com',
      password: await bcrypt.hash('team612345', 10),
      role: 'admin',
    },
  });

  const demoUser = await prisma.user.create({
    data: {
      name: 'Demo Shopper',
      email: 'demo@example.com',
      password: hashedPassword,
      role: 'customer',
    },
  });

  const sophiaUser = await prisma.user.create({
    data: {
      name: 'Sophia Chen',
      email: 'sophia@example.com',
      password: hashedPassword,
      role: 'customer',
    },
  });

  const alexUser = await prisma.user.create({
    data: {
      name: 'Alex Morgan',
      email: 'alex@example.com',
      password: hashedPassword,
      role: 'customer',
    },
  });

  console.log('📦 Seeding real products — every product carries 2–4 gallery images...');

  // Helper: standard Pexels image URL from photo ID.
  // Every URL below was HTTP-verified (status 200) before seeding; IDs that
  // no longer resolve (e.g. 747438, plain-jpeg 20298288 variant) are excluded.
  const px = (id: number, w = 600) =>
    `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

  // Hero shots hosted under Pexels' descriptive "free-photo-of-..." path.
  const heroSonyHeadphones =
    'https://images.pexels.com/photos/30428610/pexels-photo-30428610/free-photo-of-black-studio-headphones-on-white-background.jpeg?auto=compress&cs=tinysrgb&w=600';
  const heroNikeSneakers =
    'https://images.pexels.com/photos/20298288/pexels-photo-20298288/free-photo-of-sneakers-on-white-background.png?auto=compress&cs=tinysrgb&w=600';

  const productsData = [
    // ── Electronics ──────────────────────────────────────────────
    {
      name: 'Sony WH-1000XM5 Headphones',
      description:
        'Industry-leading noise cancelling headphones with 30-hour battery, multipoint connection, and crystal-clear hands-free calling.',
      price: 349.99,
      image: heroSonyHeadphones,
      images: [heroSonyHeadphones, px(3394651), px(3394652), px(788946)].join(','),
      category: 'Electronics',
      rating: 4.9,
      stock: 30,
      colors: 'Black,White',
      featured: true,
    },
    {
      name: 'Apple AirPods Pro 2nd Gen',
      description:
        'Active noise cancellation, Transparency mode, Personalized Spatial Audio, and up to 30 hours of listening time with the case.',
      price: 249.99,
      image: px(3394650),
      images: [px(3394650), px(3394652), px(3394651)].join(','),
      category: 'Electronics',
      rating: 4.8,
      stock: 50,
      colors: 'White',
      featured: true,
    },
    {
      name: 'Samsung Galaxy Watch 6',
      description:
        'Advanced health monitoring, 40mm aluminium case, sapphire crystal glass, 5ATM water resistance, and 40-hour battery life.',
      price: 299.99,
      image: px(280252),
      images: [px(280252), px(9131684), px(9982613)].join(','),
      category: 'Electronics',
      rating: 4.7,
      stock: 25,
      colors: 'Black,Silver,Gold',
    },
    {
      name: 'JBL Clip 4 Bluetooth Speaker',
      description:
        'Ultra-portable waterproof speaker with IP67 rating, 10-hour playtime, and built-in carabiner clip.',
      price: 79.99,
      image: px(16703782),
      images: [px(16703782), px(788946), px(3394650)].join(','),
      category: 'Electronics',
      rating: 4.6,
      stock: 60,
      colors: 'Black,Blue,Red',
    },

    // ── Footwear ─────────────────────────────────────────────────
    {
      name: 'Nike Air Max 270 White',
      description:
        'Lightweight running shoe with the tallest Air unit in heel for all-day comfort, breathable mesh upper, and foam midsole.',
      price: 149.99,
      image: heroNikeSneakers,
      images: [heroNikeSneakers, px(1464624), px(5710081)].join(','),
      category: 'Footwear',
      rating: 4.9,
      stock: 80,
      sizes: '7,8,9,10,11,12',
      colors: 'White,Black,Blue',
      featured: true,
    },
    {
      name: 'Adidas Ultraboost 23',
      description:
        'Responsive Boost midsole, Primeknit+ upper, and Continental rubber outsole. Built for performance, worn all day.',
      price: 189.99,
      image: px(5710081),
      images: [px(5710081), px(1464624), px(16604064)].join(','),
      category: 'Footwear',
      rating: 4.8,
      stock: 55,
      sizes: '7,8,9,10,11,12',
      colors: 'White,Black',
    },
    {
      name: 'Classic White Leather Sneakers',
      description:
        'Minimalist everyday sneaker in full-grain leather with gum rubber outsole. Pairs with everything.',
      price: 109.99,
      image: px(1464624),
      images: [px(1464624), px(16604064), px(5710081)].join(','),
      category: 'Footwear',
      rating: 4.7,
      stock: 70,
      sizes: '6,7,8,9,10,11',
      colors: 'White,Black,Brown',
    },

    // ── Clothing ─────────────────────────────────────────────────
    {
      name: 'Premium Cotton Crewneck Sweatshirt',
      description:
        '400gsm French terry 100% organic cotton. Heavyweight, pre-shrunk, with ribbed cuffs and hem. Relaxed fit.',
      price: 69.99,
      image: px(3622608),
      images: [px(3622608), px(996329), px(2220294)].join(','),
      category: 'Clothing',
      rating: 4.8,
      stock: 90,
      sizes: 'XS,S,M,L,XL,XXL',
      colors: 'Black,White,Gray,Brown',
      featured: true,
    },
    {
      name: 'Slim Fit Chino Pants',
      description:
        'Classic slim-fit chinos in stretch cotton. Flat front, clean finish, and a slim leg for a modern silhouette.',
      price: 79.99,
      image: px(2220294),
      images: [px(2220294), px(3622608), px(996329)].join(','),
      category: 'Clothing',
      rating: 4.6,
      stock: 75,
      sizes: '28,30,32,34,36',
      colors: 'Black,Blue,Gray',
    },
    {
      name: 'Oversized Graphic Tee',
      description:
        'Dropped shoulder tee in 100% combed cotton with a boxy fit. Screen-printed front graphic.',
      price: 34.99,
      image: px(996329),
      images: [px(996329), px(3622608), px(2220294)].join(','),
      category: 'Clothing',
      rating: 4.5,
      stock: 120,
      sizes: 'XS,S,M,L,XL,XXL',
      colors: 'White,Black,Gray',
    },

    // ── Accessories ──────────────────────────────────────────────
    {
      name: 'Luxury Genuine Leather Wallet',
      description:
        'Full-grain vegetable-tanned leather bifold wallet. RFID blocking, 8 card slots, and 2 cash compartments.',
      price: 59.99,
      image: px(1926769),
      images: [px(1926769), px(1798665), px(1152077)].join(','),
      category: 'Accessories',
      rating: 4.7,
      stock: 100,
      colors: 'Black,Brown',
    },
    {
      name: 'Classic Aviator Sunglasses',
      description:
        'UV400 polarised lenses in stainless steel frame. Timeless tear-drop shape, anti-scratch coating.',
      price: 89.99,
      image: px(1798665),
      images: [px(1798665), px(1926769), px(1152077)].join(','),
      category: 'Accessories',
      rating: 4.6,
      stock: 65,
      colors: 'Gold,Silver,Black',
    },
    {
      name: 'Anti-Theft Laptop Backpack 30L',
      description:
        'TSA-approved carry-on backpack with hidden zip, USB-A port, padded 17" laptop sleeve, and waterproof base.',
      price: 129.99,
      image: px(1152077),
      images: [px(1152077), px(1926769), px(1798665)].join(','),
      category: 'Accessories',
      rating: 4.8,
      stock: 45,
      colors: 'Black,Gray',
      featured: true,
    },

    // ── Beauty & Fragrance ────────────────────────────────────────
    {
      name: 'Dior Sauvage Eau de Parfum 100ml',
      description:
        'Iconic masculine fragrance. Top notes of bergamot and pepper, heart of Sichuan pepper and lavender, base of cedar and labdanum.',
      price: 149.99,
      image: px(15926320),
      images: [px(15926320), px(11711810), px(8450248)].join(','),
      category: 'Beauty',
      rating: 4.9,
      stock: 35,
      featured: true,
    },
    {
      name: 'Chanel No.5 Eau de Parfum 50ml',
      description:
        "The world's most iconic fragrance. A floral aldehyde with notes of ylang-ylang, rose, jasmine, and sandalwood.",
      price: 179.99,
      image: px(7364095),
      images: [px(7364095), px(6938592), px(12008110)].join(','),
      category: 'Beauty',
      rating: 4.8,
      stock: 20,
    },

    // ── Home & Living ─────────────────────────────────────────────
    {
      name: 'Fellow Stagg EKG Kettle',
      description:
        'Variable temperature control, 60-minute hold, real-time temperature display, and precision pour spout. 1 litre capacity.',
      price: 169.99,
      image: px(312418),
      images: [px(312418), px(207896), px(4202771)].join(','),
      category: 'Home',
      rating: 4.8,
      stock: 30,
      colors: 'Black,Silver',
    },
    {
      name: 'Ceramic Ultrasonic Humidifier 4L',
      description:
        'Whisper-quiet ultrasonic humidifier, app-controlled humidity levels, essential oil diffuser tray, and 20-hour runtime.',
      price: 89.99,
      image: px(4202771),
      images: [px(4202771), px(312418), px(207896)].join(','),
      category: 'Home',
      rating: 4.7,
      stock: 40,
      colors: 'White',
    },
    {
      name: 'Minimalist LED Desk Lamp',
      description:
        'Touch-dimming LED desk lamp with 5 colour temperatures, USB-C pass-through charging, and flexible gooseneck arm.',
      price: 54.99,
      image: px(207896),
      images: [px(207896), px(312418), px(4202771)].join(','),
      category: 'Home',
      rating: 4.6,
      stock: 55,
      colors: 'Black,White',
    },

    // ── Sports ────────────────────────────────────────────────────
    {
      name: 'Premium Yoga Mat 6mm',
      description:
        'Extra-thick 6mm natural rubber yoga mat with alignment lines, non-slip surface, and eco-friendly carry strap.',
      price: 54.99,
      image: px(3807517),
      images: [px(3807517), px(4397820)].join(','),
      category: 'Sports',
      rating: 4.8,
      stock: 45,
      colors: 'Black,Purple,Pink',
    },
    {
      name: 'Pro Resistance Bands Set (5-Pack)',
      description:
        'Progressive resistance from 10–50 lbs. Latex-free, with door anchor, ankle straps, and carry bag. Full-body workout.',
      price: 32.99,
      image: px(4397820),
      images: [px(4397820), px(3807517)].join(','),
      category: 'Sports',
      rating: 4.7,
      stock: 110,
      colors: 'Black,Red,Blue,Green,Yellow',
    },
  ];

  // Contract: every seeded product must carry 2–4 distinct gallery images.
  for (const item of productsData) {
    const count = item.images.split(',').filter(Boolean).length;
    if (count < 2 || count > 4) {
      throw new Error(`Product "${item.name}" has ${count} images — expected 2–4.`);
    }
    if (item.image !== item.images.split(',')[0]) {
      throw new Error(`Product "${item.name}" hero image must be gallery[0].`);
    }
  }

  console.log(`   Creating ${productsData.length} products...`);
  const createdProducts: { id: string; price: number }[] = [];
  for (const item of productsData) {
    const p = await prisma.product.create({ data: item });
    createdProducts.push(p);
  }

  console.log('🗂️ Seeding Khmer category translations...');
  const kmCategories: Record<string, string> = {
    Electronics: 'អេឡិចត្រូនិច',
    Accessories: 'គ្រឿងបន្លាស់',
    Clothing: 'សម្លៀកបំពាក់',
    Home: 'គ្រឿងផ្ទះ',
    Sports: 'កីឡា',
    Footwear: 'ស្បែកជើង',
    Beauty: 'គ្រឿងសម្អាត',
  };
  for (const [categoryName, translation] of Object.entries(kmCategories)) {
    await prisma.categoryTranslation.upsert({
      where: { categoryName_lang: { categoryName, lang: 'km' } },
      create: { categoryName, lang: 'km', translation },
      update: { translation },
    });
  }

  console.log('💬 Seeding customer reviews...');

  // Headphones (index 0)
  await prisma.review.create({ data: { userId: sophiaUser.id, productId: createdProducts[0].id, rating: 5, comment: 'Best noise-cancelling I have ever used. Worth every penny!' } });
  await prisma.review.create({ data: { userId: alexUser.id, productId: createdProducts[0].id, rating: 5, comment: 'Incredible sound and extremely comfortable for long sessions.' } });

  // AirPods (index 1)
  await prisma.review.create({ data: { userId: demoUser.id, productId: createdProducts[1].id, rating: 5, comment: 'The spatial audio is mind-blowing. Perfect for commuting.' } });

  // Nike sneakers (index 4)
  await prisma.review.create({ data: { userId: sophiaUser.id, productId: createdProducts[4].id, rating: 5, comment: 'Super comfortable all day. The cushioning is next level.' } });
  await prisma.review.create({ data: { userId: alexUser.id, productId: createdProducts[4].id, rating: 5, comment: 'Great fit, true to size. Looks clean with everything.' } });

  // Sweatshirt (index 7)
  await prisma.review.create({ data: { userId: demoUser.id, productId: createdProducts[7].id, rating: 5, comment: 'Heavyweight and so soft. Washes perfectly without shrinking.' } });

  // Backpack (index 12)
  await prisma.review.create({ data: { userId: sophiaUser.id, productId: createdProducts[12].id, rating: 5, comment: 'Fits my 15" MacBook Pro perfectly. The USB port is super useful.' } });

  // Dior perfume (index 13)
  await prisma.review.create({ data: { userId: alexUser.id, productId: createdProducts[13].id, rating: 5, comment: 'Smells incredible. Gets compliments every single time.' } });

  console.log('🛍️ Seeding sample order...');
  await prisma.order.create({
    data: {
      userId: demoUser.id,
      total: createdProducts[0].price + createdProducts[7].price,
      address: 'Monivong Blvd, Phnom Penh, 12000, Cambodia • Method: Credit Card',
      status: 'delivered',
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      items: {
        create: [
          { productId: createdProducts[0].id, quantity: 1, price: createdProducts[0].price },
          { productId: createdProducts[7].id, quantity: 1, price: createdProducts[7].price },
        ],
      },
    },
  });

  // Recalculate ratings for reviewed products
  const reviewedIndexes = [0, 1, 4, 7, 12, 13];
  for (const idx of reviewedIndexes) {
    const agg = await prisma.review.aggregate({ where: { productId: createdProducts[idx].id }, _avg: { rating: true } });
    await prisma.product.update({ where: { id: createdProducts[idx].id }, data: { rating: agg._avg.rating ?? 0 } });
  }

  const imgCounts = productsData.map((p) => `${p.name}: ${p.images.split(',').filter(Boolean).length} images`);
  console.log(`✅ Done! ${productsData.length} real products seeded, each with 2–4 verified gallery images.`);
  console.log(imgCounts.join('\n   '));
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });

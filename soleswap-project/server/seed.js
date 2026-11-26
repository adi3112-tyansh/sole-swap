/**
 * Seed Script: Populates database with realistic streetwear sneakers,
 * verified sellers, sample reviews, historical price trend data, and demo purchases.
 */
const bcrypt = require('bcryptjs');
const db = require('./db/database');

function seedDatabase() {
  console.log('⚡ Starting SoleSwap database seeding...');

  // Clear existing data safely
  db.exec(`
    DELETE FROM price_history;
    DELETE FROM reviews;
    DELETE FROM wishlists;
    DELETE FROM orders;
    DELETE FROM sneakers;
    DELETE FROM users;
  `);

  const passwordHash = bcrypt.hashSync('password123', 10);

  // 1. Seed Users
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password, avatar, bio)
    VALUES (?, ?, ?, ?, ?)
  `);

  const userAlex = insertUser.run(
    'Alex Chen',
    'alex@soleswap.com',
    passwordHash,
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
    'Sneaker archivist & OG collector based in Mumbai. All pairs 100% authenticated.'
  );

  const userMarcus = insertUser.run(
    'Marcus Vance',
    'marcus@soleswap.com',
    passwordHash,
    'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&auto=format&fit=crop&q=80',
    'Streetwear stylist & sneaker flipper. Curating rare silhouettes since 2018.'
  );

  const userPriya = insertUser.run(
    'Priya Sharma',
    'priya@soleswap.com',
    passwordHash,
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    'Deadstock enthusiast and runner. Selling pristine pairs from personal collection.'
  );

  const userDemo = insertUser.run(
    'College Sneakerhead',
    'demo@soleswap.com',
    passwordHash,
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    'Computer Science 2nd Year student & casual sneaker trader. Ready to swap!'
  );

  const uAlex = Number(userAlex.lastInsertRowid);
  const uMarcus = Number(userMarcus.lastInsertRowid);
  const uPriya = Number(userPriya.lastInsertRowid);
  const uDemo = Number(userDemo.lastInsertRowid);

  console.log('✅ Users created: Alex, Marcus, Priya, and Demo');

  // 2. Seed 22 Sample Sneakers
  const insertSneaker = db.prepare(`
    INSERT INTO sneakers (
      title, brand, model, colorway, size, condition, category,
      price, original_price, description, primary_image, images, seller_id, views
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const sneakerList = [
    {
      title: 'Air Jordan 1 High OG Chicago "Lost & Found"',
      brand: 'Jordan',
      model: 'Air Jordan 1 High',
      colorway: 'Varsity Red/Black/Sail',
      size: 9.5,
      condition: 'New',
      category: 'Basketball',
      price: 28500,
      original_price: 16995,
      description: 'Brand new deadstock in original box with vintage receipt and replacement extra laces. Iconic 1985 silhouette remastered with cracked leather aesthetic.',
      primary_image: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uAlex,
      views: 342
    },
    {
      title: 'Travis Scott x Air Jordan 1 Retro Low OG "Reverse Mocha"',
      brand: 'Jordan',
      model: 'Air Jordan 1 Low',
      colorway: 'Sail/University Red/Ridgerock',
      size: 10,
      condition: 'Like New',
      category: 'Limited',
      price: 89000,
      original_price: 13995,
      description: 'Worn only once indoors for photoshoot. Reverse oversized Swoosh, Cactus Jack heel embroidery, premium suede and nubuck. Includes all 4 lace options.',
      primary_image: 'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uMarcus,
      views: 780
    },
    {
      title: 'Nike Dunk Low "Panda"',
      brand: 'Nike',
      model: 'Dunk Low',
      colorway: 'Black/White',
      size: 8.5,
      condition: 'New',
      category: 'Lifestyle',
      price: 9499,
      original_price: 8695,
      description: 'The versatile everyday rotation king. Clean monochrome colorblocking, comfortable cupsole cushioning, factory laced with tags intact.',
      primary_image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uPriya,
      views: 512
    },
    {
      title: 'Adidas Yeezy Boost 350 V2 "Onyx"',
      brand: 'Yeezy',
      model: 'Yeezy Boost 350 V2',
      colorway: 'Core Black/Onyx',
      size: 10.5,
      condition: 'New',
      category: 'Lifestyle',
      price: 24999,
      original_price: 21999,
      description: 'Re-engineered Primeknit upper in deep pitch black with translucent monofilament post-dyed side stripe. Full-length Boost midsole underfoot.',
      primary_image: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uAlex,
      views: 410
    },
    {
      title: 'New Balance 550 "White Green"',
      brand: 'New Balance',
      model: '550',
      colorway: 'White/Team Forest Green',
      size: 9,
      condition: 'Like New',
      category: 'Lifestyle',
      price: 8999,
      original_price: 10999,
      description: 'Vintage 1989 basketball low-top. Premium perforated leather with retro accents. Gently worn twice, no crease marks.',
      primary_image: 'https://images.unsplash.com/photo-1539185441755-769473a23570?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1539185441755-769473a23570?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uMarcus,
      views: 289
    },
    {
      title: 'New Balance 9060 "Rain Cloud Grey"',
      brand: 'New Balance',
      model: '9060',
      colorway: 'Rain Cloud/Castlerock',
      size: 10,
      condition: 'New',
      category: 'Running',
      price: 15499,
      original_price: 15999,
      description: 'Futuristic chunky silhouette blending 99X series DNA with Y2K tech runner aesthetics. ABZORB and SBS dual-density cushioning.',
      primary_image: 'https://images.unsplash.com/photo-1512374382149-233c42b661ac?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1512374382149-233c42b661ac?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uPriya,
      views: 198
    },
    {
      title: 'Air Jordan 4 Retro "Military Black"',
      brand: 'Jordan',
      model: 'Air Jordan 4',
      colorway: 'White/Black/Neutral Grey',
      size: 9.5,
      condition: 'New',
      category: 'Basketball',
      price: 36000,
      original_price: 17995,
      description: 'Deadstock Air Jordan 4 in the cleanest modern colorway. Smooth white leather, grey suede mudguard, black TPU wings and heel counter.',
      primary_image: 'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uAlex,
      views: 620
    },
    {
      title: 'Adidas Samba Classic OG',
      brand: 'Adidas',
      model: 'Samba OG',
      colorway: 'Cloud White/Core Black/Gum',
      size: 8,
      condition: 'Used',
      category: 'Lifestyle',
      price: 6499,
      original_price: 9999,
      description: 'Timeless terrace icon. Lightly used, suede T-toe has slight natural patina, gum sole has 95% tread remaining. Super comfortable.',
      primary_image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uMarcus,
      views: 310
    },
    {
      title: "Nike Air Force 1 '07 \"Triple White\"",
      brand: 'Nike',
      model: 'Air Force 1',
      colorway: 'White/White',
      size: 9,
      condition: 'New',
      category: 'Lifestyle',
      price: 7499,
      original_price: 8195,
      description: 'The legendary uptown sneaker. Crisp stitched leather overlays, Nike Air encapsulation in heel, metal dubrae lace lock.',
      primary_image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uPriya,
      views: 450
    },
    {
      title: 'Air Jordan 3 Retro "White Cement Reimagined"',
      brand: 'Jordan',
      model: 'Air Jordan 3',
      colorway: 'Summit White/Fire Red/Cement Grey',
      size: 10,
      condition: 'New',
      category: 'Basketball',
      price: 26500,
      original_price: 19295,
      description: 'Exact 1988 specifications. Pre-yellowed vintage midsole, classic elephant print wrapping toe and heel, Nike Air branding on heel tab.',
      primary_image: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uAlex,
      views: 335
    },
    {
      title: 'Adidas Yeezy Slide "Onyx"',
      brand: 'Yeezy',
      model: 'Yeezy Slide',
      colorway: 'Onyx',
      size: 9,
      condition: 'New',
      category: 'Lifestyle',
      price: 8499,
      original_price: 6999,
      description: 'Minimalist injection-molded EVA foam construction for lightweight resilience. Deep horizontal tread grooves for instant comfort.',
      primary_image: 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uMarcus,
      views: 490
    },
    {
      title: 'Puma Suede Classic XXI',
      brand: 'Puma',
      model: 'Suede Classic',
      colorway: 'Puma Black/Puma White',
      size: 8.5,
      condition: 'Like New',
      category: 'Skateboarding',
      price: 4999,
      original_price: 6999,
      description: 'The authentic b-boy classic that changed hip hop culture. Rich full-suede upper with contrast Formstrip and metallic gold branding.',
      primary_image: 'https://images.unsplash.com/photo-1579338559194-a162d19bf842?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1579338559194-a162d19bf842?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uPriya,
      views: 180
    },
    {
      title: 'New Balance 2002R "Protection Pack Rain Cloud"',
      brand: 'New Balance',
      model: '2002R',
      colorway: 'Rain Cloud/Magnet',
      size: 9.5,
      condition: 'New',
      category: 'Lifestyle',
      price: 18999,
      original_price: 14999,
      description: 'Distressed layered jagged suede design that took streetwear by storm. N-ergy shock absorption and Stability Web arch support.',
      primary_image: 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uAlex,
      views: 390
    },
    {
      title: "Nike SB Dunk Low \"Jarritos\"",
      brand: 'Nike',
      model: 'SB Dunk Low',
      colorway: 'Phantom/Safety Orange/Malachite',
      size: 10,
      condition: 'New',
      category: 'Limited',
      price: 42000,
      original_price: 11995,
      description: 'Collab with Mexican soda icon Jarritos. Burlap canvas overlays that tear away to reveal vibrant safety orange suede beneath.',
      primary_image: 'https://images.unsplash.com/photo-1597045566677-8cf032ed6634?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1597045566677-8cf032ed6634?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uMarcus,
      views: 710
    },
    {
      title: 'Puma MB.01 "Rick and Morty"',
      brand: 'Puma',
      model: 'MB.01',
      colorway: 'Jasmine Green/Nrgy Red',
      size: 9,
      condition: 'Like New',
      category: 'Basketball',
      price: 19500,
      original_price: 12999,
      description: 'Mismatched neon colorways honoring Rick Sanchez and Morty Smith. Nitro foam injected midsole and custom character tongue art.',
      primary_image: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uPriya,
      views: 340
    },
    {
      title: 'Nike Kobe 6 Protro "Reverse Grinch"',
      brand: 'Nike',
      model: 'Kobe 6 Protro',
      colorway: 'Bright Crimson/Black/Electric Green',
      size: 10.5,
      condition: 'New',
      category: 'Basketball',
      price: 39000,
      original_price: 16995,
      description: 'Mamba mentality in its fiercest execution. Reptilian scale polyurethane upper, responsive Zoom Turbo unit, Kobe signature on heel counter.',
      primary_image: 'https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uAlex,
      views: 580
    },
    {
      title: 'Adidas Originals Gazelle Indoor',
      brand: 'Adidas',
      model: 'Gazelle Indoor',
      colorway: 'Blue Fusion/Cloud White/Gold Metallic',
      size: 8.5,
      condition: 'New',
      category: 'Lifestyle',
      price: 9200,
      original_price: 10999,
      description: 'Rich suede upper paired with a semi-translucent gum rubber cupsole that wraps the foot. Vibrant streetwear darling.',
      primary_image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uMarcus,
      views: 220
    },
    {
      title: 'Air Jordan 11 Retro "Gratitude"',
      brand: 'Jordan',
      model: 'Air Jordan 11',
      colorway: 'White/Black/Metallic Gold',
      size: 11,
      condition: 'New',
      category: 'Basketball',
      price: 24900,
      original_price: 20995,
      description: 'Luxe tumbled leather replaced traditional mesh, lustrous patent leather rand, icy translucent tinted rubber outsole with carbon fiber plate.',
      primary_image: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uAlex,
      views: 295
    },
    {
      title: 'Nike Dunk Low "Medium Olive"',
      brand: 'Nike',
      model: 'Dunk Low',
      colorway: 'White/Medium Olive',
      size: 8,
      condition: 'Used',
      category: 'Lifestyle',
      price: 7999,
      original_price: 8995,
      description: 'Earthy tone dunk low. Smooth white base with muted olive leather overlays. Condition 8.5/10 with minimal heel drag.',
      primary_image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uPriya,
      views: 275
    },
    {
      title: 'New Balance 990v6 "Castlerock Grey"',
      brand: 'New Balance',
      model: '990v6',
      colorway: 'Grey/Castlerock',
      size: 10,
      condition: 'New',
      category: 'Running',
      price: 22999,
      original_price: 24999,
      description: 'Made in USA craftsmanship. FuelCell foam midsole cushioning propels you forward. Premium pigskin suede and breathable mesh upper.',
      primary_image: 'https://images.unsplash.com/photo-1539185441755-769473a23570?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1539185441755-769473a23570?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uMarcus,
      views: 315
    },
    {
      title: 'Puma RS-X Efekt "Electric Lime"',
      brand: 'Puma',
      model: 'RS-X',
      colorway: 'Puma Black/Electric Lime/Cyber',
      size: 9,
      condition: 'New',
      category: 'Lifestyle',
      price: 6999,
      original_price: 8999,
      description: 'Chunky retro-futurism with neon volt highlights. Running System technology cushioning for all-day comfort and street appeal.',
      primary_image: 'https://images.unsplash.com/photo-1579338559194-a162d19bf842?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1579338559194-a162d19bf842?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uPriya,
      views: 240
    },
    {
      title: 'Nike Air Max 1 \'86 OG "Big Bubble"',
      brand: 'Nike',
      model: 'Air Max 1',
      colorway: 'White/University Red/Neutral Grey',
      size: 9.5,
      condition: 'Like New',
      category: 'Running',
      price: 11999,
      original_price: 13995,
      description: 'The holy grail Tinker Hatfield design resurrected with the larger original four-chamber visible Air unit. Authentic collector pair.',
      primary_image: 'https://images.unsplash.com/photo-1512374382149-233c42b661ac?w=800&auto=format&fit=crop&q=80',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1512374382149-233c42b661ac?w=800&auto=format&fit=crop&q=80'
      ]),
      seller_id: uAlex,
      views: 405
    }
  ];

  const sneakerIds = [];
  const insertPriceHistory = db.prepare(`
    INSERT INTO price_history (sneaker_id, record_date, price) VALUES (?, ?, ?)
  `);

  for (const s of sneakerList) {
    const res = insertSneaker.run(
      s.title, s.brand, s.model, s.colorway, s.size, s.condition,
      s.category, s.price, s.original_price, s.description,
      s.primary_image, s.images, s.seller_id, s.views
    );
    const id = Number(res.lastInsertRowid);
    sneakerIds.push(id);

    // Seed realistic 6-month price trends for Chart.js
    const p = s.price;
    const dates = ['6M Ago', '4M Ago', '3M Ago', '2M Ago', '1M Ago', 'Current'];
    const multipliers = [0.88, 0.92, 0.90, 0.95, 1.02, 1.0];
    dates.forEach((date, idx) => {
      insertPriceHistory.run(id, date, Math.round(p * multipliers[idx]));
    });
  }

  console.log(`✅ Seeded ${sneakerList.length} authentic hyped sneakers with price history`);

  // 3. Seed Reviews
  const insertReview = db.prepare(`
    INSERT INTO reviews (sneaker_id, user_id, rating, comment)
    VALUES (?, ?, ?, ?)
  `);

  insertReview.run(sneakerIds[0], uMarcus, 5, 'Shipped double-boxed in mint condition. The leather smell is unreal, 100% verified authentic!');
  insertReview.run(sneakerIds[0], uPriya, 5, 'Grail acquired. Seamless checkout and lightning-fast verification on SoleSwap.');
  insertReview.run(sneakerIds[1], uAlex, 5, 'Incredible pair! Suede is buttery smooth, comes with all 4 lace sets as described.');
  insertReview.run(sneakerIds[2], uDemo, 4, 'Great daily beater. Fast shipping, fits true to size.');
  insertReview.run(sneakerIds[3], uPriya, 5, 'Onyx colorway goes with literally every outfit. The Boost comfort is unmatched.');
  insertReview.run(sneakerIds[4], uAlex, 5, 'Clean retro aesthetic. Solid seller!');

  console.log('✅ Seeded user reviews and ratings');

  // 4. Seed Wishlist items
  const insertWish = db.prepare('INSERT INTO wishlists (user_id, sneaker_id) VALUES (?, ?)');
  insertWish.run(uDemo, sneakerIds[0]); // Demo user wishlists Chicago 1s
  insertWish.run(uDemo, sneakerIds[1]); // Demo user wishlists Travis Scott Lows
  insertWish.run(uDemo, sneakerIds[6]); // Demo user wishlists AJ4 Military Black

  // 5. Seed Prior Purchase for Demo User (so "Resell this pair" works immediately!)
  // Mark sneakerIds[8] (Nike Air Force 1) as purchased by Demo user
  const demoSneakerId = sneakerIds[8];
  db.prepare('UPDATE sneakers SET is_sold = 1 WHERE id = ?').run(demoSneakerId);

  const insertOrder = db.prepare(`
    INSERT INTO orders (
      order_number, buyer_id, sneaker_id, price, shipping_fee, total_amount,
      shipping_name, shipping_address, shipping_city, shipping_pincode, shipping_phone,
      payment_method, payment_status, order_status, is_resold
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertOrder.run(
    'SS-INIT-8841',
    uDemo,
    demoSneakerId,
    7499,
    0,
    7499,
    'College Sneakerhead',
    'Room 402, Ramanujan Hostel, Tech Campus',
    'Bengaluru',
    '560001',
    '+91 98765 43210',
    'UPI',
    'Completed',
    'Delivered',
    0
  );

  console.log('✅ Seeded demo purchase ready for testing "Resell this pair"');
  console.log('🎉 Seeding completed successfully!');
}

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;

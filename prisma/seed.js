// DBS module — seeds PostgreSQL database easybuy_dbs (full catalog, same as WEB demo data)
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

/** Remove demo rows so `npx prisma db seed` can run more than once safely. */
async function resetDemoData() {
  await prisma.order.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.adminReview.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.uploadRequest.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.message.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
}

async function main() {
  console.log(' Seeding easybuy_dbs...\n');

  // ─── Users ──────────────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('Admin123!', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@easybuy.com' },
    update: { name: 'EB', password: adminPassword },
    create: {
      name: 'EB',
      email: 'admin@easybuy.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  const studentPassword = await bcrypt.hash('User123!', 12);
  // CST student ID: 02 + year (25=1st, 24=2nd, 23=3rd, 22=4th) + unique suffix → studentid.cst@rub.edu.bt
  const studentDefs = [
    { key: 'norzin', name: 'Norzin Wangmo', email: '02250359.cst@rub.edu.bt', year: '1st' },
    { key: 'pelden', name: 'Pelden Choda Wangchuk', email: '02250418.cst@rub.edu.bt', year: '1st' },
    { key: 'kinley', name: 'Kinley Wangmo', email: '02240256.cst@rub.edu.bt', year: '2nd' },
    { key: 'sonam', name: 'Sonam Wangchuk', email: '02240371.cst@rub.edu.bt', year: '2nd' },
    { key: 'tenzin', name: 'Tenzin Rabten', email: '02230132.cst@rub.edu.bt', year: '3rd' },
    { key: 'tshewang', name: 'Tshewang Lhamo', email: '02230264.cst@rub.edu.bt', year: '3rd' },
    { key: 'sangay', name: 'Sangay Wangchuk', email: '02220023.cst@rub.edu.bt', year: '4th' },
    { key: 'kuenzang', name: 'Kuenzang Dolkar', email: '02220189.cst@rub.edu.bt', year: '4th' },
  ];

  const sellers = {};
  for (const s of studentDefs) {
    sellers[s.key] = await prisma.user.upsert({
      where: { email: s.email },
      update: { name: s.name, password: studentPassword },
      create: {
        name: s.name,
        email: s.email,
        password: studentPassword,
        role: 'USER',
      },
    });
  }

  const norzin = sellers.norzin;
  const kinley = sellers.kinley;
  const tenzin = sellers.tenzin;
  const pelden = sellers.pelden;

  console.log(` Users seeded (${studentDefs.length} CST students + EB admin)`);

  // ─── Categories ─────────────────────────────────────────────────────────────
  const categoriesData = [
    { name: 'Electronics', slug: 'electronics', description: 'Phones, laptops, chargers — pre-loved tech for CST students' },
    { name: 'Sports', slug: 'sports', description: 'Sports gear for campus life in Bhutan' },
    { name: 'Home & Kitchen', slug: 'home-kitchen', description: 'Hostel and room essentials' },
    { name: 'Fashion', slug: 'fashion', description: 'Clothing and accessories' },
    { name: 'Clothing', slug: 'clothing', description: 'Gho, kira, jackets, and everyday wear' },
    { name: 'Books', slug: 'books', description: 'Textbooks and study materials' },
  ];

  const categories = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categories[cat.slug] = created;
  }

  console.log(' Categories seeded');

  await resetDemoData();
  console.log(' Cleared previous demo products, orders, payments, etc.\n');

  // ─── Products (Bhutan / CST — second-hand friendly prices in Nu.) ─────────────
  // imageUrl left null — add your own photos via admin or edit listing later.
  const sellerRotation = [
    'norzin',
    'kinley',
    'tenzin',
    'sangay',
    'pelden',
    'sonam',
    'tshewang',
    'kuenzang',
  ];

  const productCatalog = [
    // ── Electronics (10) ──
    {
      key: 'headphones',
      name: 'Wireless Headphones (Pre-loved)',
      description:
        'Good condition Bluetooth headphones. Ideal for hostel study and online classes. Pickup on CST campus, Thimphu.',
      price: 850,
      category: 'electronics',
    },
    {
      key: 'laptop',
      name: 'Student Laptop 14" (8GB / 256GB)',
      description:
        'Second-hand laptop for assignments and coding. Pending admin approval — add your photos when ready.',
      price: 18500,
      category: 'electronics',
      published: false,
    },
    {
      name: 'Samsung Galaxy A14 (Used)',
      description: 'Dual SIM, 64GB. Works with B-Mobile/TashiCell. Minor scratches on back.',
      price: 6500,
      category: 'electronics',
    },
    {
      name: 'Bluetooth Speaker (Hostel)',
      description: 'Compact speaker for dorm rooms. USB charging cable included.',
      price: 1200,
      category: 'electronics',
    },
    {
      name: 'Scientific Calculator TI-30',
      description: 'Required for CST modules. Works perfectly — selling after graduation.',
      price: 350,
      category: 'electronics',
    },
    {
      name: 'USB-C Laptop Charger 65W',
      description: 'Adapter and 2m cable. Fits most student laptops.',
      price: 280,
      stock: 2,
      category: 'electronics',
    },
    {
      name: 'Power Bank 20000mAh',
      description: 'Handy during power cuts. Two USB ports, good battery health.',
      price: 520,
      category: 'electronics',
    },
    {
      name: 'USB Wireless Mouse',
      description: 'Quiet clicks, small receiver included. Lightly used one semester.',
      price: 220,
      category: 'electronics',
    },
    {
      name: '32GB USB Flash Drive',
      description: 'For assignments and project backups. Formatted and ready to use.',
      price: 180,
      category: 'electronics',
    },
    {
      name: 'Webcam for Online Classes',
      description: '720p clip-on webcam with mic. Works on Windows and Mac.',
      price: 650,
      category: 'electronics',
    },

    // ── Sports (10) ──
    {
      key: 'shoes',
      name: 'Campus Running Shoes (Size 9)',
      description: 'Light trainers for jogs around CST or weekend walks in Thimphu.',
      price: 480,
      category: 'sports',
    },
    {
      name: 'Football Boots (Size 42)',
      description: 'Used one season on CST ground. Studs still good.',
      price: 550,
      category: 'sports',
    },
    {
      name: 'Badminton Racket + Shuttlecocks',
      description: 'Racket with cover and 6 shuttles. Indoor games after class.',
      price: 380,
      category: 'sports',
    },
    {
      name: 'Yoga Mat (Hostel)',
      description: 'Non-slip mat for dorm workouts. Clean and rolled with strap.',
      price: 200,
      category: 'sports',
    },
    {
      name: 'Bicycle for Campus Commute',
      description: 'Mountain bike, gears OK. Lock included for Thimphu–CST rides.',
      price: 2500,
      category: 'sports',
    },
    {
      name: 'Indoor Basketball',
      description: 'Size 7, good grip. Used in college gym sessions.',
      price: 420,
      category: 'sports',
    },
    {
      name: 'Cricket Bat (Used)',
      description: 'Lightweight bat with cover. Casual weekend matches.',
      price: 480,
      category: 'sports',
    },
    {
      name: 'Swimming Goggles',
      description: 'Anti-fog lenses. Used at school pool training.',
      price: 150,
      category: 'sports',
    },
    {
      name: 'Trekking Poles (Pair)',
      description: 'Adjustable poles for hikes near Dochula or Cheri. Lightly used.',
      price: 720,
      category: 'sports',
    },
    {
      name: 'Table Tennis Paddle Set',
      description: 'Two paddles and 3 balls. Great for hostel recreation room.',
      price: 340,
      category: 'sports',
    },

    // ── Home & Kitchen (10) ──
    {
      name: 'Electric Kettle 1.5L',
      description: 'Fast boil for suja and instant noodles. Bhutan power plug.',
      price: 320,
      category: 'home-kitchen',
    },
    {
      name: 'LED Study Desk Lamp',
      description: 'Adjustable brightness for late-night study. Adapter included.',
      price: 180,
      stock: 2,
      category: 'home-kitchen',
    },
    {
      name: 'Rice Cooker 1.8L',
      description: 'Feeds 2–3 students. Non-stick pot, one year in shared kitchen.',
      price: 420,
      category: 'home-kitchen',
    },
    {
      name: 'Mini Fridge (Hostel Size)',
      description: 'Compact fridge for drinks and snacks. Works well, selling before moving hostel.',
      price: 2800,
      category: 'home-kitchen',
    },
    {
      name: 'Non-stick Pan Set (2 pieces)',
      description: 'For eggs and quick meals in dorm. Handles intact, no major scratches.',
      price: 380,
      category: 'home-kitchen',
    },
    {
      name: 'Thermos Flask 1L',
      description: 'Keeps tea hot for morning classes. Small dent on outside only.',
      price: 240,
      category: 'home-kitchen',
    },
    {
      name: 'Meal Prep Containers (Set of 5)',
      description: 'Microwave-safe boxes for packed lunch to campus.',
      price: 160,
      category: 'home-kitchen',
    },
    {
      name: 'Electric Iron',
      description: 'For gho/kira touch-ups before formal events. Steam function works.',
      price: 450,
      category: 'home-kitchen',
    },
    {
      name: 'Extension Cord (4 sockets)',
      description: 'Surge-safe cord for hostel desk setup. 2m length.',
      price: 190,
      category: 'home-kitchen',
    },
    {
      name: 'Kitchen Knife Set (3 knives)',
      description: 'Chef, utility, paring — sharp and cleaned. Block included.',
      price: 320,
      category: 'home-kitchen',
    },

    // ── Fashion (10) ──
    {
      name: 'CST College Hoodie',
      description: 'Warm hoodie with college print. Fits M–L. Thimphu winter friendly.',
      price: 450,
      category: 'fashion',
    },
    {
      name: 'Winter Jacket (Thimphu)',
      description: 'Thick jacket for cold semester. Zipper and pockets all working.',
      price: 650,
      category: 'fashion',
    },
    {
      name: 'Backpack (Laptop Compartment)',
      description: 'Rain-resistant. Fits 15" laptop and A4 folders.',
      price: 380,
      category: 'fashion',
    },
    {
      name: 'Casual Sneakers (Size 8)',
      description: 'Everyday campus shoes. Soles have plenty of wear left.',
      price: 420,
      category: 'fashion',
    },
    {
      name: 'Sunglasses',
      description: 'UV protection for bright days on campus. Case included.',
      price: 180,
      category: 'fashion',
    },
    {
      name: 'Leather Belt',
      description: 'Brown belt for formal wear with gho. Barely used.',
      price: 220,
      category: 'fashion',
    },
    {
      name: 'Wool Scarf',
      description: 'Hand-knit style scarf for morning walks in Thimphu.',
      price: 280,
      category: 'fashion',
    },
    {
      name: 'Beanie Hat',
      description: 'Warm hat for winter hostel mornings.',
      price: 120,
      category: 'fashion',
    },
    {
      name: 'Hostel Slippers',
      description: 'Comfortable indoor slippers. Washed and clean.',
      price: 90,
      category: 'fashion',
    },
    {
      name: 'Simple Wristwatch',
      description: 'Battery replaced last month. Good for exam timing.',
      price: 350,
      category: 'fashion',
    },

    // ── Clothing (10) ──
    {
      name: 'Traditional Kira (Gently Used)',
      description: 'Hand-me-down kira, good weave. Dry-cleaned after last event.',
      price: 1200,
      category: 'clothing',
    },
    {
      name: 'Men\'s Formal Gho Fabric Set',
      description: 'Complete set for conferences. Selling because I have a new one.',
      price: 900,
      category: 'clothing',
    },
    {
      name: 'Wonju (Inner Layer)',
      description: 'Comfortable wonju for daily college wear. Size M.',
      price: 380,
      category: 'clothing',
    },
    {
      name: 'Tego (Jacket Piece)',
      description: 'Matches dark blue kira. Worn a handful of times.',
      price: 520,
      category: 'clothing',
    },
    {
      name: 'Formal Leather Shoes',
      description: 'Polished shoes for presentations and ceremonies. Size 9.',
      price: 680,
      category: 'clothing',
    },
    {
      name: 'Cotton Half Kira',
      description: 'Light cotton kira for practice and informal events.',
      price: 750,
      category: 'clothing',
    },
    {
      name: 'School Socks (Pack of 5)',
      description: 'Black socks for uniform days. Gently used, clean.',
      price: 100,
      category: 'clothing',
    },
    {
      name: 'Rain Poncho',
      description: 'Folds small for bag. Essential for monsoon walks to class.',
      price: 140,
      category: 'clothing',
    },
    {
      name: 'Hand-woven Belt (Kera)',
      description: 'Colourful traditional belt. Small fray on one end.',
      price: 260,
      category: 'clothing',
    },
    {
      name: 'Tsholham Boots (Traditional)',
      description: 'Used boots for formal dress. Resoled once, still sturdy.',
      price: 1100,
      category: 'clothing',
    },

    // ── Books (10) ──
    {
      name: 'Engineering Mathematics Textbook',
      description: 'Previous semester edition. Light pencil notes, all pages intact.',
      price: 180,
      category: 'books',
    },
    {
      name: 'Bhutan History & Culture Reader',
      description: 'Useful for general courses and cultural units.',
      price: 120,
      category: 'books',
    },
    {
      name: 'IELTS Prep Books (Set of 3)',
      description: 'Reading, writing, practice tests. Finished exams in Thimphu.',
      price: 250,
      category: 'books',
    },
    {
      name: 'Programming in C (2nd-hand)',
      description: 'CST computer science staple. Cover worn, pages clean.',
      price: 150,
      category: 'books',
    },
    {
      name: 'Physics Fundamentals Textbook',
      description: 'First-year physics. Diagrams highlighted for revision.',
      price: 200,
      category: 'books',
    },
    {
      name: 'Chemistry Lab Manual',
      description: 'Lab sheets mostly unused. Helpful for practical modules.',
      price: 160,
      category: 'books',
    },
    {
      name: 'Dzongkha Reader Level 2',
      description: 'Progress reader with exercises. Good for language class.',
      price: 130,
      category: 'books',
    },
    {
      name: 'Economics Textbook',
      description: 'Macro/micro basics edition used at CST. No missing chapters.',
      price: 190,
      category: 'books',
    },
    {
      name: 'Graphic Design Basics',
      description: 'Intro to layout and typography. Some project printouts inside.',
      price: 210,
      category: 'books',
    },
    {
      name: 'Novel — Bhutanese Author (Used)',
      description: 'English novel by local author. Leisure reading between semesters.',
      price: 95,
      category: 'books',
    },
  ];

  const products = {};
  for (const [index, item] of productCatalog.entries()) {
    const sellerKey =
      item.key === 'headphones'
        ? 'kinley'
        : item.key === 'shoes'
          ? 'tenzin'
          : item.key === 'laptop'
            ? 'pelden'
            : sellerRotation[index % sellerRotation.length];
    const created = await prisma.product.create({
      data: {
        name: item.name,
        description: item.description,
        price: item.price,
        stock: item.stock ?? 1,
        isPublished: item.published !== false,
        sellerId: sellers[sellerKey].id,
        categoryId: categories[item.category].id,
        imageUrl: null,
      },
    });
    if (item.key) products[item.key] = created;
  }

  const headphones = products.headphones;
  const shoes = products.shoes;
  const laptop = products.laptop;

  const perCategory = productCatalog.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {});
  console.log(` Products seeded (${productCatalog.length} listings, Nu. prices)`);
  Object.entries(perCategory).forEach(([cat, n]) => console.log(`   · ${cat}: ${n}`));

  const allProductRows = await prisma.product.findMany({ orderBy: { id: 'asc' } });
  const LISTING_FEE = 50;

  // ─── Product images (one primary image per product) ─────────────────────────
  await prisma.productImage.createMany({
    data: allProductRows.map((p) => ({
      productId: p.id,
      url: `https://placehold.co/600x400/0f766e/f8fafc?text=Product+${p.id}`,
      altText: p.name,
      isPrimary: true,
      sortOrder: 0,
    })),
  });
  console.log(` Product images seeded (${allProductRows.length})`);

  // ─── Messages ────────────────────────────────────────────────────────────────
  await prisma.message.createMany({
    data: [
      {
        content:
          'Hi! I am Norzin Wangmo. Are the Wireless Headphones still available? What condition are they in?',
        senderId: norzin.id,
        receiverId: kinley.id,
        productId: headphones.id,
        isRead: true,
      },
      {
        content:
          'Hi Norzin! Yes, the headphones are still available and work well. We can meet at CST cafeteria this week if you want to try them.',
        senderId: kinley.id,
        receiverId: norzin.id,
        productId: headphones.id,
        isRead: false,
      },
      {
        content: 'Is the refurbished laptop negotiable on price?',
        senderId: norzin.id,
        receiverId: pelden.id,
        productId: laptop.id,
        isRead: false,
      },
    ],
  });

  console.log(' Messages seeded');

  // ─── Upload requests (one per product — full listing workflow) ───────────────
  const uploadRequestsByProductId = {};
  for (const p of allProductRows) {
    let status = 'APPROVED';
    let note = 'Listing approved for EasyBuy campus marketplace';

    if (p.id === laptop.id) {
      status = 'PAYMENT_SUBMITTED';
      note = 'Fully refurbished with 6-month warranty.';
    } else if (!p.isPublished) {
      status = 'PENDING';
      note = 'Awaiting listing fee payment';
    } else if (p.id === shoes.id) {
      note = 'Brand new stock from supplier.';
    }

    const ur = await prisma.uploadRequest.create({
      data: {
        userId: p.sellerId,
        productId: p.id,
        status,
        note,
      },
    });
    uploadRequestsByProductId[p.id] = ur;
  }
  const pendingRequest = uploadRequestsByProductId[laptop.id];
  console.log(` Upload requests seeded (${allProductRows.length})`);

  // ─── Admin reviews (every approved listing) ─────────────────────────────────
  const approvedUploads = await prisma.uploadRequest.findMany({
    where: { status: 'APPROVED' },
  });
  for (const ur of approvedUploads) {
    await prisma.adminReview.create({
      data: {
        uploadRequestId: ur.id,
        adminId: admin.id,
        decision: 'APPROVED',
        reason:
          ur.productId === shoes.id
            ? 'Product looks legitimate. Good photos and description.'
            : 'Listing meets EasyBuy campus marketplace guidelines.',
      },
    });
  }
  console.log(` Admin reviews seeded (${approvedUploads.length})`);

  // ─── Payments (listing fee linked to each upload request) ───────────────────
  let paymentCount = 0;
  for (const p of allProductRows) {
    const ur = uploadRequestsByProductId[p.id];
    const isLaptopPending = ur.id === pendingRequest.id;
    const ref = `TXN-SEED-${String(ur.id).padStart(4, '0')}`;

    await prisma.payment.create({
      data: {
        userId: p.sellerId,
        uploadRequestId: ur.id,
        amount: LISTING_FEE,
        status: isLaptopPending ? 'PENDING' : 'COMPLETED',
        transactionId: ref,
        reference: ref,
        bankName: 'Bank of Bhutan',
        paidAt: isLaptopPending ? new Date('2026-05-18') : new Date('2026-05-10'),
        proofImageUrl: 'https://placehold.co/400x300/e2e8f0/64748b?text=Payment+Proof',
        verifiedAt: isLaptopPending ? null : new Date('2026-05-10'),
        verifiedById: isLaptopPending ? null : admin.id,
        description: `Listing fee — ${p.name}`,
      },
    });
    paymentCount += 1;
  }
  console.log(` Payments seeded (${paymentCount})`);

  // ─── Notifications ────────────────────────────────────────────────────────────
  await prisma.notification.createMany({
    data: [
      {
        userId: tenzin.id,
        type: 'PRODUCT_APPROVED',
        title: 'Product Approved!',
        body: 'Your product "Campus Running Shoes (Size 9)" has been approved and is now live.',
        isRead: false,
        link: `/products/${shoes.id}`,
      },
      {
        userId: norzin.id,
        type: 'MESSAGE',
        title: 'New Message',
        body: 'Kinley Wangmo replied to your enquiry about the Wireless Headphones.',
        isRead: true,
        link: `/messages`,
      },
      {
        userId: kinley.id,
        type: 'SYSTEM',
        title: 'Welcome to EasyBuy!',
        body: 'Your account has been created. Start listing your products today.',
        isRead: false,
      },
      {
        userId: pelden.id,
        type: 'PAYMENT_RECEIVED',
        title: 'Payment Recorded',
        body: 'Your listing fee of Nu. 150 for "Student Laptop 14" has been received.',
        isRead: false,
        link: `/payments`,
      },
    ],
  });

  console.log(' Notifications seeded');

  // ─── Wishlist ───────────────────────────────────────────────────────────────
  await prisma.wishlistItem.createMany({
    data: [
      { userId: norzin.id, productId: headphones.id },
      { userId: norzin.id, productId: laptop.id },
      { userId: sellers.sangay.id, productId: shoes.id },
      { userId: sellers.kuenzang.id, productId: headphones.id },
      { userId: tenzin.id, productId: headphones.id },
    ],
    skipDuplicates: true,
  });
  console.log(' Wishlist seeded');

  // ─── Orders ─────────────────────────────────────────────────────────────────
  await prisma.order.createMany({
    data: [
      {
        buyerId: norzin.id,
        productId: shoes.id,
        quantity: 1,
        totalAmount: shoes.price,
        status: 'COMPLETED',
      },
      {
        buyerId: sellers.sangay.id,
        productId: headphones.id,
        quantity: 1,
        totalAmount: headphones.price,
        status: 'PENDING',
      },
      {
        buyerId: sellers.kuenzang.id,
        productId: shoes.id,
        quantity: 1,
        totalAmount: shoes.price,
        status: 'CONFIRMED',
      },
    ],
    skipDuplicates: true,
  });
  console.log(' Orders seeded');

  // ─── Password reset tokens (sample row for forgot-password table) ───────────
  const resetTokenHash = await bcrypt.hash('demo-password-reset-token', 12);
  await prisma.passwordResetToken.create({
    data: {
      userId: norzin.id,
      tokenHash: resetTokenHash,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });
  console.log(' Password reset tokens seeded');

  // ─── Summary ─────────────────────────────────────────────────────────────────
  const counts = {
    users: await prisma.user.count(),
    categories: await prisma.category.count(),
    products: await prisma.product.count(),
    productImages: await prisma.productImage.count(),
    messages: await prisma.message.count(),
    notifications: await prisma.notification.count(),
    uploadRequests: await prisma.uploadRequest.count(),
    adminReviews: await prisma.adminReview.count(),
    payments: await prisma.payment.count(),
    wishlistItems: await prisma.wishlistItem.count(),
    orders: await prisma.order.count(),
    passwordResetTokens: await prisma.passwordResetToken.count(),
  };

  console.log('\n Seeding complete! (PostgreSQL database: easybuy_dbs)\n');
  console.log(' Admin:  admin@easybuy.com            / Admin123!');
  console.log(' Students (all User123!):');
  studentDefs.forEach((s) =>
    console.log(`   ${s.name.padEnd(26)} ${s.email}  (${s.year} year)`)
  );
  console.log(' (Sign-up requires studentid.cst@rub.edu.bt)');
  console.log('\n Table row counts:');
  Object.entries(counts).forEach(([table, n]) => console.log(`   ${table.padEnd(22)} ${n}`));
  console.log('');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
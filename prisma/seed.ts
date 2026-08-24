// prisma/seed.ts
import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // 1. Hash a universal password for test accounts
  const hashedPassword = await bcrypt.hash('Password123!', 10);

  // 2. Seed Default Categories
  const categories = [
    { name: 'Agriculture & Food', slug: 'agriculture-food', description: 'Raw farm produce, processed food items, and agro-chemicals.' },
    { name: 'Textiles & Apparel', slug: 'textiles-apparel', description: 'Traditional fabrics, Kente, garments, and industrial textiles.' },
    { name: 'Construction & Materials', slug: 'construction-materials', description: 'Building supplies, cement, hardware, and raw minerals.' },
    { name: 'Electronics & Tech', slug: 'electronics-tech', description: 'Wholesale electronics, components, and accessories.' },
    { name: 'Mining & Minerals', slug: 'mining-minerals', description: 'Gold, manganese, bauxite, and other mineral commodities.' },
    { name: 'Cosmetics & Beauty', slug: 'cosmetics-beauty', description: 'Shea butter products, natural skincare, and beauty supplies.' },
    { name: 'Automotive & Transport', slug: 'automotive-transport', description: 'Vehicle parts, tires, logistics equipment, and fleet accessories.' },
    { name: 'Healthcare & Pharmaceuticals', slug: 'healthcare-pharmaceuticals', description: 'Medical supplies, herbal remedies, and pharmaceutical products.' },
    { name: 'Furniture & Woodwork', slug: 'furniture-woodwork', description: 'Handcrafted furniture, lumber, plywood, and timber products.' },
    { name: 'Energy & Solar', slug: 'energy-solar', description: 'Solar panels, batteries, inverters, and renewable energy solutions.' },
  ];

  console.log('Creating categories...');
  const categoryMap: Record<string, string> = {};
  for (const cat of categories) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categoryMap[cat.slug] = created.id;
  }

  // 3. Seed Admin User
  console.log('Creating Admin account...');
  const admin = await prisma.user.upsert({
    where: { email: 'admin@tradeconnect.gh' },
    update: {
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
    },
    create: {
      name: 'TradeConnect Admin',
      email: 'admin@tradeconnect.gh',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
      password: hashedPassword,
      role: Role.ADMIN,
    },
  });

  // 4. Seed Buyer User
  console.log('Creating Buyer account...');
  const buyer = await prisma.user.upsert({
    where: { email: 'buyer@example.com' },
    update: {
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80',
    },
    create: {
      name: 'Nana Yaw',
      email: 'buyer@example.com',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80',
      password: hashedPassword,
      role: Role.BUYER,
    },
  });

  // 5. Seed Supplier User & Profile (Kimbo Farms)
  console.log('Creating Supplier accounts & profiles...');
  const supplier1 = await prisma.user.upsert({
    where: { email: 'supplier@kimbo.gh' },
    update: {
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80',
    },
    create: {
      name: 'Kimbo Farms',
      email: 'supplier@kimbo.gh',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80',
      password: hashedPassword,
      role: Role.SUPPLIER,
      supplier: {
        create: {
          companyName: "Kimbo's Agricultural Enterprise",
          businessType: 'COMPANY',
          description: 'Leading producer and distributor of wholesale organic grains and farm produce in Ashanti Region.',
          location: 'Abuakwa, Kumasi, Ghana',
          phone: '+233240000000',
          isVerified: true,
        },
      },
    },
    include: { supplier: true },
  });

  const supplier2 = await prisma.user.upsert({
    where: { email: 'supplier@voltatex.gh' },
    update: {
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&q=80',
    },
    create: {
      name: 'Volta Textiles Ltd',
      email: 'supplier@voltatex.gh',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&q=80',
      password: hashedPassword,
      role: Role.SUPPLIER,
      supplier: {
        create: {
          companyName: 'Volta Handwoven Kente & Textiles',
          businessType: 'SMALL_BUSINESS',
          description: 'Authentic Ghanaian handcrafted Kente, batik fabrics, and wholesale apparel for exporters.',
          location: 'Ho, Volta Region, Ghana',
          phone: '+233241112233',
          isVerified: true,
        },
      },
    },
    include: { supplier: true },
  });

  const supplier3 = await prisma.user.upsert({
    where: { email: 'supplier@accrabuild.gh' },
    update: {
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=256&q=80',
    },
    create: {
      name: 'Accra Build Supplies',
      email: 'supplier@accrabuild.gh',
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=256&q=80',
      password: hashedPassword,
      role: Role.SUPPLIER,
      supplier: {
        create: {
          companyName: 'Gold Coast Heavy Materials & Cement',
          businessType: 'COMPANY',
          description: 'Industrial cement, iron rods, gravel aggregates, and certified structural building supplies.',
          location: 'Tema Industrial Area, Accra, Ghana',
          phone: '+233242223344',
          isVerified: true,
        },
      },
    },
    include: { supplier: true },
  });

  // 6. Seed Additional Supplier Profiles
  const supplier4 = await prisma.user.upsert({
    where: { email: 'supplier@sunpower.gh' },
    update: {
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=256&q=80',
    },
    create: {
      name: 'SunPower Ghana',
      email: 'supplier@sunpower.gh',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=256&q=80',
      password: hashedPassword,
      role: Role.SUPPLIER,
      supplier: {
        create: {
          companyName: 'SunPower Energy Solutions Ltd',
          businessType: 'COMPANY',
          description: 'Premium solar panels, inverters, batteries, and complete off-grid energy systems for homes and businesses.',
          location: 'Spintex Road, Accra, Ghana',
          phone: '+233243334455',
          isVerified: true,
        },
      },
    },
    include: { supplier: true },
  });

  const supplier5 = await prisma.user.upsert({
    where: { email: 'supplier@woodcraft.gh' },
    update: {
      image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=256&q=80',
    },
    create: {
      name: 'Ashanti Woodcraft Co.',
      email: 'supplier@woodcraft.gh',
      image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=256&q=80',
      password: hashedPassword,
      role: Role.SUPPLIER,
      supplier: {
        create: {
          companyName: 'Ashanti Premium Woodcraft & Furniture',
          businessType: 'SMALL_BUSINESS',
          description: 'Handcrafted Ghanaian hardwood furniture, plywood sheets, and timber products for domestic and export markets.',
          location: 'Ejisu, Ashanti Region, Ghana',
          phone: '+233244445566',
          isVerified: true,
        },
      },
    },
    include: { supplier: true },
  });

  const supplier6 = await prisma.user.upsert({
    where: { email: 'supplier@medsolutions.gh' },
    update: {
      image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=256&q=80',
    },
    create: {
      name: 'MedSolutions Ghana',
      email: 'supplier@medsolutions.gh',
      image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=256&q=80',
      password: hashedPassword,
      role: Role.SUPPLIER,
      supplier: {
        create: {
          companyName: 'GhanaMed Healthcare Supplies',
          businessType: 'COMPANY',
          description: 'Wholesale pharmaceutical products, medical equipment, and herbal health remedies for clinics and pharmacies.',
          location: 'Osu, Accra, Ghana',
          phone: '+233245556677',
          isVerified: true,
        },
      },
    },
    include: { supplier: true },
  });

  // 7. Seed Sample Products
  console.log('Creating sample wholesale products...');
  const sampleProducts = [
    {
      title: 'Premium Raw Ghanaian Shea Butter (50kg Bag)',
      description: 'Grade-A 100% unrefined shea butter sourced directly from women cooperatives in Tamale, Northern Region. Ideal for cosmetic and pharmaceutical manufacturers.',
      price: 650.00,
      moq: 5,
      location: 'Tamale, Northern Ghana',
      images: ['https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80'],
      featured: true,
      supplierId: supplier1.supplier!.id,
      categoryId: categoryMap['agriculture-food'],
    },
    {
      title: 'Organic Dried Cocoa Beans (Export Grade 60kg Jute Bag)',
      description: 'Fermented and sun-dried premium Ghanaian cocoa beans. Fully certified for export with high aromatic butter fat content.',
      price: 1850.00,
      moq: 10,
      location: 'Kumasi, Ashanti Region',
      images: ['https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=800&q=80'],
      featured: true,
      supplierId: supplier1.supplier!.id,
      categoryId: categoryMap['agriculture-food'],
    },
    {
      title: 'Authentic 6-Piece Royal Bonwire Kente Cloth Set',
      description: 'Handwoven 100% cotton and silk blend ceremonial Kente strips. Custom patterns available for bulk export orders.',
      price: 1200.00,
      moq: 3,
      location: 'Bonwire, Ashanti Region',
      images: ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80'],
      featured: true,
      supplierId: supplier2.supplier!.id,
      categoryId: categoryMap['textiles-apparel'],
    },
    {
      title: 'African Wax Print Fabric (12-Yard Rolls - 50 Rolls)',
      description: 'Vibrant Dutch and Ghanaian wax print cotton fabric rolls for tailoring, fashion design, and wholesale distribution.',
      price: 85.00,
      moq: 20,
      location: 'Accra, Greater Accra',
      images: ['https://images.unsplash.com/photo-1558171813-4c088753af8f?auto=format&fit=crop&w=800&q=80'],
      featured: true,
      supplierId: supplier2.supplier!.id,
      categoryId: categoryMap['textiles-apparel'],
    },
    {
      title: 'Men\'s Polos & T-Shirts (Wholesale Lot of 200)',
      description: 'Plain and customizable cotton polo shirts and round-neck t-shirts. Available in S-3XL. Screen printing available.',
      price: 28.00,
      moq: 50,
      location: 'Kumasi, Ashanti Region',
      images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80'],
      featured: false,
      supplierId: supplier2.supplier!.id,
      categoryId: categoryMap['textiles-apparel'],
    },
    {
      title: 'Ankara Fabric Bundle (100 Pieces - Assorted Patterns)',
      description: 'Assorted 6-yard Ankara fabric pieces in premium quality cotton. Perfect for boutiques, tailors, and fashion exporters.',
      price: 55.00,
      moq: 30,
      location: 'Accra, Greater Accra',
      images: ['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80'],
      featured: true,
      supplierId: supplier2.supplier!.id,
      categoryId: categoryMap['textiles-apparel'],
    },
    {
      title: 'School Uniform Sets — Shirts & Trousers (Bulk 500 Sets)',
      description: 'Durable polyester-cotton school uniform sets for primary and secondary schools. Custom embroidery and sizing available.',
      price: 45.00,
      moq: 100,
      location: 'Tema, Greater Accra',
      images: ['https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?auto=format&fit=crop&w=800&q=80'],
      featured: false,
      supplierId: supplier2.supplier!.id,
      categoryId: categoryMap['textiles-apparel'],
    },
    {
      title: 'Traditional Smock (Fugu) — Handwoven Northern Ghanaian',
      description: 'Authentic Batakari smock handwoven in Northern Ghana. Available in black, white, and multicolor striped designs.',
      price: 180.00,
      moq: 10,
      location: 'Tamale, Northern Ghana',
      images: ['https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=800&q=80'],
      featured: false,
      supplierId: supplier2.supplier!.id,
      categoryId: categoryMap['textiles-apparel'],
    },
    {
      title: 'Towel & Bed Linen Sets — Hotel Grade (100 Sets)',
      description: 'Premium white cotton towels, bed sheets, and pillowcases for hotels, hospitals, and hospitality businesses.',
      price: 120.00,
      moq: 20,
      location: 'Accra, Greater Accra',
      images: ['https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80'],
      featured: false,
      supplierId: supplier2.supplier!.id,
      categoryId: categoryMap['textiles-apparel'],
    },
    {
      title: 'Work & Safety Overalls — High-Visibility (200 Pieces)',
      description: 'Industrial-grade reflective safety overalls and vests for construction, mining, and logistics workers.',
      price: 55.00,
      moq: 50,
      location: 'Tema, Greater Accra',
      images: ['https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80'],
      featured: false,
      supplierId: supplier2.supplier!.id,
      categoryId: categoryMap['textiles-apparel'],
    },
    {
      title: 'High-Tensile Steel TMT Rebars (16mm x 12m Bundle - 1 Ton)',
      description: 'Certified Grade 500 TMT reinforcement steel bars for commercial multi-storey building construction.',
      price: 8400.00,
      moq: 2,
      location: 'Tema, Greater Accra',
      images: ['https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80'],
      featured: true,
      supplierId: supplier3.supplier!.id,
      categoryId: categoryMap['construction-materials'],
    },
    // Electronics & Tech
    {
      title: 'Wholesale Android Smartphones (100 Units)',
      description: 'Bulk order of 6.5-inch Android smartphones with dual SIM, fingerprint sensor, and 5000mAh battery. Ideal for retailers.',
      price: 420.00,
      moq: 20,
      location: 'Tema, Greater Accra',
      images: ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80'],
      featured: false,
      supplierId: supplier4.supplier!.id,
      categoryId: categoryMap['electronics-tech'],
    },
    {
      title: 'Laptop Computers — 15.6" Intel Core i5 (Wholesale Lot of 50)',
      description: 'Refurbished 15.6-inch laptops with Intel Core i5, 8GB RAM, 256GB SSD. Perfect for schools, offices, and resellers.',
      price: 1850.00,
      moq: 10,
      location: 'Tema, Greater Accra',
      images: ['https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80'],
      featured: true,
      supplierId: supplier4.supplier!.id,
      categoryId: categoryMap['electronics-tech'],
    },
    {
      title: 'Bluetooth Wireless Earbuds (500 Units Bulk)',
      description: 'True wireless stereo earbuds with charging case, touch controls, and IPX4 water resistance. Custom branding available.',
      price: 35.00,
      moq: 100,
      location: 'Tema, Greater Accra',
      images: ['https://images.unsplash.com/photo-1590658268037-6bf12f032f55?auto=format&fit=crop&w=800&q=80'],
      featured: false,
      supplierId: supplier4.supplier!.id,
      categoryId: categoryMap['electronics-tech'],
    },
    {
      title: 'LED Televisions — 43" Smart TV (20 Units)',
      description: 'Full HD 43-inch smart TVs with built-in Wi-Fi, HDMI ports, and remote. Ideal for retail and hospitality.',
      price: 1350.00,
      moq: 5,
      location: 'Accra, Greater Accra',
      images: ['https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80'],
      featured: true,
      supplierId: supplier4.supplier!.id,
      categoryId: categoryMap['electronics-tech'],
    },
    {
      title: 'Portable Power Banks — 20000mAh (Wholesale 200 Units)',
      description: 'High-capacity power banks with dual USB output, fast charging, and LED display. Ideal for corporate gifts and retail.',
      price: 65.00,
      moq: 50,
      location: 'Tema, Greater Accra',
      images: ['https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=800&q=80'],
      featured: false,
      supplierId: supplier4.supplier!.id,
      categoryId: categoryMap['electronics-tech'],
    },
    {
      title: 'CCTV Security Camera Systems (8-Channel Kit)',
      description: 'Complete 8-camera DVR surveillance kit with 2TB hard drive, night vision, and remote mobile viewing.',
      price: 2800.00,
      moq: 2,
      location: 'Spintex Road, Accra',
      images: ['https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=800&q=80'],
      featured: false,
      supplierId: supplier4.supplier!.id,
      categoryId: categoryMap['electronics-tech'],
    },
    // Mining & Minerals
    {
      title: 'Raw Manganese Ore (Bulk 50 Ton Lot)',
      description: 'High-grade manganese ore sourced from Obuasi mines. Suitable for steel manufacturing and battery production.',
      price: 35000.00,
      moq: 1,
      location: 'Obuasi, Ashanti Region',
      images: ['https://images.unsplash.com/photo-1580974591039-0bbe3a4a83bf?auto=format&fit=crop&w=800&q=80'],
      featured: true,
      supplierId: supplier3.supplier!.id,
      categoryId: categoryMap['mining-minerals'],
    },
    {
      title: 'Alluvial Gold Nuggets (1kg Lot - Certified)',
      description: 'Certified alluvial gold nuggets from Western Region mines. Includes assay certificate and export documentation.',
      price: 285000.00,
      moq: 1,
      location: 'Tarkwa, Western Region',
      images: ['https://images.unsplash.com/photo-1610375293491-42e3c3c86082?auto=format&fit=crop&w=800&q=80'],
      featured: true,
      supplierId: supplier3.supplier!.id,
      categoryId: categoryMap['mining-minerals'],
    },
    // Cosmetics & Beauty
    {
      title: 'Refined Shea Butter (20kg Bucket)',
      description: 'Triple-refined white shea butter for cosmetic and soap manufacturers. Consistent quality with low moisture content.',
      price: 480.00,
      moq: 10,
      location: 'Tamale, Northern Ghana',
      images: ['https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80'],
      featured: false,
      supplierId: supplier1.supplier!.id,
      categoryId: categoryMap['cosmetics-beauty'],
    },
    {
      title: 'Black Soap Bulk Pack (50 Bars x 150g)',
      description: 'Traditional Ghanaian alata samina black soap, handmade with plantain skin, cocoa pods, and palm kernel oil.',
      price: 120.00,
      moq: 5,
      location: 'Kumasi, Ashanti Region',
      images: ['https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80'],
      featured: false,
      supplierId: supplier1.supplier!.id,
      categoryId: categoryMap['cosmetics-beauty'],
    },
    // Automotive & Transport
    {
      title: 'All-Terrain Truck Tires (Set of 6 - 12.00R20)',
      description: 'Heavy-duty radial truck tires rated for off-road mining and construction site use. Long tread life guarantee.',
      price: 12600.00,
      moq: 2,
      location: 'Tema, Greater Accra',
      images: ['https://images.unsplash.com/photo-1558618666-fcd25c85f82e?auto=format&fit=crop&w=800&q=80'],
      featured: false,
      supplierId: supplier4.supplier!.id,
      categoryId: categoryMap['automotive-transport'],
    },
    // Healthcare & Pharmaceuticals
    {
      title: 'Malaria Rapid Diagnostic Test Kits (500 Tests)',
      description: 'WHO-prequalified rapid diagnostic kits for malaria detection. Includes buffer solution, lancets, and disposal bags.',
      price: 350.00,
      moq: 10,
      location: 'Osu, Accra, Ghana',
      images: ['https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80'],
      featured: false,
      supplierId: supplier6.supplier!.id,
      categoryId: categoryMap['healthcare-pharmaceuticals'],
    },
    {
      title: 'Herbal Immunity Booster (Ginseng & Moringa Blend)',
      description: 'Locally produced herbal wellness supplement made from Ghanaian ginseng and moringa leaves. NAFDAC approved.',
      price: 45.00,
      moq: 50,
      location: 'Accra, Greater Accra',
      images: ['https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=800&q=80'],
      featured: false,
      supplierId: supplier6.supplier!.id,
      categoryId: categoryMap['healthcare-pharmaceuticals'],
    },
    // Furniture & Woodwork
    {
      title: 'Handcrafted Mahogany Dining Table Set (6-Seater)',
      description: 'Solid African mahogany dining table with 6 carved chairs. Traditional Ghanaian design with modern finish.',
      price: 3200.00,
      moq: 1,
      location: 'Ejisu, Ashanti Region',
      images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80'],
      featured: true,
      supplierId: supplier5.supplier!.id,
      categoryId: categoryMap['furniture-woodwork'],
    },
    {
      title: 'Marine-Grade Plywood Sheets (4x8 ft - 25 Sheets)',
      description: 'Water-resistant marine plywood for construction and furniture making. Available in 9mm, 12mm, and 18mm thickness.',
      price: 2100.00,
      moq: 5,
      location: 'Ejisu, Ashanti Region',
      images: ['https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80'],
      featured: false,
      supplierId: supplier5.supplier!.id,
      categoryId: categoryMap['furniture-woodwork'],
    },
    // Energy & Solar
    {
      title: '5kW Solar Home System Kit',
      description: 'Complete off-grid solar system with 4x panels, lithium battery, inverter, charge controller, and installation cables.',
      price: 18500.00,
      moq: 1,
      location: 'Spintex Road, Accra',
      images: ['https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80'],
      featured: true,
      supplierId: supplier4.supplier!.id,
      categoryId: categoryMap['energy-solar'],
    },
    {
      title: 'Lithium Iron Phosphate Battery (48V 100Ah)',
      description: 'Deep-cycle LiFePO4 battery for solar energy storage. 5000+ cycle lifespan with built-in BMS protection.',
      price: 5400.00,
      moq: 1,
      location: 'Spintex Road, Accra',
      images: ['https://images.unsplash.com/photo-1620714223084-8fcacc6dfd8d?auto=format&fit=crop&w=800&q=80'],
      featured: false,
      supplierId: supplier4.supplier!.id,
      categoryId: categoryMap['energy-solar'],
    },
  ];

  for (const prod of sampleProducts) {
    const existing = await prisma.product.findFirst({
      where: { title: prod.title },
    });
    // supplierPrice = buyer price / 1.10 (since seed prices already include the 10% markup)
    const supplierPrice = parseFloat((prod.price / 1.10).toFixed(2));
    const productData = { ...prod, supplierPrice };

    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: { images: prod.images, supplierPrice },
      });
    } else {
      await prisma.product.create({ data: productData });
    }
  }

  console.log('✅ Seeding complete!');
  console.log('------------------------------------');
  console.log('Test Accounts (Password for all: Password123!):');
  console.log(`- Admin:    ${admin.email}`);
  console.log(`- Buyer:    ${buyer.email}`);
  console.log(`- Supplier: ${supplier1.email}`);
  console.log('------------------------------------');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
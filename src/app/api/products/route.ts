import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (session.user.role !== 'SUPPLIER' && session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Forbidden: Only suppliers can create products.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { title, description, price, moq, categoryId, location, images, featured } = body;

    // Basic Validation
    if (!title || !description || !price || !moq || !categoryId || !images || images.length === 0) {
      return NextResponse.json(
        { error: 'Missing required product fields.' },
        { status: 400 }
      );
    }

    // Retrieve Supplier Profile for current user
    let supplierProfile = await db.supplierProfile.findUnique({
      where: { userId: session.user.id },
    });

    // Fallback profile creation if not initialized during signup
    if (!supplierProfile) {
      supplierProfile = await db.supplierProfile.create({
        data: {
          userId: session.user.id,
          companyName: `${session.user.name || 'Supplier'}'s Enterprise`,
          location: location || 'Accra, Ghana',
          phone: '+233000000000',
        },
      });
    }

    // Calculate prices: supplier enters base price, we add 10% service charge for buyers
    const supplierPrice = parseFloat(price);
    const adminMarkup = 0.10; // 10% service charge
    const displayedPrice = parseFloat((supplierPrice * (1 + adminMarkup)).toFixed(2));

    // Create the Product record in Database
    const product = await db.product.create({
      data: {
        title,
        description,
        price: displayedPrice,
        supplierPrice: supplierPrice,
        moq: parseInt(moq, 10),
        categoryId,
        location: location || supplierProfile.location,
        images,
        featured: Boolean(featured),
        supplierId: supplierProfile.id,
      },
    });

    return NextResponse.json({ message: 'Product created successfully', product }, { status: 201 });
  } catch (error: any) {
    console.error('Create Product API Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const query = searchParams.get('q');

    const products = await db.product.findMany({
      where: {
        ...(category ? { category: { slug: category } } : {}),
        ...(query
          ? {
              OR: [
                { title: { contains: query } },
                { description: { contains: query } },
              ],
            }
          : {}),
      },
      include: {
        supplier: true,
        category: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(products);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error fetching products' }, { status: 500 });
  }
}

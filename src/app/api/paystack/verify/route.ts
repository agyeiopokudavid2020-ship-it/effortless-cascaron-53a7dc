import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyPaystackTransaction } from '@/lib/paystack';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const reference = searchParams.get('reference');

    if (!reference) {
      return NextResponse.json({ error: 'Reference param is required' }, { status: 400 });
    }

    // Verify status with Paystack API
    const paystackResult = await verifyPaystackTransaction(reference);

    if (paystackResult.status === 'success') {
      const orderId = paystackResult.metadata?.orderId;
      const earningType = paystackResult.metadata?.type;

      // Registration Fee confirmation
      if (earningType === 'REGISTRATION_FEE' && paystackResult.metadata?.supplierId) {
        await db.supplierProfile.update({
          where: { id: paystackResult.metadata.supplierId },
          data: { registrationFeePaid: true },
        });

        await db.adminEarning.updateMany({
          where: { reference },
          data: { description: `Registration fee CONFIRMED from ${paystackResult.metadata.supplierName || 'supplier'}` },
        });

        return NextResponse.json({
          success: true,
          message: 'Registration fee verified successfully',
        });
      }

      // Order payment — record 10% commission
      if (orderId) {
        const existingOrder = await db.order.findUnique({ where: { id: orderId } });
        if (!existingOrder) {
          return NextResponse.json({ error: 'Order not found' }, { status: 404 });
        }

        const commission = Math.round(existingOrder.totalAmount * 0.10 * 100) / 100;

        const updatedOrder = await db.order.update({
          where: { id: orderId },
          data: {
            status: 'PAID',
            paystackRef: reference,
            adminCommission: commission,
          },
        });

        // Record the commission earning
        await db.adminEarning.create({
          data: {
            type: 'SALE_COMMISSION',
            amount: commission,
            reference: orderId,
            description: `10% commission on order #${orderId.slice(-8).toUpperCase()} (GHS ${existingOrder.totalAmount.toFixed(2)})`,
            userId: paystackResult.metadata?.userId,
          },
        });

        return NextResponse.json({
          success: true,
          message: 'Payment verified successfully',
          order: updatedOrder,
        });
      }

      return NextResponse.json(
        { success: false, message: 'No order ID in metadata' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: 'Transaction was not successful' },
      { status: 400 }
    );
  } catch (error: any) {
    console.error('Paystack Verification API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Verification failed' },
      { status: 500 }
    );
  }
}
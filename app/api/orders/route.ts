import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'

export async function POST(request: Request) {
  const supabase = createServiceClient()

  try {
    const body = await request.json()
    const {
      customer_id,
      customer_name,
      customer_email,
      customer_phone,
      delivery_zone_id,
      delivery_address,
      delivery_notes,
      payment_method,
      subtotal,
      delivery_fee,
      total,
      notes,
      items, // array of order items
    } = body

    if (!items || items.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Your cart is empty' },
        { status: 400 }
      )
    }

    // 1. Verify Stock for products
    const productIds = items
      .filter((i: any) => i.item_type === 'product')
      .map((i: any) => i.product_id)

    if (productIds.length > 0) {
      const { data: dbProducts, error: prodError } = await supabase
        .from('products')
        .select('id, name, stock_quantity, low_stock_threshold')
        .in('id', productIds)

      if (prodError) throw prodError

      for (const cartItem of items.filter((i: any) => i.item_type === 'product')) {
        const dbProduct = dbProducts?.find((p) => p.id === cartItem.product_id)
        if (!dbProduct) {
          return NextResponse.json(
            { success: false, message: `Product '${cartItem.name}' no longer exists.` },
            { status: 400 }
          )
        }
        if (dbProduct.stock_quantity < cartItem.quantity) {
          return NextResponse.json(
            {
              success: false,
              message: `Insufficient stock for '${dbProduct.name}'. Available: ${dbProduct.stock_quantity}, Requested: ${cartItem.quantity}`,
            },
            { status: 400 }
          )
        }
      }
    }

    // 2. Create Order Record
    const { data: newOrder, error: orderError } = await supabase
      .from('orders')
      .insert({
        customer_id,
        customer_name,
        customer_email,
        customer_phone,
        status: 'pending',
        subtotal,
        delivery_fee,
        total,
        delivery_zone_id,
        delivery_address,
        delivery_notes,
        payment_method,
        payment_status: 'pending',
        notes,
      })
      .select()
      .single()

    if (orderError) throw orderError

    // 3. Create Order Items
    const orderItemsPayload = items.map((item: any) => ({
      order_id: newOrder.id,
      item_type: item.item_type,
      product_id: item.product_id,
      service_id: item.service_id,
      name: item.name,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total_price: item.total_price,
      specifications: item.specifications,
      uploaded_file_url: item.uploaded_file_url,
    }))

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItemsPayload)

    if (itemsError) throw itemsError

    // 4. Update Stock & Trigger Alerts
    for (const item of items.filter((i: any) => i.item_type === 'product')) {
      // Fetch current stock
      const { data: prodData } = await supabase
        .from('products')
        .select('stock_quantity, low_stock_threshold')
        .eq('id', item.product_id)
        .single()

      if (prodData) {
        const newStock = Math.max(0, prodData.stock_quantity - item.quantity)
        
        // Update product stock
        await supabase
          .from('products')
          .update({ stock_quantity: newStock })
          .eq('id', item.product_id)

        // Check low stock threshold
        if (newStock <= prodData.low_stock_threshold) {
          await supabase.from('stock_alerts').upsert(
            {
              product_id: item.product_id,
              alert_type: newStock === 0 ? 'out_of_stock' : 'low_stock',
              is_resolved: false,
            },
            { onConflict: 'product_id' }
          )
        }
      }
    }

    // 5. Send confirmation emails (Simulated for development)
    console.log(`[EMAIL SIMULATION] Sending order confirmation email to ${customer_email} for order: ${newOrder.order_number}`)
    console.log(`[EMAIL SIMULATION] Sending new order alert to admin (${process.env.ADMIN_EMAIL || 'owner@yourshop.com'})`)

    // Fallback Resend configuration if configured
    const resendApiKey = process.env.RESEND_API_KEY
    if (resendApiKey && resendApiKey !== 're_placeholder_key') {
      try {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: 'Milax Enterprises Limited <orders@milaxenterprises.com>',
            to: customer_email,
            subject: `Order Confirmation - ${newOrder.order_number}`,
            html: `<h3>Thank you for your order, ${customer_name}!</h3>
                   <p>Your order <strong>${newOrder.order_number}</strong> of total <strong>KES ${total}</strong> has been received and is pending approval.</p>
                   <p>Delivery address: ${delivery_address}</p>`
          })
        })
      } catch (emailErr) {
        console.error('Failed to send Resend email:', emailErr)
      }
    }

    return NextResponse.json({
      success: true,
      orderId: newOrder.id,
      orderNumber: newOrder.order_number,
    })
  } catch (err: any) {
    console.error('Order creation error:', err)
    return NextResponse.json(
      { success: false, message: err.message || 'Server error creating order' },
      { status: 500 }
    )
  }
}

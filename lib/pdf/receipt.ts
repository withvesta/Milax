import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { Order } from '@/types'

export function generateReceipt(order: Order): Blob {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  })

  // Title / Shop Header
  doc.setFont('Helvetica', 'bold')
  doc.setFontSize(22)
  doc.setTextColor(27, 79, 114) // Navy Blue theme
  doc.text('MILAX ENTERPRISES LTD', 14, 20)

  doc.setFontSize(9)
  doc.setFont('Helvetica', 'normal')
  doc.setTextColor(100, 100, 100)
  doc.text('CBD, Town Centre Plaza, Ground Floor, Nairobi, Kenya', 14, 25)
  doc.text('Phone: +254 712 345 678 | Email: billing@milaxenterprises.com', 14, 29)

  // Document title
  doc.setFont('Helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(243, 156, 18) // Amber color for Receipt text
  doc.text('OFFICIAL RECEIPT', 200, 20, { align: 'right' })

  // Horizontal divider
  doc.setDrawColor(230, 230, 230)
  doc.line(14, 34, 196, 34)

  // Billing and Order details columns
  doc.setFont('Helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(50, 50, 50)
  doc.text('BILL TO:', 14, 42)

  doc.setFont('Helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(`Customer Name: ${order.customer_name}`, 14, 47)
  doc.text(`Email: ${order.customer_email}`, 14, 51)
  doc.text(`Phone: ${order.customer_phone || '---'}`, 14, 55)
  doc.text(`Address: ${order.delivery_address || '---'}`, 14, 59)

  // Order Details
  doc.setFont('Helvetica', 'bold')
  doc.text('ORDER DETAILS:', 120, 42)

  doc.setFont('Helvetica', 'normal')
  doc.text(`Receipt Reference: ${order.order_number}`, 120, 47)
  doc.text(`Date Placed: ${new Date(order.created_at).toLocaleDateString('en-GB')}`, 120, 51)
  doc.text(`Payment Method: ${order.payment_method.replace(/_/g, ' ').toUpperCase()}`, 120, 55)
  doc.text(`Payment Status: ${order.payment_status.toUpperCase()}`, 120, 59)

  // Table of Items
  const tableHeaders = [['Item Name & Config', 'Quantity', 'Unit Price', 'Subtotal']]
  const tableBody = (order.order_items || []).map((item) => {
    let specText = ''
    if (item.specifications && Object.keys(item.specifications).length > 0) {
      specText = '\n' + Object.entries(item.specifications)
        .filter(([k]) => k !== 'fileUrl')
        .map(([k, v]) => `${k}: ${v}`)
        .join(', ')
    }
    return [
      item.name + specText,
      item.quantity.toString(),
      `KES ${Number(item.unit_price).toLocaleString()}`,
      `KES ${Number(item.total_price).toLocaleString()}`,
    ]
  })

  autoTable(doc, {
    head: tableHeaders,
    body: tableBody,
    startY: 68,
    styles: {
      fontSize: 8.5,
      cellPadding: 3,
    },
    headStyles: {
      fillColor: [27, 79, 114],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { cellWidth: 100 },
      1: { halign: 'center' },
      2: { halign: 'right' },
      3: { halign: 'right' },
    },
  })

  // Calculate position for Totals
  const finalY = (doc as any).lastAutoTable.finalY || 100

  doc.setFont('Helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(80, 80, 80)
  doc.text('Items Subtotal:', 140, finalY + 8, { align: 'right' })
  doc.text(`KES ${Number(order.subtotal).toLocaleString()}`, 196, finalY + 8, { align: 'right' })

  doc.text('Delivery Charge:', 140, finalY + 12, { align: 'right' })
  doc.text(`KES ${Number(order.delivery_fee).toLocaleString()}`, 196, finalY + 12, { align: 'right' })

  // Total
  doc.setFont('Helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(27, 79, 114)
  doc.text('Total Amount Due:', 140, finalY + 18, { align: 'right' })
  doc.text(`KES ${Number(order.total).toLocaleString()}`, 196, finalY + 18, { align: 'right' })

  // Footer Message
  doc.setFont('Helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(150, 150, 150)
  doc.text('Thank you for business with Milax Enterprises Limited.', 105, finalY + 32, { align: 'center' })
  doc.text('This is an automatically generated document. Signature is not required.', 105, finalY + 36, { align: 'center' })

  // Output as blob
  return doc.output('blob')
}

import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export const exportToExcel = (data, filename) => {
  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sampling Records')
  XLSX.writeFile(workbook, `${filename}.xlsx`)
}

export const exportToPDF = (data, filename) => {
  const doc = new jsPDF()
  
  // Add title
  doc.setFontSize(18)
  doc.text('Sampling Records Report', 14, 22)
  
  // Prepare table data
  const headers = [
    'Serial No.',
    'Request Date',
    'Merchant',
    'Buyer',
    'Purpose',
    'Style',
    'Order No.',
    'Size',
    'Qty',
    'Status'
  ]
  
  const rows = data.map(record => [
    record.serial_number,
    new Date(record.request_received).toLocaleDateString(),
    record.merchant_name,
    record.buyer_name,
    record.sample_purpose,
    record.style_number,
    record.order_number || '',
    record.sample_size || '',
    record.sample_quantity || '',
    record.status.replace('_', ' ').toUpperCase()
  ])
  
  // Add table
  autoTable(doc, {
    head: [headers],
    body: rows,
    startY: 30,
    styles: {
      fontSize: 8,
      cellPadding: 2,
    },
    headStyles: {
      fillColor: [26, 35, 126], // Navy blue
      textColor: 255,
      fontStyle: 'bold',
    },
  })
  
  // Add date
  doc.setFontSize(10)
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, doc.lastAutoTable.finalY + 10)
  
  doc.save(`${filename}.pdf`)
}

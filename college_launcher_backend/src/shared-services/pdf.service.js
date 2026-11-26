const PDFDocument = require('pdfkit');
const uploadService = require('./upload.service');

class PDFService {
  async generateInvoicePDF(invoiceData) {
    const {
      invoiceNumber,
      invoiceDate,
      dueDate,
      status,
      user,
      items = [],
      subtotal,
      taxRate = 18,
      tax,
      total
    } = invoiceData;

    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 50 });
        const buffers = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', async () => {
          try {
            const pdfBuffer = Buffer.concat(buffers);
            const uploadResult = await uploadService.uploadFile(
              pdfBuffer,
              `${invoiceNumber}.pdf`,
              'application/pdf',
              'invoices'
            );
            resolve(uploadResult);
          } catch (uploadError) {
            reject(uploadError);
          }
        });

        // Design: Color scheme
        const primaryColor = '#1d4ed8'; // blue-700
        const secondaryColor = '#4b5563'; // gray-600
        const lightGray = '#f3f4f6'; // gray-100

        // Header - Brand Name & Title
        doc.fillColor(primaryColor)
           .fontSize(24)
           .text('COLLEGE LAUNCHER', 50, 50, { bold: true });
        
        doc.fillColor(secondaryColor)
           .fontSize(10)
           .text('EdTech Invoicing System', 50, 78);

        doc.fillColor('#111827')
           .fontSize(20)
           .text('INVOICE', 400, 50, { align: 'right' });

        // Invoice metadata table
        let y = 100;
        doc.fontSize(9).fillColor(secondaryColor);
        doc.text('Invoice Number:', 350, y);
        doc.fillColor('#111827').text(invoiceNumber, 440, y, { align: 'right' });
        
        y += 15;
        doc.fillColor(secondaryColor).text('Invoice Date:', 350, y);
        doc.fillColor('#111827').text(invoiceDate, 440, y, { align: 'right' });

        y += 15;
        doc.fillColor(secondaryColor).text('Due Date:', 350, y);
        doc.fillColor('#111827').text(dueDate, 440, y, { align: 'right' });

        y += 15;
        doc.fillColor(secondaryColor).text('Status:', 350, y);
        doc.fillColor(status === 'paid' ? '#059669' : '#d97706')
           .text(status.toUpperCase(), 440, y, { align: 'right' });

        // Bill to section
        y = 120;
        doc.fillColor(primaryColor).fontSize(12).text('BILL TO:', 50, y, { bold: true });
        doc.fillColor('#111827').fontSize(10);
        y += 18;
        doc.text(user?.name || 'Customer Name', 50, y);
        y += 15;
        doc.text(user?.email || 'customer@example.com', 50, y);
        if (user?.phone) {
          y += 15;
          doc.text(user.phone, 50, y);
        }

        // Draw horizontal line separator
        y = Math.max(y + 30, 200);
        doc.moveTo(50, y).lineTo(550, y).strokeColor('#e5e7eb').lineWidth(1).stroke();

        // Items Table Header
        y += 20;
        doc.rect(50, y, 500, 25).fill(lightGray);
        doc.fillColor('#374151').fontSize(10);
        doc.text('Description', 60, y + 8, { bold: true });
        doc.text('Quantity', 300, y + 8, { width: 50, align: 'right', bold: true });
        doc.text('Unit Price', 380, y + 8, { width: 70, align: 'right', bold: true });
        doc.text('Amount', 470, y + 8, { width: 70, align: 'right', bold: true });

        // Table Rows
        y += 25;
        doc.fillColor('#111827');
        items.forEach((item) => {
          doc.text(item.description || 'Service', 60, y + 8);
          doc.text(String(item.quantity || 1), 300, y + 8, { width: 50, align: 'right' });
          doc.text(`Rs. ${(item.unitPrice || 0).toLocaleString()}`, 380, y + 8, { width: 70, align: 'right' });
          doc.text(`Rs. ${(item.amount || 0).toLocaleString()}`, 470, y + 8, { width: 70, align: 'right' });
          y += 25;
        });

        // Draw line separator before summary
        doc.moveTo(50, y + 10).lineTo(550, y + 10).strokeColor('#e5e7eb').lineWidth(1).stroke();

        // Summary Calculations
        y += 25;
        doc.fillColor(secondaryColor).fontSize(10);
        doc.text('Subtotal:', 350, y);
        doc.fillColor('#111827').text(`Rs. ${(subtotal || 0).toLocaleString()}`, 470, y, { align: 'right' });

        y += 15;
        doc.fillColor(secondaryColor).text(`Tax (${taxRate}%):`, 350, y);
        doc.fillColor('#111827').text(`Rs. ${(tax || 0).toLocaleString()}`, 470, y, { align: 'right' });

        y += 20;
        doc.rect(340, y - 5, 210, 30).fill(lightGray);
        doc.fillColor(primaryColor).fontSize(12);
        doc.text('Total:', 350, y + 5, { bold: true });
        doc.text(`Rs. ${(total || 0).toLocaleString()}`, 470, y + 5, { align: 'right', bold: true });

        // Terms and Footer
        y += 60;
        doc.fillColor(primaryColor).fontSize(10).text('Terms & Conditions:', 50, y, { bold: true });
        doc.fillColor(secondaryColor).fontSize(8);
        doc.text('Payment is due within the specified period. Thank you for your business.', 50, y + 15);
        doc.text('If you have any questions about this invoice, contact support@collegelauncher.com', 50, y + 27);

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }
}

module.exports = new PDFService();

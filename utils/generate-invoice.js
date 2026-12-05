import { PDFDocument } from 'pdfkit';

export const generateInvoice = (res, fileName, order) => {
  const pdfDoc = new PDFDocument(); // using PDFKit

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    'attachment; filename="' + fileName + '"',
  );

  pdfDoc.pipe(res);

  pdfDoc.fontSize(20).text('Your Invoice', { align: 'center' });
  pdfDoc.moveDown();
  pdfDoc.text('Products:');

  const totalPrice = order.products.reduce((acc, product) => {
    pdfDoc.text(`${product.title} - ${product.amount} x $${product.price}`);

    return acc + +product.price;
  }, 0);

  pdfDoc.moveDown();
  pdfDoc.fontSize(16).text(`Total Price: $${totalPrice}`, { align: 'right' });

  pdfDoc.end();
}
export function sendInvoiceOnWhatsApp(
  customerName: string,
  mobile: string,
  invoiceNumber: string,
  grandTotal: number
) {
  let cleanMobile = mobile.replace(/[^0-9]/g, "");

  if (cleanMobile.length === 10) {
    cleanMobile = "91" + cleanMobile;
  }

  const message =
    `Hello ${customerName}\n` +
    `Your invoice ${invoiceNumber} has been generated.\n` +
    `Amount: ₹${grandTotal.toFixed(2)}\n` +
    `Thank you for shopping with us.`;

  const url =
    `https://wa.me/${cleanMobile}?text=${encodeURIComponent(message)}`;

  window.open(url, "_blank");
}
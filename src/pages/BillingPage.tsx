import { useEffect, useRef, useState } from "react";
import { supabase } from "../supabase";
import { upsertCustomer } from "../services/customerService";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { sendInvoiceOnWhatsApp } from "../utils/whatsapp";

function BillingPage() {
    const invoiceRef = useRef<HTMLDivElement>(null);
  const [customerName, setCustomerName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [logoUrl, setLogoUrl] = useState("");

  const [shopName, setShopName] = useState("");
  const [shopAddress, setShopAddress] = useState("");
  const [shopGstin, setShopGstin] = useState("");
  const [shopMobile, setShopMobile] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("INV-00001");

  const [items, setItems] = useState([
    {
      itemName: "",
      qty: 1,
      rate: 0,
      gst: 5,
    },
  ]);
useEffect(() => {
  loadShopSettings();
  
  const generatePreviewNumber = async () => {
  const { data } = await supabase
    .from("invoices")
    .select("invoice_serial")
    .order("invoice_serial", {
      ascending: false,
    })
    .limit(1);

  const nextSerial =
    data && data.length > 0
      ? Number(data[0].invoice_serial) + 1
      : 1;

  setInvoiceNumber(
    "INV-" +
      String(nextSerial).padStart(5, "0")
  );
};
  generatePreviewNumber();
}, []);

const loadShopSettings = async () => {
 const { data } = await supabase
  .from("shop_settings")
  .select("*")
  .order("id", { ascending: false })
  .limit(1);

  if (data && data.length > 0) {
    setShopName(data[0].shop_name || "");
    setShopAddress(data[0].shop_address || "");
    setShopGstin(data[0].gstin || "");
    setShopMobile(data[0].mobile_number || "");
    setLogoUrl(data[0].logo_url || "");
  }
};


  

  const addItem = () => {
    setItems([
      ...items,
      {
        itemName: "",
        qty: 1,
        rate: 0,
        gst: 5,
      },
    ]);
  };

  const updateItem = (
    index: number,
    field: string,
    value: string | number
  ) => {
    const updated = [...items];

    updated[index] = {
      ...updated[index],
      [field]: value,
    };

    setItems(updated);
  };

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.qty) * Number(item.rate),
    0
  );

  const gstAmount = items.reduce(
    (sum, item) =>
      sum +
      (Number(item.qty) *
        Number(item.rate) *
        Number(item.gst)) /
        100,
    0
  );

  const grandTotal = subtotal + gstAmount;
  const downloadPDF = async () => {
  if (!invoiceRef.current) return;

  const canvas = await html2canvas(invoiceRef.current);

  const imgData = canvas.toDataURL("image/png");

  const pdf = new jsPDF("p", "mm", "a4");

  const pdfWidth = 190;

  const pdfHeight =
    (canvas.height * pdfWidth) / canvas.width;

  pdf.addImage(
    imgData,
    "PNG",
    10,
    10,
    pdfWidth,
    pdfHeight
  );

  pdf.save(`Invoice-${Date.now()}.pdf`);
};

 const saveInvoice = async () => {
  const { data: invoices } = await supabase
    .from("invoices")
    .select("invoice_serial")
    .order("invoice_serial", {
      ascending: false,
    })
    .limit(1);

  const nextSerial =
    invoices && invoices.length > 0
      ? Number(invoices[0].invoice_serial) + 1
      : 1;

  const invoiceNumber =
    "INV-" +
    String(nextSerial).padStart(5, "0");

  const { data: savedInvoice, error } = await supabase
  .from("invoices")
  .insert([
    {
      invoice_serial: nextSerial,
      invoice_number: invoiceNumber,
      customer_name: customerName,
      customer_mobile: mobile,
      customer_address: address,
      subtotal: subtotal,
      gst_amount: gstAmount,
      grand_total: grandTotal,
    },
  ])
  .select()
  .single();

  console.log("SAVE ERROR:", error);
 if (!error) {
  const customerId = await upsertCustomer({
    mobile: mobile,
    customer_name: customerName,
    address: address,
    gstin: "",
    invoice_total: grandTotal,
  });

  console.log("CUSTOMER ID:", customerId);
}
if (error) {
  alert(error.message);
} else {
 const itemRows = items
  .filter(
    (item) =>
      item.itemName.trim() !== "" &&
      Number(item.rate) > 0
  )
  .map((item) => ({
    invoice_id: savedInvoice.id,
    item_name: item.itemName,
    qty: item.qty,
    rate: item.rate,
    gst: item.gst,
  }));

  const { error: itemError } = await supabase
  .from("invoice_items")
  .insert(itemRows);

console.log("ITEM ERROR:", itemError);
console.log("ITEM ROWS:", itemRows);

  alert(
    `Invoice Saved Successfully\n${invoiceNumber}`
  );
}
 };


  return (
  <div
    ref={invoiceRef}
    style={{
        padding: "20px",
        maxWidth: "1200px",
        margin: "auto",
      }}
    >
      <div
        style={{
          border: "1px solid #ccc",
          padding: "20px",
          marginBottom: "20px",
        }}
      >
        {logoUrl && (
  <img
    src={logoUrl}
    alt="Shop Logo"
    style={{
      width: "120px",
      height: "120px",
      objectFit: "contain",
      marginBottom: "10px",
    }}
  />
)}
        <h1>{shopName}</h1>

        <p>
          <strong>GSTIN:</strong> {shopGstin}
        </p>

        <p>{shopAddress}</p>

        <p>{shopMobile}</p>

        <p>
          <strong>Invoice No:</strong>{" "}
         {invoiceNumber}
        </p>

        <p>
          <strong>Date:</strong>{" "}
          {new Date().toLocaleDateString()}
        </p>
      </div>

      <h2>Customer Details</h2>

      <input
        placeholder="Customer Name"
        value={customerName}
        onChange={(e) =>
          setCustomerName(e.target.value)
        }
      />

      <br />
      <br />

      <input
        placeholder="Mobile Number"
        value={mobile}
        onChange={(e) =>
          setMobile(e.target.value)
        }
      />

      <br />
      <br />

      <textarea
        placeholder="Customer Address"
        value={address}
        onChange={(e) =>
          setAddress(e.target.value)
        }
      />

      <hr />

      <h2>Items</h2>

   <table
  style={{
    width: "100%",
    borderCollapse: "collapse",
    marginBottom: "20px",
  }}
>
  <thead>
    <tr>
      <th>Item</th>
      <th>Qty</th>
      <th>Rate</th>
      <th>GST %</th>
      <th>Amount</th>
    </tr>
  </thead>

  <tbody>
    {items.map((item, index) => (
      <tr key={index}>
        <td>
          <input
            value={item.itemName}
            onChange={(e) =>
              updateItem(
                index,
                "itemName",
                e.target.value
              )
            }
          />
        </td>

        <td>
          <input
            type="number"
            value={item.qty}
            onChange={(e) =>
              updateItem(
                index,
                "qty",
                Number(e.target.value)
              )
            }
          />
        </td>

        <td>
          <input
            type="number"
            value={item.rate}
            onChange={(e) =>
              updateItem(
                index,
                "rate",
                Number(e.target.value)
              )
            }
          />
        </td>

        <td>
          <input
            type="number"
            value={item.gst}
            onChange={(e) =>
              updateItem(
                index,
                "gst",
                Number(e.target.value)
              )
            }
          />
        </td>

        <td>
          ₹{(
            Number(item.qty) *
            Number(item.rate)
          ).toFixed(2)}
        </td>
      </tr>
    ))}
  </tbody>
</table>

      <button onClick={addItem}>
        + Add Item
      </button>

      <hr />

      <h2>Bill Summary</h2>

      <p>Subtotal: ₹{subtotal.toFixed(2)}</p>

      <p>GST: ₹{gstAmount.toFixed(2)}</p>

    <h2>Total: ₹{grandTotal.toFixed(2)}</h2>

<div
  style={{
    marginTop: "20px",
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  }}
>
  <button onClick={saveInvoice}>
    Save Invoice
  </button>

  <button onClick={downloadPDF}>
    Download PDF
  </button>

  <button onClick={() => window.print()}>
    Print Invoice
  </button>

  <button
    onClick={() =>
      sendInvoiceOnWhatsApp(
        customerName,
        mobile,
        invoiceNumber,
        grandTotal
      )
    }
  >
    Send WhatsApp
  </button>
</div>

</div>
  );
}
export default BillingPage;
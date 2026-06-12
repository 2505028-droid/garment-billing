import { useEffect, useState } from "react";
import { supabase } from "../supabase";

export default function Reports() {
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [invoiceCount, setInvoiceCount] = useState(0);
  const [customerCount, setCustomerCount] = useState(0);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const { data: invoices } = await supabase
      .from("invoices")
      .select("grand_total");

    const { data: customers } = await supabase
      .from("customers")
      .select("id");

    const revenue =
      invoices?.reduce(
        (sum, inv) => sum + Number(inv.grand_total),
        0
      ) || 0;

    setTotalRevenue(revenue);
    setInvoiceCount(invoices?.length || 0);
    setCustomerCount(customers?.length || 0);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Reports Dashboard</h1>

      <div
        style={{
          display: "flex",
          gap: "20px",
          marginTop: "20px",
        }}
      >
        <div
          style={{
            border: "1px solid #ddd",
            padding: "20px",
            width: "250px",
          }}
        >
          <h3>Total Revenue</h3>
          <h2>₹{totalRevenue.toFixed(2)}</h2>
        </div>

        <div
          style={{
            border: "1px solid #ddd",
            padding: "20px",
            width: "250px",
          }}
        >
          <h3>Total Invoices</h3>
          <h2>{invoiceCount}</h2>
        </div>

        <div
          style={{
            border: "1px solid #ddd",
            padding: "20px",
            width: "250px",
          }}
        >
          <h3>Total Customers</h3>
          <h2>{customerCount}</h2>
        </div>
      </div>
    </div>
  );
}
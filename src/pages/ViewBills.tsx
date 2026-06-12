    import { useEffect, useState } from "react";
    import { supabase } from "../supabase";

    function ViewBills() {
      const [bills, setBills] = useState<any[]>([]);
      const [search, setSearch] = useState("");
      const [selectedItems, setSelectedItems] = useState<any[]>([]);
      const [selectedInvoice, setSelectedInvoice] =
        useState<any>(null);

      useEffect(() => {
        fetchBills();
      }, []);

      const fetchBills = async () => {
        const { data } = await supabase
          .from("invoices")
          .select("*")
          .order("id", { ascending: false });

        if (data) {
          setBills(data);
        }
      };

      const viewInvoiceItems = async (
        invoiceId: number
      ) => {
        const { data } = await supabase
          .from("invoice_items")
          .select("*")
          .eq("invoice_id", invoiceId);

        if (data) {
          setSelectedItems(data);
        }
      };
      const deleteInvoice = async (id: number) => {
  const ok = window.confirm(
    "Delete this invoice?"
  );

  if (!ok) return;

  await supabase
    .from("invoice_items")
    .delete()
    .eq("invoice_id", id);

  await supabase
    .from("invoices")
    .delete()
    .eq("id", id);

  alert("Invoice Deleted");

  setSelectedInvoice(null);
  setSelectedItems([]);

  fetchBills();
};

      const filteredBills = bills.filter((bill) =>
        (
          (bill.invoice_number || "") +
          " " +
          (bill.customer_name || "") +
          " " +
          (bill.customer_mobile || "")
        )
          .toLowerCase()
          .includes(search.toLowerCase())
      );

      return (
        <div
          style={{
            padding: "20px",
            maxWidth: "1200px",
            margin: "auto",
          }}
        >
          <h1>All Bills</h1>

          <input
            type="text"
            placeholder="Search Invoice / Customer / Mobile"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%",
              padding: "10px",
              marginBottom: "20px",
            }}
          />

          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    border: "1px solid #555",
                    padding: "10px",
                  }}
                >
                  Invoice No
                </th>

                <th
                  style={{
                    border: "1px solid #555",
                    padding: "10px",
                  }}
                >
                  Customer
                </th>

                <th
                  style={{
                    border: "1px solid #555",
                    padding: "10px",
                  }}
                >
                  Mobile
                </th>

                <th
                  style={{
                    border: "1px solid #555",
                    padding: "10px",
                  }}
                >
                  Total
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredBills.map((bill) => (
                <tr
                  key={bill.id}
                  style={{
                    cursor: "pointer",
                  }}
                  onClick={() => {
                    setSelectedInvoice(bill);
                    viewInvoiceItems(bill.id);
                  }}
                >
                  <td
                    style={{
                      border: "1px solid #555",
                      padding: "10px",
                    }}
                  >
                    {bill.invoice_number}
                  </td>

                  <td
                    style={{
                      border: "1px solid #555",
                      padding: "10px",
                    }}
                  >
                    {bill.customer_name}
                  </td>

                  <td
                    style={{
                      border: "1px solid #555",
                      padding: "10px",
                    }}
                  >
                    {bill.customer_mobile}
                  </td>

                  <td
                    style={{
                      border: "1px solid #555",
                      padding: "10px",
                    }}
                  >
                    ₹{bill.grand_total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          
          {selectedInvoice && (
      <div
        style={{
          marginTop: "40px",
          border: "2px solid #555",
          padding: "20px",
          borderRadius: "10px",
        }}
      >
        <h2>
          Invoice {selectedInvoice.invoice_number}
        </h2>
        <div
  style={{
    display: "flex",
    gap: "10px",
    marginBottom: "20px",
  }}
>
  <button
    onClick={() => window.print()}
  >
    Print
  </button>

  <button
    onClick={() =>
      deleteInvoice(selectedInvoice.id)
    }
  >
    Delete
  </button>

  <button
    onClick={() =>
      setSelectedInvoice(null)
    }
  >
    Close
  </button>
</div>

        <hr />

        <p>
          <strong>Customer:</strong>{" "}
          {selectedInvoice.customer_name}
        </p>

        <p>
          <strong>Mobile:</strong>{" "}
          {selectedInvoice.customer_mobile}
        </p>

        <p>
          <strong>Address:</strong>{" "}
          {selectedInvoice.customer_address}
        </p>

        <hr />

        <h3>Items</h3>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
          }}
        >
          <thead>
            <tr>
              <th
                style={{
                  border: "1px solid #555",
                  padding: "10px",
                }}
              >
                Item
              </th>

              <th
                style={{
                  border: "1px solid #555",
                  padding: "10px",
                }}
              >
                Qty
              </th>

              <th
                style={{
                  border: "1px solid #555",
                  padding: "10px",
                }}
              >
                Rate
              </th>

              <th
                style={{
                  border: "1px solid #555",
                  padding: "10px",
                }}
              >
                GST %
              </th>
            </tr>
          </thead>

          <tbody>
            {selectedItems.map((item) => (
              <tr key={item.id}>
                <td
                  style={{
                    border: "1px solid #555",
                    padding: "10px",
                  }}
                >
                  {item.item_name}
                </td>

                <td
                  style={{
                    border: "1px solid #555",
                    padding: "10px",
                  }}
                >
                  {item.qty}
                </td>

                <td
                  style={{
                    border: "1px solid #555",
                    padding: "10px",
                  }}
                >
                  ₹{item.rate}
                </td>

                <td
                  style={{
                    border: "1px solid #555",
                    padding: "10px",
                  }}
                >
                  {item.gst}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <hr />

        <p>
          <strong>Subtotal:</strong> ₹
          {selectedInvoice.subtotal}
        </p>

        <p>
          <strong>GST:</strong> ₹
          {selectedInvoice.gst_amount}
        </p>

        <h2>
          Grand Total: ₹
          {selectedInvoice.grand_total}
        </h2>
      </div>
    )}
        </div>
      );
    }

    export default ViewBills;
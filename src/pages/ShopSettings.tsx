import { useState } from "react";
import { supabase } from "../supabase";

function ShopSettings() {
  const [shopName, setShopName] = useState("");
  const [gstin, setGstin] = useState("");
  const [address, setAddress] = useState("");
  const [mobile, setMobile] = useState("");
  const [logoUrl, setLogoUrl] = useState("");

  const saveSettings = async () => {
    const { error } = await supabase
      .from("shop_settings")
     .insert([
  {
    shop_name: shopName,
    gstin: gstin,
    shop_address: address,
    mobile_number: mobile,
    logo_url: logoUrl,
  },
]);

    if (error) {
      alert(error.message);
    } else {
      alert("Shop Settings Saved");
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "700px", margin: "auto" }}>
      <h1>Shop Settings</h1>

      <input
        type="text"
        placeholder="Shop Name"
        value={shopName}
        onChange={(e) => setShopName(e.target.value)}
      />

      <br /><br />

      <input
        type="text"
        placeholder="GSTIN"
        value={gstin}
        onChange={(e) => setGstin(e.target.value)}
      />

      <br /><br />

      <textarea
        placeholder="Shop Address"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
      />

      <br /><br />

      <input
        type="text"
        placeholder="Mobile Number"
        value={mobile}
        onChange={(e) => setMobile(e.target.value)}
      />

      <br /><br />
<input
  type="text"
  placeholder="Logo URL"
  value={logoUrl}
  onChange={(e) => setLogoUrl(e.target.value)}
/>

<br />
<br />
      <button onClick={saveSettings}>
        Save Settings
      </button>
    </div>
  );
}

export default ShopSettings;
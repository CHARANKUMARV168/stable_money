import { useEffect, useState } from "react";
import BankSelector from "./components/dashboardcomp/banks";
import GenderSelector, {type Gender,} from "./components/dashboardcomp/gender";
import "./index.css";
import MoneySelector from "./components/dashboardcomp/money/money";
import TenureSelector from "./components/dashboardcomp/tenure";
import ProgressiveLineChart from "./components/progressive_lines";
import type { Bank } from "./components/dashboardcomp/banks/types";

function App() {
 const [gender, setGender] = useState<Gender>("men");
 const [amount, setAmount] = useState(100000);
 const [tenure, setTenure] = useState(36);
 const [bank1, setBank1] = useState<Bank | null>(null);
 const [bank2, setBank2] = useState<Bank | null>(null);
 const [bank3, setBank3] = useState<Bank | null>(null);
 const [bank4, setBank4] = useState<Bank | null>(null);
 const [graphData, setGraphData] = useState<any>({});

 const selectedBanks = [
  bank1,
  bank2,
  bank3,
  bank4,
 ]
  .filter((bank): bank is Bank => bank !== null)
  .map((bank) => bank.bank_name);

useEffect(() => {

  if (selectedBanks.length === 0) {
    setGraphData({});
    return;
  }

  const fetchGraph = async () => {

    try {

      const params = new URLSearchParams();

      selectedBanks.forEach((bank) => {
        params.append("banks", bank);
      });

      params.append(
        "gender",
        gender.includes("women") ? "women" : "men"
      );

      params.append(
        "is_senior",
        String(gender.includes("senior"))
      );

      params.append(
        "principal",
        amount.toString()
      );

      params.append(
        "tenure_months",
        tenure.toString()
      );

      const response = await fetch(
        `http://127.0.0.1:8000/api/v1/fd/banks?${params.toString()}`
      );

      const json = await response.json();

      console.log(json);

      setGraphData(json.data);

    } catch (err) {

      console.error(err);

    }

  };

  fetchGraph();

}, [
  gender,
  amount,
  tenure,
  bank1,
  bank2,
  bank3,
  bank4
]);

const chartColors = [
  "#7C3AED",
  "#EF4444",
  "#2563EB",
  "#10B981",
];

const curves = Object.entries(graphData).map(
  ([bankName, bank]: any, index) => ({
    bankName,
    logo: bank.logo_path,
    color: chartColors[index % chartColors.length],
    points: bank.curve,
  })
);


return (
  <div className="app">
    <div className="comparison-card">
      <div className="hero-section">
            <h1>Why does even 0.5% matter on your FD?</h1>
            <p>Compare your returns across banks instantly.</p>
      </div>
      <div className="dashboard">
        {/* LEFT */}
        <div className="graph-section">
          <div className="graph-placeholder">
            <ProgressiveLineChart curves={curves} />
          </div>
        </div>
        {/* RIGHT */}
        <div className="controls-section">
          <GenderSelector value={gender} onChange={setGender} />
          <MoneySelector value={amount} onChange={setAmount} />
          <TenureSelector value={tenure} onChange={setTenure} />
          
          <BankSelector
            label="Bank 1"
            gender={gender}
            value={bank1}
            onChange={setBank1}
            selectedBanks={selectedBanks}
          />

          <BankSelector
            label="Bank 2"
            gender={gender}
            value={bank2}
            onChange={setBank2}
            selectedBanks={selectedBanks}
          />

          <BankSelector
            label="Bank 3"
            gender={gender}
            value={bank3}
            onChange={setBank3}
            selectedBanks={selectedBanks}
          />

          <BankSelector
            label="Bank 4"
            gender={gender}
            value={bank4}
            onChange={setBank4}
            selectedBanks={selectedBanks}
          />
        </div>
      </div>
    </div>
  </div>
);
}

export default App;

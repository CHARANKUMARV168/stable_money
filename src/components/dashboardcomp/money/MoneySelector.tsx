import EditableDropdown from "@/components/customdropdown/EditableDropdown";


interface MoneySelectorProps {
  value: number;
  onChange: (value: number) => void;
}

const moneyOptions = [
  50000,
  100000,
  200000,
  500000,
  1000000,
];

const formatMoney = (value: number) =>
  `₹${value.toLocaleString("en-IN")}`;

export default function MoneySelector({
  value,
  onChange,
}: MoneySelectorProps) {
  return (
    <EditableDropdown
      label="Amount"
      placeholder="Enter your amount"
      value={value}
      options={moneyOptions}
      formatter={formatMoney}
      customLabel="Enter custom amount"
      onChange={onChange}
      width={260}
    />
  );
}

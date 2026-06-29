import EditableDropdown from "@/components/customdropdown/EditableDropdown";

interface TenureSelectorProps {
  value: number;
  onChange: (value: number) => void;
}

const tenureOptions = [
  6,
  12,
  24,
  36,
  60,
];

const formatTenure = (months: number) => {

  if (months < 12)
    return `${months} Months`;

  if (months % 12 === 0) {

    const years = months / 12;

    return `${years} Year${years > 1 ? "s" : ""}`;

  }

  return `${months} Months`;

};

export default function TenureSelector({
  value,
  onChange,
}: TenureSelectorProps) {
  return (
    <EditableDropdown
      label="Tenure"
      placeholder="Enter tenure in months"
      value={value}
      options={tenureOptions}
      formatter={formatTenure}
      customLabel="Enter custom tenure"
      onChange={onChange}
      width={260}
    />
  );
}
import { BaseDropdown } from "../../Dropdown";
import type { DropdownOption } from "../../Dropdown";
import type { Gender } from "./index";

const genderOptions: DropdownOption<Gender>[] = [
  {
    label: "Men",
    value: "men",
  },
  {
    label: "Women",
    value: "women",
  },
  {
    label: "Senior Men",
    value: "senior-men",
  },
  {
    label: "Senior Women",
    value: "senior-women",
  },
];

interface GenderSelectorProps {
  value: Gender;
  onChange: (value: Gender) => void;
}

export default function GenderSelector({
  value,
  onChange,
}: GenderSelectorProps) {
  return (
    <BaseDropdown
      label="Gender"
      value={value}
      options ={genderOptions}
      onChange={onChange}
      width={250}
    />
  );
}
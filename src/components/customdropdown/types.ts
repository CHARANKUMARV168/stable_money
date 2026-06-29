export interface EditableDropdownProps {
  label: string;

  placeholder: string;

  value: number;

  options: number[];

  onChange: (value: number) => void;

  formatter?: (value: number) => string;

  customLabel?: string;

  width?: number | string;
}
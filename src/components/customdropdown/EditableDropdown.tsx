import { useState, useRef, useEffect } from "react";
import type { EditableDropdownProps } from "./types";
import "./EditableDropdown.css";

export default function EditableDropdown({
  label,
  placeholder,
  value,
  options,
  onChange,
  formatter,
  customLabel = "Custom",
  width = 260,
}: EditableDropdownProps) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [input, setInput] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);

  // Display current selected value
  const displayValue = formatter
    ? formatter(value)
    : value.toString();

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);

        if (!input) {
          setEditing(false);
        }
      }
    };

    document.addEventListener("mousedown", handleOutside);

    return () =>
      document.removeEventListener("mousedown", handleOutside);
  }, [input]);

  const chooseOption = (selectedValue: number) => {
    onChange(selectedValue);
    setOpen(false);
  };

  const startEditing = () => {
    setEditing(true);
    setOpen(false);
    setInput("");
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key !== "Enter") return;

    const enteredValue = Number(input);

    if (Number.isNaN(enteredValue) || enteredValue <= 0) return;

    onChange(enteredValue);

    setEditing(false);
    setInput("");
  };

  return (
    <div
      className="editable-dropdown"
      ref={containerRef}
      style={{ width }}
    >
      <label className="dropdown-label">
        {label}
      </label>

      {editing ? (
        <input
          autoFocus
          className="custom-input"
          placeholder={placeholder}
          value={input}
          type="number"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
      ) : (
        <button
          className="dropdown-button"
          onClick={() => setOpen((prev) => !prev)}
        >
          <span>{displayValue}</span>

          <span>▼</span>
        </button>
      )}

      {open && (
        <div className="dropdown-menu">
          <div
            className="dropdown-item custom-option"
            onClick={startEditing}
          >
            {customLabel}
          </div>

          {options.map((option) => (
            <div
              key={option}
              className="dropdown-item"
              onClick={() => chooseOption(option)}
            >
              {formatter
                ? formatter(option)
                : option.toString()}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
import * as React from "react";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";

export interface DropdownOption<T extends string = string> {
  label: string;
  value: T;
}

interface BaseDropdownProps<T extends string> {
  label: string;
  options: DropdownOption<T>[];
  value?: T;
  onChange: (value: T) => void;
  width?: number | string;
}

const BaseDropdown = <T extends string>({
  label,
  options,
  value,
  onChange,
  width = 240,
}: BaseDropdownProps<T>) => {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const open = Boolean(anchorEl);

  const selectedOption =
    options.find((option) => option.value === value)?.label || label;

  const handleOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelect = (option: DropdownOption<T>) => {
    onChange(option.value);
    handleClose();
  };

  return (
    <>
      <Button
        variant="contained"
        disableElevation
        endIcon={<KeyboardArrowDownRoundedIcon />}
        onClick={handleOpen}
        sx={{
          width,
          height: 56,
          borderRadius: "999px",
          justifyContent: "space-between",
          textTransform: "none",
          backgroundColor: "#F6F8E8",
          color: "#1C3D33",
          fontSize: "1rem",
          fontWeight: 600,
          paddingX: 3,
          border: "1px solid #D4E0C8", 
          "&:hover": {
            backgroundColor: "#EDF3D6",
            border: "1px solid #B5CFA0", 
          },
          "& .MuiButton-endIcon": {
            color: "#4A7C59",               
          },
        }}
      >
        {selectedOption}
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          sx: {
            mt: 1,
            borderRadius: 3,
            minWidth: width,
            boxShadow: "0 8px 24px rgba(28,61,51,0.10)",  // green-tinted shadow
            border: "1px solid #D4E0C8",
            backgroundColor: "#FDFDF8",
          },
        }}
      >
        {options.map((option) => (
          <MenuItem
            key={option.value}
            onClick={() => handleSelect(option)}
            selected={option.value === value}
          >
            {option.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default BaseDropdown;
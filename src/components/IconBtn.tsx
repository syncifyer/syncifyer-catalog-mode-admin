import { Button } from "@syncifyer/react";

interface IconBtnProps {
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  danger?: boolean;
}

/** Small square icon button (accessible name and hover hint = label). */
const IconBtn = ({ label, icon, onClick, disabled, danger }: IconBtnProps) => (
  <Button type="button" size="sm" intent={danger ? "dangerGhost" : "ghost"} aria-label={label} title={label} disabled={disabled} onClick={onClick} className="synccm-iconbtn">
    {icon}
  </Button>
);

export default IconBtn;

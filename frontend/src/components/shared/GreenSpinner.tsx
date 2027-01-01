import React from "react";

type Props = {
  size?: string | number; // e.g. "2rem" or 24
  variant?: "success" | "custom" | string;
  customColor?: string;
  srText?: string;
};

const GreenSpinner: React.FC<Props> = ({
  size = "1.5rem",
  variant = "success",
  customColor,
  srText = "Loading...",
}) => {
  const cssSize = typeof size === "number" ? `${size}px` : size;
  const style =
    variant === "custom" && customColor
      ? { color: customColor, width: cssSize, height: cssSize }
      : { width: cssSize, height: cssSize };
  const classes =
    variant === "custom" ? "spinner-border" : `spinner-border text-${variant}`;

  return (
    <div
      className={classes}
      role="status"
      style={style}
      aria-live="polite"
      aria-busy="true"
    >
      <span className="visually-hidden">{srText}</span>
    </div>
  );
};

export default GreenSpinner;

import type { ComponentProps } from "react";
import { createLink } from "@tanstack/react-router";

// Both variants carry a border so they stay the same height side by side.
const base = "flex shrink-0 items-center justify-center rounded-control border";

const variants = {
  primary: "border-transparent bg-accent text-accent-on",
  secondary: "border-secondary-line bg-secondary text-fg",
};

const sizes = {
  /** 32px, for toolbars and menus. */
  md: "gap-1.5 px-3 py-1.5 text-label",
  /** 40px, matching form inputs. */
  lg: "h-10 gap-2 px-5 text-button",
};

type ButtonStyle = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

type ButtonProps = ComponentProps<"button"> & ButtonStyle;

export default function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={`${base} enabled:hover:brightness-95
        disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]}
        ${sizes[size]} ${className}`}
      {...props}
    />
  );
}

function ButtonAnchor({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ComponentProps<"a"> & ButtonStyle) {
  return (
    <a
      className={`${base} hover:brightness-95 ${variants[variant]}
        ${sizes[size]} ${className}`}
      {...props}
    />
  );
}

/** A router `Link` drawn as a `Button`, for actions that open another page. */
export const ButtonLink = createLink(ButtonAnchor);

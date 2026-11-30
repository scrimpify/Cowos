import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

// DESIGN.md Components > Button: 44px high, 6px radius, focus outline from the base layer,
// disabled at 45% opacity. Primary is ink on platform surfaces.
const buttonVariants = cva(
  "inline-flex h-target items-center justify-center gap-sm rounded-md px-md font-sans text-[1rem] font-semibold transition-colors duration-150 disabled:pointer-events-none disabled:opacity-45",
  {
    variants: {
      variant: {
        primary: "bg-primary text-on-primary hover:bg-primary-hover",
        secondary: "border border-border-strong bg-surface text-text hover:bg-sunken",
        ghost: "bg-transparent text-text hover:bg-sunken",
        danger: "border border-error bg-surface text-error hover:bg-error-tint",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Render the child element (for example a link) with button styling. */
    asChild?: boolean;
  };

export function Button({ className, variant, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant }), className)} {...props} />;
}

export { buttonVariants };

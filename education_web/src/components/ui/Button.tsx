import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        primary:  "bg-primary text-white hover:bg-primary-light shadow-soft",
        accent:   "bg-accent text-white hover:bg-accent-hover shadow-soft",
        outline:  "border-2 border-primary text-primary bg-transparent hover:bg-primary hover:text-white",
        "outline-accent": "border-2 border-accent text-accent bg-transparent hover:bg-accent hover:text-white",
        secondary: "bg-secondary text-foreground hover:bg-border shadow-soft",
        ghost:    "text-foreground hover:bg-secondary",
        white:    "bg-background text-primary hover:bg-primary-50 shadow-soft",
      },
      size: {
        sm:      "h-8 px-3 text-xs rounded-lg",
        md:      "h-10 px-5 text-sm",
        default: "h-11 px-6 text-sm",
        lg:      "h-12 px-8 text-base",
        icon:    "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  icon?: React.ReactNode;
}

function Button({ className, variant, size, loading, icon, children, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : icon ? (
        icon
      ) : null}
      {children}
    </button>
  );
}

export { Button, buttonVariants };

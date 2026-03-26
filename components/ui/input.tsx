import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-ds-border bg-bg-sunken px-3 py-2 text-base text-text-body ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-text-body placeholder:text-text-placeholder focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-bg-sunken disabled:text-text-placeholder disabled:border-none md:text-sm",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }

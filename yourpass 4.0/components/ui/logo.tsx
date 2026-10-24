import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface YourPassLogoProps {
  className?: string;
  size?: "sm" | "default" | "lg" | "xl";
  variant?: "dark" | "light" | "auto";
  showBadge?: boolean;
}

export function YourPassLogo({
  className,
  size = "default",
  variant = "auto",
  showBadge = false,
}: YourPassLogoProps) {
  const heightClass = {
    sm: "h-7",
    default: "h-8 md:h-9",
    lg: "h-10 md:h-11",
    xl: "h-12 md:h-14",
  }[size];

  return (
    <div className={cn("inline-flex items-center gap-2 select-none group", className)}>
      <div className="relative flex items-center">
        <img
          src="/logo.png"
          alt="YourPass"
          className={cn(
            heightClass,
            "w-auto object-contain transition-transform duration-200 group-hover:scale-105 rounded-md",
            variant === "light" && "bg-[#141416] px-2 py-1"
          )}
        />
      </div>

      {showBadge && (
        <span className="hidden sm:inline-flex text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-[#FF5A36]/10 text-[#FF5A36] border border-[#FF5A36]/25">
          Bénin
        </span>
      )}
    </div>
  );
}

export function YourPassBrandLink({
  href = "/",
  className,
  size = "default",
  variant = "auto",
  showBadge = false,
}: {
  href?: string;
  className?: string;
  size?: "sm" | "default" | "lg" | "xl";
  variant?: "dark" | "light" | "auto";
  showBadge?: boolean;
}) {
  return (
    <Link href={href} className={cn("inline-flex items-center focus:outline-none", className)}>
      <YourPassLogo size={size} variant={variant} showBadge={showBadge} />
    </Link>
  );
}

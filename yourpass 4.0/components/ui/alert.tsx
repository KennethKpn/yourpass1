import * as React from "react";
import { cn } from "@/lib/utils";
import { AlertCircle, CheckCircle, Info, X } from "lucide-react";

export interface AlertProps {
  variant?: "default" | "destructive" | "success" | "warning";
  title?: string;
  message: string;
  onClose?: () => void;
  className?: string;
}

const icons = {
  default: <Info className="h-5 w-5 text-primary" />,
  destructive: <AlertCircle className="h-5 w-5 text-destructive" />,
  success: <CheckCircle className="h-5 w-5 text-green-500" />,
  warning: <AlertCircle className="h-5 w-5 text-yellow-500" />,
};

const backgrounds = {
  default: "bg-primary/10 border-primary/20 text-primary",
  destructive: "bg-destructive/10 border-destructive/20 text-destructive",
  success: "bg-green-50 border-green-200 text-green-700",
  warning: "bg-yellow-50 border-yellow-200 text-yellow-700",
};

export function Alert({ variant = "default", title, message, onClose, className }: AlertProps) {
  return (
    <div
      className={cn(
        "relative rounded-xl border p-4 shadow-premium-sm animate-in fade-in slide-in-from-top-2 duration-200",
        backgrounds[variant],
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">{icons[variant]}</div>
        <div className="flex-1">
          {title && <p className="font-semibold text-sm mb-1">{title}</p>}
          <p className="text-sm opacity-90">{message}</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="flex-shrink-0 opacity-70 hover:opacity-100 transition-opacity"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

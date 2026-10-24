"use client";

import * as React from "react";
import { X, CheckCircle, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export interface ToastProps {
  type?: "success" | "error" | "info" | "warning";
  title?: string;
  message: string;
  onClose: () => void;
  duration?: number;
}

export function Toast({
  type = "info",
  title,
  message,
  onClose,
  duration = 5000,
}: ToastProps) {
  React.useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const icons = {
    success: <CheckCircle className="h-5 w-5 text-green-500" />,
    error: <AlertCircle className="h-5 w-5 text-red-500" />,
    info: <Info className="h-5 w-5 text-blue-500" />,
    warning: <AlertCircle className="h-5 w-5 text-yellow-500" />,
  };

  const backgrounds = {
    success: "bg-green-50 border-green-200",
    error: "bg-red-50 border-red-200",
    info: "bg-blue-50 border-blue-200",
    warning: "bg-yellow-50 border-yellow-200",
  };

  return (
    <div
      className={cn(
        "fixed top-4 right-4 z-50 flex w-full max-w-md items-center gap-3 rounded-lg border p-4 shadow-lg animate-in slide-in-from-right duration-300",
        backgrounds[type]
      )}
    >
      {icons[type]}
      <div className="flex-1">
        {title && <p className="font-semibold text-sm">{title}</p>}
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={onClose}
        className="h-6 w-6"
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}

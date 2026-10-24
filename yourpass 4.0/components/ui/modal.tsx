"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

const sizes = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

export function Modal({ isOpen, onClose, title, children, className, size = "md" }: ModalProps) {
  if (!isOpen) return null;

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 animate-in fade-in duration-200"
      />
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "bg-background rounded-2xl shadow-premium-xl border border-border/50 w-full max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 slide-in-from-bottom-4 duration-200",
            sizes[size],
            className
          )}
        >
          {title && (
            <div className="flex items-center justify-between p-6 border-b border-border/50">
              <h2 className="text-xl font-semibold">{title}</h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-accent rounded-xl transition-colors hover:scale-110 active:scale-90"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          )}
          <div className="p-6 overflow-y-auto flex-1">{children}</div>
        </div>
      </div>
    </>
  );
}

"use client";

import * as React from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Button } from "@/components/ui/button";
import { Camera, CameraOff } from "lucide-react";

interface QrScannerProps {
  onScan: (code: string) => void;
  paused?: boolean;
}

const SCANNER_ID = "yourpass-qr-reader";

export function QrScanner({ onScan, paused = false }: QrScannerProps) {
  const [active, setActive] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const scannerRef = React.useRef<Html5Qrcode | null>(null);
  const lastScanRef = React.useRef<string>("");

  const stopScanner = React.useCallback(async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {
        /* déjà arrêté */
      }
      scannerRef.current = null;
    }
    setActive(false);
  }, []);

  const startScanner = async () => {
    setError(null);
    lastScanRef.current = "";

    try {
      const scanner = new Html5Qrcode(SCANNER_ID);
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decoded) => {
          if (paused || !decoded || decoded === lastScanRef.current) return;
          lastScanRef.current = decoded;
          onScan(decoded);
        },
        () => {
          /* scan en cours */
        }
      );
      setActive(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible d'accéder à la caméra"
      );
      await stopScanner();
    }
  };

  React.useEffect(() => {
    return () => {
      stopScanner();
    };
  }, [stopScanner]);

  return (
    <div className="space-y-4">
      <div
        id={SCANNER_ID}
        className="w-full max-w-sm mx-auto rounded-xl overflow-hidden border border-border bg-black min-h-[240px]"
      />
      {error && (
        <p className="text-sm text-destructive text-center">{error}</p>
      )}
      <div className="flex justify-center gap-3">
        {!active ? (
          <Button type="button" variant="gradient" onClick={startScanner}>
            <Camera className="h-4 w-4 mr-2" />
            Activer la caméra
          </Button>
        ) : (
          <Button type="button" variant="outline" onClick={stopScanner}>
            <CameraOff className="h-4 w-4 mr-2" />
            Arrêter
          </Button>
        )}
      </div>
    </div>
  );
}

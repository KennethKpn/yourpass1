"use client";

import * as React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface QrModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventName: string;
  ticketId: string;
  qrDataUrl: string | null;
}

export function QrModal({
  isOpen,
  onClose,
  eventName,
  ticketId,
  qrDataUrl,
}: QrModalProps) {
  const handleDownload = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `yourpass-${ticketId}.png`;
    link.click();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Votre QR code">
      <div className="text-center space-y-4 py-4">
        <p className="font-medium">{eventName}</p>
        <p className="text-sm text-muted-foreground font-mono">{ticketId}</p>
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt="QR Code billet"
            className="mx-auto w-48 h-48 rounded-lg border border-border"
          />
        ) : (
          <p className="text-muted-foreground text-sm">QR code indisponible</p>
        )}
        <Button variant="outline" onClick={handleDownload} disabled={!qrDataUrl}>
          <Download className="h-4 w-4 mr-2" />
          Télécharger
        </Button>
      </div>
    </Modal>
  );
}

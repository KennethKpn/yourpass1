import * as React from "react";
import { Calendar, MapPin, QrCode, Download, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TicketCardProps {
  id: string;
  eventName: string;
  eventDate: string;
  eventVenue: string;
  eventLocation: string;
  ticketType: "standard" | "vip";
  price: number;
  status: "valid" | "used" | "expired";
  onShowQr?: () => void;
  onDownload?: () => void;
  className?: string;
}

export function TicketCard({
  id,
  eventName,
  eventDate,
  eventVenue,
  eventLocation,
  ticketType,
  price,
  status,
  onShowQr,
  onDownload,
  className,
}: TicketCardProps) {
  const eventDateObj = new Date(eventDate);
  const isPast = eventDateObj < new Date();
  const isVip = ticketType === "vip";

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XOF",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const statusColors = {
    valid: "bg-green-500",
    used: "bg-gray-500",
    expired: "bg-red-500",
  };

  const statusLabels = {
    valid: "Valide",
    used: "Utilisé",
    expired: "Expiré",
  };

  return (
    <Card
      className={cn(
        "overflow-hidden border-l-4 transition-all duration-300 hover:shadow-md",
        isVip ? "border-l-purple-500" : "border-l-primary",
        isPast && "opacity-60",
        className
      )}
    >
      <div className={cn("w-1", statusColors[status])} />
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="font-semibold text-lg mb-1">{eventName}</h3>
            <div className="space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2 flex-shrink-0" />
                <span>
                  {eventDateObj.toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div className="flex items-center">
                <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
                <span>
                  {eventVenue}, {eventLocation}
                </span>
              </div>
            </div>
          </div>
          <Badge
            variant={isVip ? "default" : "secondary"}
            className={isVip ? "bg-purple-500" : ""}
          >
            {isVip && <Star className="h-3 w-3 mr-1" />}
            {ticketType.toUpperCase()}
          </Badge>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div>
            <div className="text-lg font-bold">{formatPrice(price)}</div>
            <Badge
              variant="outline"
              className={cn(
                "text-xs",
                status === "valid" && "border-green-500 text-green-700",
                status === "used" && "border-gray-500 text-gray-700",
                status === "expired" && "border-red-500 text-red-700"
              )}
            >
              {statusLabels[status]}
            </Badge>
          </div>

          {!isPast && status === "valid" && (
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={onShowQr}>
                <QrCode className="h-4 w-4 mr-1" />
                QR
              </Button>
              <Button size="sm" variant="outline" onClick={onDownload}>
                <Download className="h-4 w-4 mr-1" />
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

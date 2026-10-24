import * as React from "react";
import Link from "next/link";
import { Calendar, MapPin, Clock, Star, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EventCardProps {
  id: string;
  title: string;
  description: string;
  image: string;
  date: string;
  time: string;
  location: string;
  venue: string;
  price: number;
  vipPrice?: number;
  category: string;
  featured?: boolean;
  className?: string;
}

export function EventCard({
  id,
  title,
  description,
  image,
  date,
  time,
  location,
  venue,
  price,
  vipPrice,
  category,
  featured = false,
  className,
}: EventCardProps) {
  const eventDate = new Date(date);
  const day = eventDate.getDate() || 1;
  const month = eventDate.toLocaleDateString("fr-FR", { month: "short" }).toUpperCase();
  const year = eventDate.getFullYear() || 2026;

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XOF",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="group h-full flex flex-col">
      <Card
        className={cn(
          "h-full flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card hover:border-primary/40 hover:shadow-ticket transition-all duration-300",
          featured && "ring-1 ring-amber-500/30",
          className
        )}
      >
        {/* Visual Header */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />

          {/* Featured Tag */}
          {featured && (
            <div className="absolute top-3 left-3">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500 text-white shadow-sm">
                <Star className="h-3 w-3 fill-current" />
                À la une
              </span>
            </div>
          )}

          {/* Category Chip */}
          <div className="absolute bottom-3 left-3">
            <span className="inline-block px-2.5 py-0.5 rounded-md text-xs font-semibold bg-black/60 backdrop-blur-md text-white border border-white/10">
              {category}
            </span>
          </div>

          {/* Calendar Badge */}
          <div className="absolute top-3 right-3 bg-white/95 dark:bg-[#14161F]/95 backdrop-blur-md rounded-xl p-2 text-center min-w-[50px] shadow-sm border border-black/5 dark:border-white/10">
            <span className="block text-xl font-black leading-tight text-primary">
              {day}
            </span>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              {month}
            </span>
          </div>
        </div>

        {/* Card Body */}
        <CardContent className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-lg text-foreground mb-2 line-clamp-1 group-hover:text-primary transition-colors">
              {title}
            </h3>
            <p className="text-xs text-muted-foreground mb-4 line-clamp-2 leading-relaxed">
              {description}
            </p>

            <div className="space-y-1.5 text-xs text-muted-foreground pt-1 border-t border-border/50">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="truncate font-medium text-foreground/80">
                  {venue}, {location}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <span>
                  {eventDate.toLocaleDateString("fr-FR", {
                    weekday: "short",
                    day: "numeric",
                    month: "long",
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <span>{time}</span>
              </div>
            </div>
          </div>

          {/* Pricing Row */}
          <div className="mt-5 pt-3 border-t border-dashed border-border flex items-center justify-between">
            <div>
              <span className="block text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                Tarif Standard
              </span>
              <span className="text-base font-extrabold text-foreground">
                {formatPrice(price)}
              </span>
            </div>

            {vipPrice && (
              <div className="text-right">
                <span className="block text-[10px] uppercase font-bold tracking-wider text-amber-600 dark:text-amber-400">
                  Tarif VIP
                </span>
                <span className="text-sm font-bold text-amber-600 dark:text-amber-400">
                  {formatPrice(vipPrice)}
                </span>
              </div>
            )}
          </div>
        </CardContent>

        {/* Action Button */}
        <CardFooter className="p-5 pt-0">
          <Link href={`/events/${id}`} className="w-full">
            <Button
              className="w-full justify-between bg-primary hover:bg-primary/95 text-white font-semibold text-xs h-10 rounded-xl transition-all shadow-sm group-hover:shadow-glow-sm"
            >
              <span>Réserver mon pass</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}

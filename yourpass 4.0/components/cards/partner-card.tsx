import * as React from "react";
import { Building2, ExternalLink } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface PartnerCardProps {
  id: string;
  name: string;
  description: string;
  logo: string;
  website?: string;
  category: string;
  className?: string;
}

export function PartnerCard({
  id,
  name,
  description,
  logo,
  website,
  category,
  className,
}: PartnerCardProps) {
  return (
    <Card className={cn("group hover:shadow-lg transition-all duration-300", className)}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-primary to-primary-light flex items-center justify-center">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg">{name}</CardTitle>
              <p className="text-sm text-muted-foreground">{category}</p>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <p className="text-sm text-muted-foreground line-clamp-3">{description}</p>
      </CardContent>

      <CardFooter>
        {website && (
          <a
            href={website}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex w-full items-center justify-center whitespace-nowrap rounded-xl border-2 border-border bg-background px-6 py-2 text-sm font-medium transition-all duration-200 hover:border-primary/50 hover:bg-accent hover:shadow-glow-sm"
            )}
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            Visiter le site
          </a>
        )}
      </CardFooter>
    </Card>
  );
}

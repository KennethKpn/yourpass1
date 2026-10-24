"use client";

import * as React from "react";
import { useAdminAccess } from "@/hooks/use-admin-access";
import { useToast } from "@/context/toast-context";
import { Cause } from "@/types/donations";
import { CAUSE_CATEGORY_LABELS } from "@/types/donations";
import { formatXof, getProgressPercent } from "@/lib/donation-utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader } from "@/components/ui/loader";
import { CheckCircle, XCircle, Clock, Ban } from "lucide-react";

export default function AdminCausesPage() {
  const { ready } = useAdminAccess();
  const { addToast } = useToast();
  const [causes, setCauses] = React.useState<Cause[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [filter, setFilter] = React.useState<"all" | "pending" | "approved" | "rejected">(
    "pending"
  );

  const load = React.useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/causes");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCauses(
        (data.causes || []).map((c: Record<string, unknown>) => ({
          id: String(c.id),
          title: String(c.title),
          description: String(c.description),
          category: c.category,
          subcategory: c.subcategory ? String(c.subcategory) : undefined,
          image: String(c.image || ""),
          goal_amount: Number(c.goal_amount),
          raised_amount: Number(c.raised_amount ?? 0),
          contributor_count: Number(c.contributor_count ?? 0),
          status: c.status,
          created_by: c.created_by ? String(c.created_by) : null,
          created_at: String(c.created_at),
          updated_at: String(c.updated_at),
        }))
      );
    } catch (e) {
      addToast({
        type: "error",
        title: "Erreur",
        message: e instanceof Error ? e.message : "Chargement impossible",
      });
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  React.useEffect(() => {
    if (ready) load();
  }, [ready, load]);

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch("/api/admin/causes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      addToast({
        type: "success",
        title: "Mis à jour",
        message: `Cause ${status === "approved" ? "approuvée" : "refusée"}`,
      });
      load();
    } catch (e) {
      addToast({
        type: "error",
        title: "Erreur",
        message: e instanceof Error ? e.message : "Échec",
      });
    }
  };

  const filtered = causes.filter(
    (c) => filter === "all" || c.status === filter
  );

  const pendingCount = causes.filter((c) => c.status === "pending").length;

  if (!ready || loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Modération des causes</h1>
        <p className="text-muted-foreground">
          Approuvez, refusez ou fermez les collectes solidaires.{" "}
          {pendingCount > 0 && (
            <span className="text-primary font-medium">
              {pendingCount} en attente
            </span>
          )}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["pending", "approved", "rejected", "all"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full text-sm font-medium ${
              filter === f
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {f === "pending" && "En attente"}
            {f === "approved" && "Approuvées"}
            {f === "rejected" && "Refusées"}
            {f === "all" && "Toutes"}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Aucune cause dans cette catégorie.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((cause) => (
            <Card key={cause.id} className="shadow-premium overflow-hidden">
              <div className="flex flex-col md:flex-row">
                <img
                  src={cause.image}
                  alt=""
                  className="md:w-48 h-40 md:h-auto object-cover"
                />
                <div className="flex-1 p-5 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={cause.status} />
                    <span className="text-xs text-muted-foreground">
                      {CAUSE_CATEGORY_LABELS[cause.category]}
                    </span>
                  </div>
                  <h3 className="font-semibold text-lg">{cause.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {cause.description}
                  </p>
                  <p className="text-sm">
                    Objectif {formatXof(cause.goal_amount)} ·{" "}
                    {getProgressPercent(cause.raised_amount, cause.goal_amount)}%
                    collecté · {cause.contributor_count} dons
                  </p>
                  {cause.status === "pending" && (
                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        variant="gradient"
                        onClick={() => updateStatus(cause.id, "approved")}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approuver
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-destructive"
                        onClick={() => updateStatus(cause.id, "rejected")}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Refuser
                      </Button>
                    </div>
                  )}
                  {cause.status === "approved" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatus(cause.id, "closed")}
                    >
                      <Ban className="h-4 w-4 mr-1" />
                      Fermer la collecte
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { icon: React.ReactNode; label: string; className: string }> = {
    pending: {
      icon: <Clock className="h-3 w-3" />,
      label: "En attente",
      className: "bg-yellow-500/10 text-yellow-700",
    },
    approved: {
      icon: <CheckCircle className="h-3 w-3" />,
      label: "Approuvée",
      className: "bg-green-500/10 text-green-700",
    },
    rejected: {
      icon: <XCircle className="h-3 w-3" />,
      label: "Refusée",
      className: "bg-red-500/10 text-red-700",
    },
    closed: {
      icon: <Ban className="h-3 w-3" />,
      label: "Fermée",
      className: "bg-muted text-muted-foreground",
    },
  };
  const c = config[status] || config.pending;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${c.className}`}
    >
      {c.icon}
      {c.label}
    </span>
  );
}

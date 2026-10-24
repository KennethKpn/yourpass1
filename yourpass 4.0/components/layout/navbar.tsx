"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  Search,
  User,
  LogIn,
  LayoutDashboard,
  LogOut,
  Ticket as TicketIcon,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { YourPassLogo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/auth-context";
import { getDashboardPathForRole } from "@/lib/auth-routes";

interface NavbarProps {
  className?: string;
}

export function Navbar({ className }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);
  const pathname = usePathname();
  const { user, loading, role, signOut } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  React.useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  const navLinks = [
    { href: "/", label: "Accueil" },
    { href: "/events", label: "Événements" },
    { href: "/dons", label: "Dons & Solidarité" },
    { href: "/faq", label: "FAQ" },
    { href: "/contact", label: "Contact" },
  ];

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
    setIsMenuOpen(false);
  };

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled
          ? "bg-background/90 backdrop-blur-xl border-b border-border/70 shadow-sm py-2.5"
          : "bg-background/85 backdrop-blur-xl border-b border-border/50 py-3.5",
        className
      )}
    >
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex items-center justify-between h-14">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 transition-opacity hover:opacity-95 focus:outline-none"
            aria-label="YourPass Accueil"
          >
            <YourPassLogo size="default" showBadge={true} />
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-1 bg-muted/60 p-1 rounded-full border border-border/50">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-200",
                    isActive
                      ? "bg-primary text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground hover:bg-background/70"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center gap-3">
            <Link href="/events" aria-label="Rechercher des événements">
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground gap-2 text-xs font-medium"
              >
                <Search className="h-4 w-4 text-primary" />
                <span>Explorer</span>
              </Button>
            </Link>

            {!loading && user ? (
              <div className="flex items-center gap-2">
                <Link href={getDashboardPathForRole(role)}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 text-xs font-semibold h-9"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5 text-primary" />
                    <span>Dashboard</span>
                  </Button>
                </Link>

                <Link href="/dashboard/tickets">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-muted-foreground hover:text-foreground"
                    title="Mes billets"
                  >
                    <TicketIcon className="h-4 w-4 text-primary" />
                  </Button>
                </Link>

                <div className="h-4 w-px bg-border mx-1" />

                <div className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full bg-muted/80 border border-border/50">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                    {(user.user_metadata?.firstname?.[0] || "U").toUpperCase()}
                  </div>
                  <span className="text-xs font-medium max-w-[100px] truncate">
                    {user.user_metadata?.firstname || "Compte"}
                  </span>
                  <button
                    onClick={handleSignOut}
                    className="text-muted-foreground hover:text-destructive p-1 transition-colors"
                    title="Déconnexion"
                    aria-label="Déconnexion"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/auth/login">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs font-semibold h-9 px-3.5"
                  >
                    Connexion
                  </Button>
                </Link>
                <Link href="/auth/register">
                  <Button
                    size="sm"
                    className="bg-primary hover:bg-primary/95 text-white shadow-sm text-xs font-semibold h-9 px-4 gap-1.5"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>S&apos;inscrire</span>
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <button
            className="md:hidden p-2 text-foreground hover:bg-muted rounded-lg transition-colors focus:outline-none"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMenuOpen && (
        <div className="md:hidden bg-background/98 backdrop-blur-xl border-b border-border shadow-lg animate-in slide-up duration-200">
          <div className="container mx-auto px-4 py-4 space-y-3">
            <div className="space-y-1">
              {navLinks.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname?.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-foreground hover:bg-muted"
                    )}
                  >
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="pt-3 border-t border-border/60 space-y-2">
              {!loading && user ? (
                <>
                  <Link href={getDashboardPathForRole(role)}>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-sm gap-2.5 h-10"
                    >
                      <LayoutDashboard className="h-4 w-4 text-primary" />
                      Tableau de bord ({role || "utilisateur"})
                    </Button>
                  </Link>
                  <Link href="/dashboard/tickets">
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-sm gap-2.5 h-10"
                    >
                      <TicketIcon className="h-4 w-4 text-primary" />
                      Mes Billets achetés
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-sm text-destructive hover:text-destructive gap-2.5 h-10"
                    onClick={handleSignOut}
                  >
                    <LogOut className="h-4 w-4" />
                    Se déconnecter
                  </Button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link href="/auth/login" className="w-full">
                    <Button variant="outline" className="w-full text-xs font-semibold h-10">
                      <LogIn className="h-3.5 w-3.5 mr-1.5" />
                      Connexion
                    </Button>
                  </Link>
                  <Link href="/auth/register" className="w-full">
                    <Button className="w-full bg-primary hover:bg-primary/95 text-white text-xs font-semibold h-10">
                      S&apos;inscrire
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

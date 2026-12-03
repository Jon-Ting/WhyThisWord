import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BookOpen, Home, Info, Languages, Menu, Moon, Sparkles, Sun } from "lucide-react";
import { useSettings } from "@/hooks/use-settings";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import logoIconLight from "../../assets/logos/brand-icon-square-light.svg";
import logoIconDark from "../../assets/logos/brand-icon-square-dark.svg";

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem("theme") : null;
    const prefersDark =
      typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = stored ? stored === "dark" : prefersDark;
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);
  const toggle = () => {
    const next = !dark;
    console.log(`[Theme] Switching to ${next ? "dark" : "light"} mode`);
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // ignore
    }
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle theme"
      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

function AISynthesisToggle() {
  const { aiSynthesisEnabled, updateSettings } = useSettings();
  return (
    <button
      type="button"
      onClick={() => {
        const next = !aiSynthesisEnabled;
        console.log(`[AI] Synthesis toggled ${next ? "ON" : "OFF"}`);
        updateSettings({ aiSynthesisEnabled: next });
      }}
      aria-label={
        aiSynthesisEnabled ? "Disable AI-generated analysis" : "Enable AI-generated analysis"
      }
      aria-pressed={aiSynthesisEnabled}
      title={aiSynthesisEnabled ? "Disable AI-generated analysis" : "Enable AI-generated analysis"}
      className={
        "inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors " +
        (aiSynthesisEnabled
          ? "border-accent-scholar/30 bg-accent-scholar/10 text-accent-scholar hover:bg-accent-scholar/20"
          : "border-border text-muted-foreground hover:bg-accent hover:text-foreground")
      }
    >
      <Sparkles className="h-4 w-4" />
    </button>
  );
}

export function SiteHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navItem = (to: string, label: string, className = "") => (
    <Link
      to={to}
      className={
        "text-sm transition-colors " +
        (pathname === to || (to !== "/" && pathname.startsWith(to))
          ? "text-foreground"
          : "text-muted-foreground hover:text-foreground") +
        (className ? ` ${className}` : "")
      }
    >
      {label}
    </Link>
  );
  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-3 sm:px-6">
        <Link
          to="/"
          aria-label="Why This Word home"
          className="flex shrink-0 items-center gap-2.5 min-w-0"
        >
          <img
            src={logoIconLight}
            alt="Why This Word logo"
            className="h-7 w-7 shrink-0 object-contain dark:hidden"
          />
          <img
            src={logoIconDark}
            alt=""
            aria-hidden="true"
            className="hidden h-7 w-7 shrink-0 object-contain dark:block"
          />
          <span className="hidden whitespace-nowrap font-serif text-lg leading-none tracking-tight sm:inline">
            Why This Word
          </span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {navItem("/", "Home")}
          {navItem("/reader/john-1", "Reader")}
          {navItem("/words", "Words")}
          {navItem("/about", "About")}
          <div className="flex items-center gap-2 border-l border-border/50 pl-6">
            <AISynthesisToggle />
            <ThemeToggle />
          </div>
        </nav>
        <div className="flex min-w-0 items-center gap-2 md:hidden">
          {navItem("/reader/john-1", "Reader", "whitespace-nowrap font-medium")}
          <MobileMenu pathname={pathname} />
        </div>
      </div>
    </header>
  );
}

function MobileMenu({ pathname }: { pathname: string }) {
  const { aiSynthesisEnabled, updateSettings } = useSettings();
  const linkClass = "flex w-full items-center gap-2";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Open navigation and settings"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <Menu className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>Navigation</DropdownMenuLabel>
        <DropdownMenuItem asChild>
          <Link to="/" className={linkClass} aria-current={pathname === "/" ? "page" : undefined}>
            <Home className="h-4 w-4" />
            Home
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link
            to="/reader/$ref"
            params={{ ref: "john-1" }}
            className={linkClass}
            aria-current={pathname.startsWith("/reader") ? "page" : undefined}
          >
            <BookOpen className="h-4 w-4" />
            Reader
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link
            to="/words"
            className={linkClass}
            aria-current={pathname === "/words" ? "page" : undefined}
          >
            <Languages className="h-4 w-4" />
            Words
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link
            to="/about"
            className={linkClass}
            aria-current={pathname === "/about" ? "page" : undefined}
          >
            <Info className="h-4 w-4" />
            About
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Settings</DropdownMenuLabel>
        <DropdownMenuCheckboxItem
          checked={aiSynthesisEnabled}
          onCheckedChange={(checked) => updateSettings({ aiSynthesisEnabled: checked })}
          aria-label={
            aiSynthesisEnabled ? "Disable AI-generated analysis" : "Enable AI-generated analysis"
          }
        >
          <span className="flex flex-col gap-0.5">
            <span className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              AI-generated analysis
            </span>
            <span className="text-xs leading-snug text-muted-foreground">
              Sends uncached comparisons to the configured AI service.
            </span>
          </span>
        </DropdownMenuCheckboxItem>
        <div className="px-2 py-1.5">
          <ThemeToggle />
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/70">
      <div className="mx-auto max-w-6xl px-6 py-10 text-xs text-muted-foreground">
        <p className="font-serif italic">
          A study companion for contrastive semantics in the biblical text.
        </p>
      </div>
    </footer>
  );
}

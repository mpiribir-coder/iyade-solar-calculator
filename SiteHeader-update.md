# components/SiteHeader.tsx – add the two calculator links

I could not see your current `SiteHeader.tsx`, so this is written to drop into whatever
structure you already have. Do not replace the file. Make these three small edits.

## 1. Add the link data (top of the file, below your imports)

```tsx
interface CalculatorNavLink {
  readonly href: string;
  readonly label: string;
}

const CALCULATOR_NAV_LINKS: ReadonlyArray<CalculatorNavLink> = [
  { href: "/roof-replacement-calculator", label: "Roof Replacement Cost" },
  { href: "/heat-pump-vs-furnace-calculator", label: "Heat Pump vs. Furnace" },
];
```

If `Link` from `next/link` is not already imported, add:

```tsx
import Link from "next/link";
```

## 2. Desktop nav – paste right after your existing links, inside the same `<nav>`

Reuse the exact `className` your existing desktop links use. The class below is only a
fallback that matches the navy / green palette.

```tsx
{CALCULATOR_NAV_LINKS.map((link) => (
  <Link
    key={link.href}
    href={link.href}
    className="text-sm font-medium text-slate-200 transition hover:text-emerald-400"
  >
    {link.label}
  </Link>
))}
```

## 3. Mobile menu – paste right after your existing mobile links

Reuse your existing mobile link `className` and, if you have one, the handler that closes
the menu (for example `onClick={() => setOpen(false)}`).

```tsx
{CALCULATOR_NAV_LINKS.map((link) => (
  <Link
    key={link.href}
    href={link.href}
    onClick={() => setMobileOpen(false)}
    className="block rounded-md px-3 py-2 text-base font-medium text-slate-100 hover:bg-white/10 hover:text-emerald-400"
  >
    {link.label}
  </Link>
))}
```

Replace `setMobileOpen` with the name of your own state setter, or delete the `onClick`
line if your menu closes on navigation by itself.

Nothing else in the header changes, so your logo, existing links, Solar calculator link and
mobile layout stay exactly as they are.

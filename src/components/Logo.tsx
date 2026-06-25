// Logotipo oficial Laura G.Arias.
// variant="blanco" → versión blanca (para fondos oscuros / navy).
// variant="color"  → versión principal negro + pink (para fondos claros).

export function Logo({
  variant = "blanco",
  className = "h-9 w-auto",
}: {
  variant?: "blanco" | "color";
  className?: string;
}) {
  const src = variant === "blanco" ? "/logo-blanco.svg" : "/logo.svg";
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="Laura G.Arias" className={className} />
  );
}

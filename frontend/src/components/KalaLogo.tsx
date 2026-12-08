interface KalaLogoProps {
  variant?: "primary" | "secondary" | "monogram" | "monogram-circle";
  light?: boolean;
  className?: string;
}

export function KalaLogo({
  variant = "primary",
  light = false,
  className = "",
}: KalaLogoProps) {
  const colorFilter = light ? "brightness-0 invert opacity-90" : "";

  if (variant === "monogram" || variant === "monogram-circle") {
    return (
      <img
        src="/images/kala-monogram.png"
        alt="KALA Monogram"
        className={`w-16 h-16 md:w-20 md:h-20 object-contain inline-block select-none ${colorFilter} ${className}`}
      />
    );
  }

  const src =
    variant === "primary"
      ? "/images/kala-primary.png"
      : "/images/kala-secondary.png";

  return (
    <img
      src={src}
      alt="KALA — Coffee & Moments"
      className={`${
        variant === "primary"
          ? "h-28 md:h-36" // Logo besar di halaman Login / Hero
          : "h-12 md:h-14" // Logo di Navbar atas
      } w-auto object-contain inline-block select-none ${colorFilter} ${className}`}
    />
  );
}
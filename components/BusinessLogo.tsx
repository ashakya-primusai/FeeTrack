import { Dumbbell } from "lucide-react";
import { getAvatarLetter } from "@/lib/utils";

interface BusinessLogoProps {
  name: string;
  logoUrl?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-16 w-16 text-lg",
};

const ICON_SIZES = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-7 w-7",
};

export function BusinessLogo({
  name,
  logoUrl,
  size = "md",
  className = "",
}: BusinessLogoProps) {
  const sizeClass = SIZE_CLASSES[size];

  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={`${name} logo`}
        className={`shrink-0 rounded-full object-cover ${sizeClass} ${className}`}
      />
    );
  }

  const letter = getAvatarLetter(name, "");

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-white/15 font-medium text-white ${sizeClass} ${className}`}
      aria-hidden
    >
      {letter !== "?" ? (
        letter
      ) : (
        <Dumbbell className={ICON_SIZES[size]} />
      )}
    </div>
  );
}

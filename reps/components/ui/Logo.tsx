import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

export function Logo({ className, size = "md", showText = true }: LogoProps) {
  const sizes = {
    sm: { icon: 22, text: "text-base" },
    md: { icon: 28, text: "text-xl" },
    lg: { icon: 40, text: "text-3xl" },
  };

  const s = sizes[size];

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <svg
        width={s.icon}
        height={s.icon}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="48" height="48" rx="8" fill="#4f46e5" />
        <path
          d="M14 16C14 14.895 14.895 14 16 14H20C21.105 14 22 14.895 22 16V32C22 33.105 21.105 34 20 34H16C14.895 34 14 33.105 14 32V16Z"
          fill="white"
        />
        <path
          d="M26 16C26 14.895 26.895 14 28 14H32C33.105 14 34 14.895 34 16V24C34 25.105 33.105 26 32 26H28C26.895 26 26 25.105 26 24V16Z"
          fill="white"
          opacity="0.75"
        />
        <path
          d="M26 28C26 26.895 26.895 26 28 26H32C33.105 26 34 26.895 34 28V32C34 33.105 33.105 34 32 34H28C26.895 34 26 33.105 26 32V28Z"
          fill="white"
          opacity="0.45"
        />
      </svg>
      {showText && (
        <span
          className={cn(
            s.text,
            "font-bold tracking-tight text-zinc-100"
          )}
        >
          REPS
        </span>
      )}
    </div>
  );
}

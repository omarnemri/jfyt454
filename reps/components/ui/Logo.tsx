import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

export function Logo({ className, size = "md", showText = true }: LogoProps) {
  const sizes = {
    sm: { icon: 24, text: "text-lg" },
    md: { icon: 32, text: "text-2xl" },
    lg: { icon: 48, text: "text-4xl" },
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
        <defs>
          <linearGradient id="repsGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="50%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="12" fill="url(#repsGrad)" />
        <path
          d="M14 16C14 14.895 14.895 14 16 14H20C21.105 14 22 14.895 22 16V32C22 33.105 21.105 34 20 34H16C14.895 34 14 33.105 14 32V16Z"
          fill="white"
        />
        <path
          d="M26 16C26 14.895 26.895 14 28 14H32C33.105 14 34 14.895 34 16V24C34 25.105 33.105 26 32 26H28C26.895 26 26 25.105 26 24V16Z"
          fill="white"
          opacity="0.8"
        />
        <path
          d="M26 28C26 26.895 26.895 26 28 26H32C33.105 26 34 26.895 34 28V32C34 33.105 33.105 34 32 34H28C26.895 34 26 33.105 26 32V28Z"
          fill="white"
          opacity="0.6"
        />
      </svg>
      {showText && (
        <span
          className={cn(
            s.text,
            "font-black tracking-tighter bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent"
          )}
        >
          REPS
        </span>
      )}
    </div>
  );
}

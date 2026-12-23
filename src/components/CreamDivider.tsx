interface CreamDividerProps {
  topColor: string;
  bottomColor: string;
  flip?: boolean;
}

export function CreamDivider({ topColor, bottomColor, flip = false }: CreamDividerProps) {
  return (
    <div
      aria-hidden="true"
      style={{ backgroundColor: topColor }}
      className="relative -mb-px w-full overflow-hidden leading-none"
    >
      <svg
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className={`block h-9 w-full sm:h-14 ${flip ? 'scale-x-[-1]' : ''}`}
      >
        <path
          d="M0,36 C210,74 410,0 720,34 C1030,68 1240,6 1440,38 L1440,72 L0,72 Z"
          fill={bottomColor}
        />
      </svg>
    </div>
  );
}

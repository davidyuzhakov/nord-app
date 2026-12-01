interface LogoProps {
  size?: 'md' | 'lg';
  className?: string;
  showText?: boolean;
}

const SIZE_CONFIG = {
  md: {
    container: 'gap-2',
    image: 'size-10',
    size: 40,
    text: 'text-xl',
    dot: 'size-1.5 -translate-y-1.5 ml-px',
  },
  lg: {
    container: 'gap-3',
    image: 'size-12',
    size: 48,
    text: 'text-2xl',
    dot: 'size-2 -translate-y-1.5 ml-0.5',
  },
} as const;

export function Logo({
  size = 'md',
  className = '',
  showText = true,
}: LogoProps) {
  const currentSize = SIZE_CONFIG[size];

  return (
    <div
      className={`flex items-center ${currentSize.container} ${className}`.trim()}
    >
      <img
        className={`${currentSize.image} rounded-full object-cover`}
        src="/logo-winter.png"
        alt="Логотип Nord App"
        width={currentSize.size}
        height={currentSize.size}
        draggable={false}
        decoding="async"
      />
      {showText && (
        <span
          className={`${currentSize.text} tracking-tighter select-none font-bold flex gap-0.5 items-end`}
        >
          Nord App
          <span className={`${currentSize.dot} rounded-full bg-primary`} />
        </span>
      )}
    </div>
  );
}

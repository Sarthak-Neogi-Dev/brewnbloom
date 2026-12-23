export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="24" cy="24" r="23" fill="#2B1D16" />
      <path
        d="M14 26h17v4.5A7.5 7.5 0 0 1 23.5 38h-2A7.5 7.5 0 0 1 14 30.5V26Z"
        stroke="#FAF6EF"
        strokeWidth="1.8"
      />
      <path
        d="M31 27h2.2a3.3 3.3 0 0 1 0 6.6H31"
        stroke="#FAF6EF"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M24 17c0-4 3.4-7 7.5-7-.2 4.2-3.4 7-7.5 7Z"
        fill="#9DB38B"
      />
      <path
        d="M24 17c-1.2-3.4-4-5.5-7.5-5.5.4 3.7 3.4 5.8 7.5 5.5Z"
        fill="#D5A35C"
      />
      <path d="M24 22v-6" stroke="#FAF6EF" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

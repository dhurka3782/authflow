// Glyphs from Google's Material Icons (Apache 2.0), subset to the ones used.
const glyphs = {
  dash: 0xe2a0,
  email: 0xf018,
  lock: 0xe3b1,
  visibility: 0xe6bd,
  visibilityOff: 0xe6be,
  google: 0xe2ce,
  apple: 0xf04be,
  facebook: 0xe255,
  check: 0xf636,
};

export function Icon({ name, className = "" }: { name: keyof typeof glyphs; className?: string }) {
  return (
    <span aria-hidden="true" className={`material-icon ${className}`}>
      {String.fromCodePoint(glyphs[name])}
    </span>
  );
}

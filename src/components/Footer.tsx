import { Language, translate } from "../translations";

interface FooterProps {
  language: Language;
}

export default function Footer({ language }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 w-full pt-4 pb-1 select-none">
      <div className="border-t border-emerald-800/10 pt-4 text-center space-y-1">
        <p className="text-sm font-serif font-bold text-emerald-950 tracking-wide">
          {translate(language, "appName")}
        </p>
        <p className="text-[11px] text-emerald-900/70 font-medium max-w-md mx-auto leading-relaxed px-2">
          {translate(language, "footerTagline")}
        </p>
        <p className="text-[10px] text-emerald-800/50 font-semibold pt-1">
          © {year} {translate(language, "appName")}
        </p>
      </div>
    </footer>
  );
}

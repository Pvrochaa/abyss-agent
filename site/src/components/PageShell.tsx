import Nav from "./Nav";
import Footer from "./Footer";

export default function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <main id="main" className="min-h-[60vh] pt-10">
        {children}
      </main>
      <Footer />
    </>
  );
}

export function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header>
      <p className="font-mono-tag mb-4 text-[12px] uppercase text-cyan">{eyebrow}</p>
      <h1 className="text-3xl font-semibold sm:text-[2.6rem] sm:leading-[1.1]">{title}</h1>
      {children && (
        <div className="mt-5 max-w-xl text-[15px] leading-relaxed text-text-secondary">
          {children}
        </div>
      )}
    </header>
  );
}

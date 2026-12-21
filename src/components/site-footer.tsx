const credits = {
  name: "Tiago Ramos Dev",
  github: "https://github.com/TiagoRamos1082",
  linkedin: "https://www.linkedin.com/in/tiago-ramos-",
};

export default function SiteFooter() {
  const profiles = [
    { label: "GitHub", url: credits.github },
    { label: "LinkedIn", url: credits.linkedin },
  ];

  return (
    <footer className="border-t border-[#e6dacc] bg-[#fff8ed] text-[#42605b]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-5 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>
          Desenvolvido por <span className="font-semibold text-[#183c38]">{credits.name}</span>
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {profiles.map(({ label, url }) =>
            url ? (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#236a64] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                {label}
              </a>
            ) : (
              <span key={label}>{label}</span>
            ),
          )}
        </div>
      </div>
    </footer>
  );
}

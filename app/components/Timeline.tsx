"use client";

interface Entry {
  id: number;
  company: string;
  title: string;
  dateLabel: string;
  desc: string;
  ongoing: boolean;
  logoSrc: string;
  wideLogo?: boolean;
  diploma?: boolean;
}

const entries: Entry[] = [
  {
    id: 0,
    company: "University of Alberta",
    title: "BSc Computer Science",
    dateLabel: "2021 – 2026",
    desc: "Survived four and a half years of assignments due at 11:59 and walked out with a CS degree.",
    ongoing: false,
    logoSrc: "/Uofa_logo.png",
    diploma: true,
  },
  {
    id: 1,
    company: "Keyera",
    title: "IT Business Solutions Co-op",
    dateLabel: "May – Dec 2025",
    desc: "Happy member of the Corporate Solutions and Data Foundations project, making data easier to get to with the Data Storefront.",
    ongoing: false,
    logoSrc: "/keyera_logo.png",
  },
  {
    id: 2,
    company: "Gibson Energy",
    title: "Information Services Analyst",
    dateLabel: "Mar – Jun 2026",
    desc: "IT service desk: imaging laptops and onboarding people. Monitors rescued: 47.",
    ongoing: false,
    logoSrc: "/Gibson_Energy_logo.png",
    wideLogo: true,
  },
  {
    id: 3,
    company: "CNRL",
    title: "Technical Business Analyst",
    dateLabel: "Jun 2026 – now",
    desc: "Helping AI initiatives get off the ground and backing up PA and FDC, turning business asks into things that can be built.",
    ongoing: true,
    logoSrc: "/cnrl-icon.png",
  },
];

export default function Timeline() {
  return (
    <section id="experience" className="page-section">
      <h2 className="hand-heading reveal">
        where I&apos;ve been
        <svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true">
          <path d="M3 9 C 50 3, 120 12, 197 5" />
        </svg>
      </h2>

      <ul className="badge-pile reveal d-80">
        {entries.map((entry) => (
          <li key={entry.id} className={`badge${entry.ongoing ? " badge-current" : ""}${entry.diploma ? " badge-diploma" : ""}`} tabIndex={0}>
            <div className="badge-window">
              <div className={`badge-photo${entry.wideLogo ? " badge-logo-wide" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={entry.logoSrc} alt="" />
              </div>
              <div className="badge-details">
                <p className="badge-date">{entry.dateLabel}</p>
                <p className="badge-desc">{entry.desc}</p>
              </div>
            </div>
            <h3 className="badge-company">{entry.company}</h3>
            <p className="badge-role">{entry.title}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

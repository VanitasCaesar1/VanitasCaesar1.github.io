import { earlier, jobs, links, quote, skills, thing, things, yearOnGitHub, type Thing } from "@/lib/content";
import shots from "@/lib/shots.json";
import { Card } from "./Card";
import { Shot } from "./Shot";
import { Strip } from "./Strip";

const Title = ({ id, children }: { id: string; children: React.ReactNode }) => <h2 id={id} className="text-title">{children}</h2>;

/** Everything on the table in plain words, for anyone who would rather read, and for pages without 3D. */
export function List() {
  return (
    <details className="list wrap" id="list">
      <summary className="link inline-block cursor-pointer">Read it all as a list</summary>
      <div className="mt-10 grid gap-x-16 gap-y-12 md:grid-cols-2">
        {things.map((t) => <Entry key={t.id} {...t} />)}
      </div>
    </details>
  );
}
function Entry({ id, name, about, points, stack, links: to }: Thing) {
  return (
    <article id={`list-${id}`}>
      <h3 className="text-lead">{name}</h3>
      <p className="mt-1">{about}</p>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-soft marker:text-line">{points.map((p) => <li key={p.text}>{p.lead && <b className="font-semibold text-ink">{p.lead} </b>}{p.text}</li>)}</ul>
      {stack && <p className="mt-3 text-small text-soft">{stack.join(", ")}</p>}
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1">{to.map((l) => <a key={l.href} href={l.href} className="link">{l.label}</a>)}</p>
    </article>
  );
}

export function Experience() {
  return (
    <section className="wrap" aria-labelledby="experience">
      <Title id="experience">Experience</Title>
      {jobs.map((j) => {
        const t = thing(j.id)!;
        return (
          <article key={j.id} className="job">
            <header>
              <h3 className="text-sub"><a href={j.href} className="link">{j.company}</a></h3>
              <p className="mt-2">{j.role}</p>
              <p className="text-soft">{j.when}</p>
            </header>
            <ul className="grid gap-3.5">{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
            <div className={`prints prints-${j.id}`}>{j.shots.map((src) => <Shot key={src} {...t.shots!.find((s) => s.src === src)!} />)}</div>
            {t.caption && <p className="job-note text-small text-soft">{t.caption}</p>}
          </article>
        );
      })}
      <div className="mt-24 grid gap-x-16 gap-y-10 md:grid-cols-2">
        {earlier.map((e) => <div key={e.what}><h3>{e.what}</h3><p className="text-soft">{e.when}</p><p className="mt-2 max-w-[52ch]">{e.text}</p></div>)}
      </div>
    </section>
  );
}

/** The live websites, as prints in a row. Each one opens its site. */
export function Websites() {
  const sites = things.filter((t) => t.shots && !jobs.some((j) => j.id === t.id));
  const day = new Date(shots.taken).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <section aria-labelledby="websites">
      <div className="wrap">
        <Title id="websites">Websites</Title>
        <p className="mt-3 max-w-[52ch] text-soft">{sites.length} sites, all live. Photographed on {day}.</p>
      </div>
      <Strip>
        {sites.map((t) => (
          <li key={t.id}>
            <a href={t.links[0].href} className="site">
              <Shot {...t.shots![0]} />
              <span className="mt-4 block font-semibold">{t.name}</span>
              <span className="block text-small text-soft">{t.links[0].href.replace(/^https:\/\/|\/$/g, "")}</span>
            </a>
          </li>
        ))}
      </Strip>
    </section>
  );
}

export function Skills() {
  return (
    <section className="wrap" aria-labelledby="skills">
      <Title id="skills">Skills</Title>
      <dl className="skills">{skills.map((s) => <div key={s.group}><dt>{s.group}</dt><dd>{s.items.join(", ")}</dd></div>)}</dl>
      <p className="mt-10 text-soft"><span className="tabular-nums">{yearOnGitHub}</span> contributions on <a href="https://github.com/VanitasCaesar1" className="link">GitHub</a> in the past year.</p>
    </section>
  );
}

export function Contact() {
  return (
    <section className="wrap" aria-labelledby="contact">
      <Title id="contact">Contact</Title>
      <Card />
      <p className="mt-9 flex flex-wrap gap-x-5 gap-y-2">{links.slice(1).map((l) => <a key={l.label} href={l.href} className="link">{l.label}</a>)}</p>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="wrap mt-28 pb-14 text-small text-soft">
      <p className="max-w-[60ch]">&ldquo;{quote.text}&rdquo; {quote.by}</p>
      <p className="mt-6 max-w-[74ch]">
        The wrench, music box, billboard, telephone, fan, padlock and butter were modelled for this page in Blender, and so was everything inside the tin. The drill, tin, frame, bust, elephant and controller come from <a className="link" href="https://polyhaven.com">Poly Haven</a> and the bread from <a className="link" href="https://ambientcg.com">ambientCG</a>, which both give their work away. Set in Anek Latin.
      </p>
    </footer>
  );
}

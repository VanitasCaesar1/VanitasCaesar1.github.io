import { Contact, Experience, Footer, List, Skills, Websites } from "@/components/Sections";
import { Table } from "@/components/table/Table";
import { links } from "@/lib/content";

export default function Page() {
  return (
    <>
      <a href="#experience" className="skip">Skip the table</a>
      <nav aria-label="Sections" className="top">
        <a href="#experience" className="link">Experience</a>
        <a href="#websites" className="link">Websites</a>
        <a href="#skills" className="link">Skills</a>
        <a href="#contact" className="link">Contact</a>
      </nav>
      <main id="main">
        <Table>
          <h1 className="text-name">Chakravarthi Chintapatla</h1>
          <p className="mt-4 text-lead">I’m co-founder and CTO of Borrro. Before that I built Treato from 0 to 1: the apps, the backend and the AI inside them.</p>
          <p className="mt-3 text-lead">Everything on this table is something I made. Pick one up.</p>
          <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1">{links.map((l) => <a key={l.label} href={l.href} className="link">{l.label}</a>)}</p>
        </Table>
        <List />
        <Experience />
        <Websites />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

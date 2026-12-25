import Link from "next/link";
import { certifications, education, publications } from "@/lib/data/resume";
import { experience } from "@/lib/data/portfolioOverrides";
import { Certificate } from "./Certificate";
import { Scramble } from "./Scramble";
import { Orbit } from "./scenes";

export function Record() {
  const isro = experience[0];
  return (
    <section className="hx-record">
      <div className="hx-band hx-recordgrid">
        <div id="experience">
          <h2><Scramble text="Experience and study" /></h2>
          <article>
            <time>2026 – 2027</time>
            <h3>University of Warwick</h3>
            <p>MSc Cyber Security Engineering, Coventry, UK</p>
          </article>
          <article className="space">
            <Orbit />
            <time>{isro.period}</time>
            <h3>ISRO LEOS</h3>
            <p>{isro.role}</p>
            <ul>{isro.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
          </article>
          <article>
            <time>{education.period}</time>
            <h3>{education.institution}</h3>
            <p>{education.degree}, CGPA {education.cgpa}</p>
          </article>
        </div>
        <div id="research">
          <h2><Scramble text="Research" /></h2>
          {publications.map((p) => (
            <article key={p.id}>
              <time>{p.focus}</time>
              <h3>{p.title}</h3>
              <p>{p.venue}</p>
            </article>
          ))}
          <p className="more"><Link href="/blog">Read my weekly threat briefings</Link></p>
        </div>
      </div>
      <div id="certifications" className="hx-band hx-certs">
        <h2><Scramble text="Certificates" /></h2>
        <ul>
          {certifications.map((c) => (
            <li key={c.id}>
              <a href={c.url} target="_blank" rel="noopener noreferrer">
                <Certificate of={c} sizes="(max-width: 560px) 92vw, 400px" />
                <b>{c.title}</b><span>{c.issuer}, {c.year}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

import Link from "next/link";
import { certifications, education, publications } from "@/lib/data/resume";
import { experience } from "@/lib/data/portfolioOverrides";
import { Picture } from "./Picture";
import { Scramble } from "./Scramble";

/** /certificates/some_name.jpg is shown from /pictures/cert-some-name. */
const pictureOf = (url: string) => `/pictures/cert-${url.split("/").pop()!.split(".")[0].replaceAll("_", "-")}`;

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
            <p>MSc Cyber Security Engineering, Coventry</p>
          </article>
          <article>
            <time>{isro.period}</time>
            <h3>ISRO LEOS</h3>
            <p>{isro.role}, Bangalore</p>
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
          {[...certifications].sort((a, b) => Number(b.url.startsWith("/")) - Number(a.url.startsWith("/"))).map((c) => (
            <li key={c.id}>
              <a href={c.url} target="_blank" rel="noopener noreferrer">
                {c.url.startsWith("/") && <Picture src={pictureOf(c.url)} widths={[480, 960]} sizes="(max-width: 560px) 92vw, 300px" width={1300} height={940} alt="" />}
                <b>{c.title}</b><span>{c.issuer}, {c.year}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

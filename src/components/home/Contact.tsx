import { personal } from "@/lib/data/resume";
import { Inbox } from "./scenes";
import { Scramble } from "./Scramble";

export function Contact() {
  return (
    <footer id="contact" className="hx-contact">
      <div className="hx-band">
        <div className="art" data-line="end" data-join="0.69,0.47"><Inbox /></div>
        <h2><Scramble text="Hiring for security operations or detection engineering?" /></h2>
        <a className="mail" href={`mailto:${personal.email}`}>{personal.email}</a>
        <p>I am open to security engineering, SOC, detection and incident response roles in the UK.</p>
        <nav aria-label="Profiles">
          <a href={personal.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={personal.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="#top">Back to top</a>
        </nav>
      </div>
    </footer>
  );
}

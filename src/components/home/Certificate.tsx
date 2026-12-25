import type { certifications } from "@/lib/data/resume";
import { Picture } from "./Picture";

/** /certificates/some_name.jpg is shown from /pictures/cert-some-name. */
const pictureOf = (url: string) => `/pictures/cert-${url.split("/").pop()!.split(".")[0].replaceAll("_", "-")}`;

/** The certificate itself, or a plain card in the same shape when it is only published on the issuer's site. */
export function Certificate({ of: c, sizes, eager }: { of: (typeof certifications)[number]; sizes: string; eager?: boolean }) {
  if (c.url.startsWith("/")) return <Picture src={pictureOf(c.url)} widths={[480, 960]} sizes={sizes} width={1300} height={940} alt="" eager={eager} />;
  return (
    <span className="hx-credential">
      <i>{c.issuer}</i>
      <strong>{c.title.replace(`${c.issuer} `, "").replace(" Specialization", "")}</strong>
      <em>Specialization, {c.year}. Verified on {c.status}.</em>
    </span>
  );
}

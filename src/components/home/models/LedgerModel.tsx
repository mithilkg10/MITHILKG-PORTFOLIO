"use client";

import { useEffect, useState } from "react";

/** A small working copy of the CarbonEx ledger: hash = SHA-256(previous hash | record). */
type Block = { buyer: string; quantity: number; previous: string; hash: string };
const ZERO = "0".repeat(64);
const buyers = ["Steel works", "Airline", "Cement plant", "Data centre", "Shipping line"];
const LISTED = 500;
const record = (b: Pick<Block, "buyer" | "quantity">, n: number) => JSON.stringify({ trade: n + 1, buyer: b.buyer, quantity: b.quantity });

async function sha256(text: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}
async function append(chain: Block[], quantity: number): Promise<Block[]> {
  const buyer = buyers[chain.length % buyers.length];
  const previous = chain[chain.length - 1]?.hash ?? ZERO;
  return [...chain, { buyer, quantity, previous, hash: await sha256(`${previous}|${record({ buyer, quantity }, chain.length)}`) }];
}

export function LedgerModel() {
  const [chain, setChain] = useState<Block[]>([]);
  const [bad, setBad] = useState<number[]>([]);
  const [quantity, setQuantity] = useState("80");
  const [message, setMessage] = useState("");
  const left = LISTED - chain.reduce((sum, b, i) => sum + (i === 1 && b.quantity === 9000 ? 60 : b.quantity), 0);
  const edited = chain[1]?.quantity === 9000;

  useEffect(() => {
    let live = true;
    (async () => {
      let c: Block[] = [];
      for (const q of [120, 60, 45]) c = await append(c, q);
      if (live) setChain(c);
    })();
    return () => { live = false; };
  }, []);
  // Recompute every hash from its record, exactly as the audit page does.
  useEffect(() => {
    let live = true;
    Promise.all(chain.map((b, i) => sha256(`${i ? chain[i - 1].hash : ZERO}|${record(b, i)}`))).then((hashes) => {
      if (live) setBad(hashes.flatMap((h, i) => (h === chain[i].hash ? [] : [i])));
    });
    return () => { live = false; };
  }, [chain]);

  const q = Number(quantity);
  const whole = quantity.trim() !== "" && Number.isInteger(q) && q > 0;
  const checks: [string, boolean][] = [
    ["The credit exists", true], ["The seller owns it", true], ["It is listed for sale", true],
    ["No other trade has locked it", true], ["Whole number above zero", whole], [`Within the ${left} left`, whole && q <= left],
  ];

  const trade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!whole) return setMessage("Refused. Quantity must be a whole number above zero.");
    if (q > left) return setMessage(`Refused. Only ${left} credits are available in this listing.`);
    setChain(await append(chain, q));
    setMessage(`Trade recorded. ${left - q} credits left in the listing.`);
  };
  const tamper = () => {
    setChain(chain.map((b, i) => (i === 1 ? { ...b, quantity: edited ? 60 : 9000 } : b)));
    setMessage("");
  };

  return (
    <div className="hx-model hx-ledger">
      <ol tabIndex={0} aria-label="Trade ledger">
        {chain.map((b, i) => (
          <li key={b.hash} className={bad.includes(i) ? "bad" : ""}>
            <b>{b.quantity.toLocaleString("en-GB")} credits</b><span>{b.buyer}</span>
            <code><small>Previous</small>{b.previous.slice(0, 10)}</code>
            <code><small>Hash</small>{b.hash.slice(0, 10)}</code>
          </li>
        ))}
      </ol>
      <p className={bad.length ? "hx-verdict no" : "hx-verdict"} role="status">
        {bad.length
          ? <><b>Tampering found in trade {bad[0] + 1}.</b> Its record no longer produces the stored hash.</>
          : <><b>Chain intact.</b> {message || "Every record still matches its SHA-256 hash."}</>}
      </p>
      <form onSubmit={trade}>
        <label htmlFor="carbon-qty">Credits to buy</label>
        <input id="carbon-qty" inputMode="numeric" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        <button type="submit" disabled={edited}>Make the trade</button>
        <button type="button" className="alt" aria-pressed={edited} onClick={tamper}>{edited ? "Undo the edit" : "Secretly edit trade 2"}</button>
      </form>
      <div className="hx-checks">
        <h4>Checked before a trade is recorded</h4>
        <ul>
          {checks.map(([label, ok], i) => (
            <li key={i} className={ok ? "" : "fail"}>
              <svg viewBox="0 0 18 18" role="img" aria-label={ok ? "Passes" : "Fails"}><path d={ok ? "M3 9.5 7.2 14 15 4.5" : "M4 4 14 14M14 4 4 14"} /></svg>{label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

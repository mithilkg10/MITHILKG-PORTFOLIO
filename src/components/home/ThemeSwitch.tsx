"use client";

import { useEffect, useState } from "react";
import { changeTheme, startTheme, type Theme } from "./theme";

/** One button that fades the whole page between blue and red. */
export function ThemeSwitch() {
  const [theme, setTheme] = useState<Theme>("blue");
  useEffect(() => setTheme(startTheme()), []);
  const flip = () => { const to = theme === "blue" ? "red" : "blue"; setTheme(to); changeTheme(to); };
  return (
    <button type="button" className="hx-theme" role="switch" aria-checked={theme === "red"} aria-label="Red theme" onClick={flip}>
      <i aria-hidden="true" /><span aria-hidden="true">{theme === "red" ? "Red" : "Blue"}</span>
    </button>
  );
}

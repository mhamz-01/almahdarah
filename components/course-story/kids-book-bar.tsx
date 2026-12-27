"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import kids from "./kids.module.css";

/** Keeps the booking button in reach between the opening screen and the closing one. */
export function KidsBookBar({ href }: { href: string }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const ends = ["kids-open", "kids-close"].map((id) => document.getElementById(id));
    const update = () => {
      const vh = window.innerHeight;
      const [open, close] = ends.map((el) => el?.getBoundingClientRect());
      setShown(!!open && !!close && open.bottom < vh * 0.4 && close.top > vh);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className={kids.bar} data-shown={shown} inert={!shown}>
      <span>Meet the teacher first, then decide.</span>
      <Link href={href}>Book a free demo</Link>
    </div>
  );
}

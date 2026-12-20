"use client";

import Image from "next/image";
import { useState } from "react";
import type { Scene } from "./course-scenes";

/**
 * A course's scene. The night picture loads lazily as it nears the screen; the sunrise one is only
 * requested once the visitor has actually brought that course forward, and fades in when it has arrived.
 */
export function CourseArt({ scene, active, sizes }: { scene: Scene; active: boolean; sizes: string }) {
  const [wanted, setWanted] = useState(active);
  const [shown, setShown] = useState(false);
  const [lit, setLit] = useState(false);
  if (active && !wanted) setWanted(true);

  const src = (time: "night" | "light") => `/assets/courses/${scene.folder}/${time}.${scene.ext}`;

  return (
    <>
      {!shown && <div className="absolute inset-0 animate-pulse bg-white/5 motion-reduce:animate-none" />}
      <Image src={src("night")} alt="" fill sizes={sizes} onLoad={() => setShown(true)} className="object-cover object-bottom" />
      {wanted && (
        <Image
          src={src("light")}
          alt=""
          fill
          sizes={sizes}
          onLoad={() => setLit(true)}
          className={`object-cover object-bottom transition-opacity duration-[1600ms] motion-reduce:transition-none ${
            active && lit ? "opacity-100 delay-[1500ms]" : "opacity-0"
          }`}
        />
      )}
    </>
  );
}

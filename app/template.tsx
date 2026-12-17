"use client";
import { useEffect, useRef } from "react";
export default function Template({ children }: { children: React.ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop = false,
      close = () => {};
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (stop) return;
        gsap.registerPlugin(ScrollTrigger);
        const ctx = gsap.context(() => {
          if (el.current?.querySelector(".pagehead h1"))
            gsap.from(".pagehead h1", {
              y: 22,
              clipPath: "inset(0 0 100% 0)",
              duration: 0.65,
              ease: "power3.out",
            });
          gsap.utils
            .toArray<HTMLElement>(".pad:not(.story *) h2")
            .forEach((x) =>
              gsap.from(x, {
                y: 25,
                duration: 0.8,
                ease: "power2.out",
                scrollTrigger: { trigger: x, start: "top 98%", once: true },
              }),
            );
        }, el);
        close = () => ctx.revert();
      },
    );
    return () => {
      stop = true;
      close();
    };
  }, []);
  return <div ref={el}>{children}</div>;
}

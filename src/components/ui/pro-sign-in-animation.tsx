"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const ringSizes = [300, 372, 452, 542, 644, 758, 884, 1000];

function Icon({ name, className = "" }: { name: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <use href={`#floo-${name}`} />
    </svg>
  );
}

export interface ProSignInAnimationProps {
  children?: React.ReactNode;
  brandMark?: React.ReactNode;
  brandTitle?: string;
  brandSubtitle?: string;
  navAction?: React.ReactNode;
  footerText?: string;
  footerLinks?: { label: string; href: string }[];
  gradientTheme?: "cyber" | "au";
}

export const Component = () => {
  const portalRef = useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const portal = portalRef.current;
    if (!portal) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) return;

    let frame: number;
    let px = 0;
    let py = 0;
    let targetX = 0;
    let targetY = 0;

    const handlePointerMove = (event: PointerEvent) => {
      targetX = (event.clientX / window.innerWidth) * 2 - 1;
      targetY = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const animate = () => {
      px += (targetX - px) * 0.05;
      py += (targetY - py) * 0.05;

      portal.style.setProperty("--tx", `${px * -14}px`);
      portal.style.setProperty("--ty", `${py * -10}px`);

      frame = requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", handlePointerMove);
    frame = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={portalRef}
      className={`floo-signin ${hovering ? "is-hovering" : ""}`}
    >
      {/* SVG icon definitions */}
      <svg className="floo-defs" aria-hidden="true">
        <symbol id="floo-mail" viewBox="0 0 24 24">
          <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5">
            <path d="M10 20H14C17.7712 20 19.6569 20 20.8284 18.8284C22 17.6569 22 15.7712 22 12C22 8.22876 22 6.34315 20.8284 5.17157C19.6569 4 17.7712 4 14 4H10C6.22876 4 4.34315 4 3.17157 5.17157C2 6.34315 2 8.22876 2 12C2 15.7712 2 17.6569 3.17157 18.8284C4.34315 20 6.22876 20 10 20Z" />
            <path d="M6 8L8.1589 9.79908C9.99553 11.3296 10.9139 12.0949 12 12.0949C13.0861 12.0949 14.0045 11.3296 15.8411 9.79908L18 8" />
          </g>
        </symbol>

        <symbol id="floo-lock" viewBox="0 0 24 24">
          <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5">
            <path d="M8 22H16C18.8284 22 20.2426 22 21.1213 21.1213C22 20.2426 22 18.8284 22 16C22 13.1716 22 11.7574 21.1213 10.8787C20.2426 10 18.8284 10 16 10H8C5.17157 10 3.75736 10 2.87868 10.8787C2 11.7574 2 13.1716 2 16C2 18.8284 2 20.2426 2.87868 21.1213C3.75736 22 5.17157 22 8 22Z" />
            <path d="M12 14V18M6 10V8C6 4.68629 8.68629 2 12 2C15.3137 2 18 4.68629 18 8V10" />
          </g>
        </symbol>

        <symbol id="floo-eye" viewBox="0 0 24 24">
          <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5">
            <path d="M12 4C7.81811 4 4.97196 6.49956 3.27489 8.70433C2.42496 9.80853 2 10.3606 2 12C2 13.6394 2.42496 14.1915 3.27489 15.2957C4.97196 17.5004 7.81811 20 12 20C16.1819 20 19.028 17.5004 20.7251 15.2957C21.575 14.1915 22 13.6394 22 12C22 10.3606 21.575 9.80853 20.7251 8.70433C19.028 6.49956 16.1819 4 12 4Z" />
            <path d="M15 12C15 13.6569 13.6569 15 12 15C10.3431 15 9 13.6569 9 12C9 10.3431 10.3431 9 12 9C13.6569 9 15 10.3431 15 12Z" />
          </g>
        </symbol>

        <symbol id="floo-arrow" viewBox="0 0 24 24">
          <path
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M4 12H20M14 18L20 12L14 6"
          />
        </symbol>

        <symbol id="floo-google" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.4a4.6 4.6 0 0 1-2 3v2.6h3.3c1.9-1.8 2.9-4.4 2.9-7.5Z" />
          <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.6c-.9.6-2.1 1-3.4 1a5.9 5.9 0 0 1-5.5-4.1H3.1v2.7A10 10 0 0 0 12 22Z" />
          <path fill="#FBBC05" d="M6.5 13.9a6 6 0 0 1 0-3.8V7.4H3.1a10 10 0 0 0 0 9.2l3.4-2.7Z" />
          <path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.9 1.5l2.9-2.9A9.8 9.8 0 0 0 3.1 7.4l3.4 2.7A5.9 5.9 0 0 1 12 6Z" />
        </symbol>

        <symbol id="floo-facebook" viewBox="0 0 512 512">
          <path fill="#1877F2" d="M504 256C504 119 393 8 256 8S8 119 8 256c0 123.78 90.69 226.38 209.25 245V327.69h-63V256h63v-54.64c0-62.15 37-96.48 93.67-96.48 27.14 0 55.52 4.84 55.52 4.84v61h-31.28c-30.8 0-40.41 19.12-40.41 38.73V256h68.78l-11 71.69h-57.78V501C413.31 482.38 504 379.78 504 256z" />
        </symbol>
      </svg>

      {/* Background portal */}
      <div className="glow" />

      <svg className="rings" viewBox="0 0 2000 2000" aria-hidden="true">
        <defs>
          <linearGradient
            id="floo-arc-gradient"
            gradientUnits="userSpaceOnUse"
            x1="300"
            y1="300"
            x2="1700"
            y2="1700"
          >
            <stop stopColor="#02EEFF" />
            <stop offset=".55" stopColor="#7FA0FF" />
            <stop offset="1" stopColor="#4B64BF" />
          </linearGradient>
        </defs>

        <circle className="wave" cx="1000" cy="1000" r="300" />
        <circle className="wave wave-b" cx="1000" cy="1000" r="300" />

        {ringSizes.map((radius, index) => {
          const length = 9 + (index % 3) * 5;

          return (
            <React.Fragment key={radius}>
              <circle
                className="base"
                cx="1000"
                cy="1000"
                r={radius}
              />
              <circle
                className={`arc ${index % 2 ? "reverse" : ""}`}
                cx="1000"
                cy="1000"
                r={radius}
                pathLength="100"
                strokeDasharray={`${length} ${100 - length}`}
                style={{
                  "--duration": `${38 + index * 12}s`,
                  animationDelay: `${-index * 7.3}s`,
                } as React.CSSProperties}
              />
            </React.Fragment>
          );
        })}
      </svg>

      {/* Header */}
      <header className="top">
        <img
          src="https://cdn.21st.dev/assets/mirror/2d/2d0d55f4b7b572e2f3836310e95b30403d2058d72a3827f0722f82f64eed81d7.svg"
          alt="Floo.design"
        />

        <div className="join">
          New to Floo.design?
          <a href="#">
            Create account
            <Icon name="arrow" />
          </a>
        </div>
      </header>

      {/* Sign-in form */}
      <main className="col">
        <svg className="mark rise" viewBox="0 0 24 24" aria-label="Floo.design">
          <rect
            className="h2"
            width="24"
            height="24"
            rx="6.5"
            fill="#0B0B0F"
          />
          <path
            className="h1"
            fill="#FAFAFA"
            d="M10.94 19.31C10.67 19.27 10.4 19.05 10.31 18.81C10.27 18.7 10.27 18.57 10.26 16.59C10.25 14.3 10.26 14.41 10.12 14.3C9.95 14.17 9.79 14.18 9.49 14.36C9.18 14.54 8.71 14.77 8.49 14.84C7.94 15.02 7.7 15.04 6.47 15.03L5.46 15.02L5.31 14.96C5.15 14.88 4.99 14.72 4.91 14.56C4.86 14.45 4.86 14.42 4.85 13.63C4.84 12.68 4.85 12.62 5.02 12.41C5.1 12.31 5.16 12.26 5.3 12.19L5.48 12.1L6.55 12.09C7.47 12.08 7.64 12.07 7.76 12.04C8.19 11.91 8.59 11.59 8.77 11.23C8.89 10.98 8.9 10.93 8.92 9.98C8.94 9.04 8.96 8.85 9.07 8.39C9.57 6.42 11.37 4.9 13.55 4.6C13.92 4.55 14.81 4.55 15.09 4.59C15.61 4.67 15.74 4.71 16.14 4.88C16.66 5.1 17.03 5.4 17.34 5.86C17.55 6.18 17.65 6.41 17.76 6.86C17.9 7.4 17.9 7.17 17.9 11.95L17.9 18.73C17.9 19.05 17.63 19.31 17.3 19.31C17.04 19.28 16.78 19.23 16.53 19.15C15.45 18.8 14.78 18.01 14.58 16.85C14.55 16.63 14.54 16.29 14.53 12.39L14.52 8.17L14.47 8.06C14.4 7.91 14.21 7.74 14.08 7.69C13.7 7.56 13.17 7.67 12.79 7.96C12.53 8.16 12.35 8.44 12.25 8.81C12.18 9.06 12.18 9.69 12.24 9.94C12.33 10.3 12.45 10.65 12.61 10.94C12.69 11.11 12.84 11.4 12.93 11.57C13.02 11.75 13.16 12.06 13.24 12.26C13.45 12.79 13.53 13.11 13.61 13.68C13.64 13.91 13.64 18.66 13.61 18.78C13.58 18.9 13.46 19.07 13.36 19.14C13.14 19.28 13.11 19.3 12.87 19.32C12.58 19.34 11.08 19.34 10.94 19.31Z"
          />
        </svg>

        <h1 className="rise">Welcome back.</h1>
        <p className="sub rise">Your next chapter awaits.</p>

        <label className="field field-active rise">
          <Icon name="mail" className="ic" />
          <span className="caret" />
          <span>Email address</span>
        </label>

        <label className="field rise">
          <Icon name="lock" className="ic" />
          <span>Password</span>
          <Icon name="eye" className="ic eye" />
        </label>

        <a className="forgot rise" href="#">
          Forgot password?
        </a>

        <button
          className="primary rise"
          type="button"
          onPointerEnter={() => setHovering(true)}
          onPointerLeave={() => setHovering(false)}
        >
          Sign in
          <Icon name="arrow" />
        </button>

        <div className="or rise">
          <i />
          or
          <i />
        </div>

        <button className="soc rise" type="button">
          <Icon name="google" />
          Continue with Google
        </button>

        <button className="soc rise" type="button">
          <Icon name="facebook" />
          Continue with Facebook
        </button>
      </main>

      {/* Footer */}
      <footer className="foot">
        <span>Your next chapter starts here.</span>
        <nav>
          <a href="#">Terms</a>
          <a href="#">Privacy</a>
        </nav>
      </footer>
    </div>
  );
};

/**
 * Composable Orbital Rings Background Portal.
 * Wraps any form with the interactive mouse-following orbital rings and glows.
 */
export function ProSignInPortal({
  children,
  gradientTheme = "au",
  className = "",
}: {
  children: React.ReactNode;
  gradientTheme?: "cyber" | "au";
  className?: string;
}) {
  const portalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const portal = portalRef.current;
    if (!portal) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) return;

    let frame: number;
    let px = 0;
    let py = 0;
    let targetX = 0;
    let targetY = 0;

    const handlePointerMove = (event: PointerEvent) => {
      targetX = (event.clientX / window.innerWidth) * 2 - 1;
      targetY = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const animate = () => {
      px += (targetX - px) * 0.05;
      py += (targetY - py) * 0.05;

      portal.style.setProperty("--tx", `${px * -14}px`);
      portal.style.setProperty("--ty", `${py * -10}px`);

      frame = requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", handlePointerMove);
    frame = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={portalRef} className={`floo-signin relative overflow-hidden ${className}`}>
      {/* Background portal */}
      <div className="glow" />

      <svg className="rings" viewBox="0 0 2000 2000" aria-hidden="true">
        <defs>
          {gradientTheme === "au" ? (
            <linearGradient
              id="floo-arc-gradient"
              gradientUnits="userSpaceOnUse"
              x1="300"
              y1="300"
              x2="1700"
              y2="1700"
            >
              <stop stopColor="#00E5FF" />
              <stop offset=".45" stopColor="#009B4D" />
              <stop offset="1" stopColor="#F59E0B" />
            </linearGradient>
          ) : (
            <linearGradient
              id="floo-arc-gradient"
              gradientUnits="userSpaceOnUse"
              x1="300"
              y1="300"
              x2="1700"
              y2="1700"
            >
              <stop stopColor="#02EEFF" />
              <stop offset=".55" stopColor="#7FA0FF" />
              <stop offset="1" stopColor="#4B64BF" />
            </linearGradient>
          )}
        </defs>

        <circle className="wave" cx="1000" cy="1000" r="300" />
        <circle className="wave wave-b" cx="1000" cy="1000" r="300" />

        {ringSizes.map((radius, index) => {
          const length = 9 + (index % 3) * 5;

          return (
            <React.Fragment key={radius}>
              <circle className="base" cx="1000" cy="1000" r={radius} />
              <circle
                className={`arc ${index % 2 ? "reverse" : ""}`}
                cx="1000"
                cy="1000"
                r={radius}
                pathLength="100"
                strokeDasharray={`${length} ${100 - length}`}
                style={{
                  "--duration": `${38 + index * 12}s`,
                  animationDelay: `${-index * 7.3}s`,
                } as React.CSSProperties}
              />
            </React.Fragment>
          );
        })}
      </svg>

      {children}
    </div>
  );
}

export default Component;


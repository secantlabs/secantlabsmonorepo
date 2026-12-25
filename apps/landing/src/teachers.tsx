import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { SCENES, embedCode, type Scene } from "./scenes";
import "./styles.css";
import "./teachers.css";

const WARP = "https://warp.us.com";
const FEEDBACK_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSefVUq7YqCi0UoJetDCnbdD-HuDWf8xdhAXw1tHhClZKev4fw/viewform";
const LIVE = SCENES.find((s) => s.id === "eigen")!;

/** Warp announces itself once it has loaded; we answer by playing the scene. */
function LiveScene() {
  const frame = useRef<HTMLIFrameElement>(null);
  // Mounted after hydration, so the listener is in place before Warp loads.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const warp = frame.current?.contentWindow;
      if (e.origin !== WARP || e.source !== warp || e.data !== "warp:ready") return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      warp?.postMessage("warp:autoplay", WARP);
    };
    window.addEventListener("message", onMessage);
    setMounted(true);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  return (
    <div className="live">
      <div className="live-stage">
        {mounted && (
          <iframe
            ref={frame}
            src={LIVE.url}
            title="Live Warp scene: eigenvectors of a 2 by 2 matrix"
          />
        )}
      </div>
      <p>This one is live. Press play, or change any number in the matrix.</p>
    </div>
  );
}

function CopyButton({ label, of, text }: { label: string; of: string; text: string }) {
  const [said, setSaid] = useState("");
  useEffect(() => {
    if (!said) return;
    const t = setTimeout(() => setSaid(""), 1600);
    return () => clearTimeout(t);
  }, [said]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setSaid("Copied");
    } catch {
      setSaid("Couldn’t copy");
    }
  };
  return (
    <button type="button" onClick={copy} aria-label={`${said || label}: ${of}`}>
      {said || label}
    </button>
  );
}

function SceneRow({ scene }: { scene: Scene }) {
  return (
    <li className="scene" id={scene.id}>
      <a
        className="thumb"
        href={scene.url}
        target="_blank"
        rel="noopener"
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          src={`/teachers/${scene.id}.webp`}
          alt=""
          width="520"
          height="390"
          loading="lazy"
        />
      </a>
      <div>
        <p className="scene-topic">{scene.topic}</p>
        <h3>{scene.title}</h3>
        <p>
          <b>Ask:</b> {scene.ask}
        </p>
        <p className="scene-see">
          <b>They’ll see:</b> {scene.see}
        </p>
        <p className="scene-actions">
          <a
            href={scene.url}
            target="_blank"
            rel="noopener"
            aria-label={`Open scene: ${scene.title}`}
          >
            Open scene
          </a>
          <CopyButton label="Copy link" of={scene.title} text={scene.url} />
          <CopyButton
            label="Copy embed code"
            of={scene.title}
            text={embedCode(scene)}
          />
        </p>
      </div>
    </li>
  );
}

function Teachers() {
  return (
    <div className="page teachers">
      <nav className="nav">
        <a className="brand" href="/">
          <img className="brand-mark" src="/logo.svg" alt="" width="24" height="24" />
          <span className="brand-name">Secant Labs</span>
        </a>
        <div className="nav-links">
          <a href="#scenes">Scenes</a>
          <a href="#permission">Permission</a>
          <a href="#privacy">Privacy</a>
        </div>
      </nav>

      <header className="hero">
        <div className="hero-inner">
          <h1>Show your class what a matrix does.</h1>
          <p className="hero-sub">
            Warp is a free linear algebra sandbox that runs in the browser. Here
            are ten scenes to project, assign or embed. Students don’t need an
            account, and there’s nothing to install.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#scenes">
              See the ten scenes
            </a>
            <a className="btn btn-ghost" href={WARP} target="_blank" rel="noopener">
              Open Warp
            </a>
          </div>
        </div>
        <LiveScene />
      </header>

      <main>
        <section className="section">
          <div className="section-head">
            <h2>Three ways to use it</h2>
          </div>
          <ul className="ways">
            <li>
              <b>Project it.</b> Ask the question, take predictions, then open the
              scene and press play.
            </li>
            <li>
              <b>Assign it.</b> A scene is just a link. Change the numbers, copy
              the address, and students open exactly what you built.
            </li>
            <li>
              <b>Embed it.</b> Paste the embed code into your course page. In
              Canvas, use the HTML editor. If your school blocks embeds, a link
              works just as well.
            </li>
          </ul>
        </section>

        <section className="section" id="scenes">
          <div className="section-head">
            <h2>Ten scenes, in course order</h2>
            <p>
              Each comes with a question for your class. Scenes open on the
              finished picture, so ask before you put one on the screen. You can
              edit everything in them.
            </p>
          </div>
          <ol className="scenes">
            {SCENES.map((s) => (
              <SceneRow key={s.id} scene={s} />
            ))}
          </ol>
        </section>

        {/* Repeated in the license section of each repo's README. Change both. */}
        <section className="section prose" id="permission">
          <h2>Free for any class</h2>
          <p>You don’t need to ask us first. As a teacher or student, you may:</p>
          <ul>
            <li>link to, assign and project Warp, Flux and Warp Lessons</li>
            <li>embed them in course sites, slides and free online textbooks</li>
            <li>use screenshots and recordings in lectures, handouts and papers</li>
          </ul>
          <p>
            If you publish something that uses them, please credit “Warp by Secant
            Labs” with a link to warp.us.com.
          </p>
          <p>
            This doesn’t cover copying the source code or including the tools in
            something you sell. For either of those, <a href={FEEDBACK_URL}>ask us</a>.
          </p>
        </section>

        {/* Has to stay true of src/analytics.ts in Warp and in Flux. */}
        <section className="section prose" id="privacy">
          <h2>What we collect</h2>
          <p>
            We never ask students for a name, an email or an account. Their work
            stays in the browser and in the links they share. It isn’t saved on a
            server.
          </p>
          <p>
            On our own sites, we use Google Analytics to count visits and a few
            actions, such as opening 3D mode. Warp also records formulas that show
            an error, so we can fix the confusing ones. Scenes embedded in your
            course page don’t send us any of this.
          </p>
        </section>

        <section className="section prose">
          <h2>Going further</h2>
          <p>
            <a href="https://toringastich.github.io/warp-lessons/">Warp Lessons</a>{" "}
            are illustrated readings on determinants, eigenvectors, the cross
            product and the SVD, with live scenes built in.
          </p>
          <p>
            Teaching multivariable calculus? <a href="/flux/">Flux</a> does the same
            for vector fields, divergence and curl.
          </p>
        </section>

        <section className="section prose">
          <h2>Tell us what your course needs</h2>
          <p>
            If you use Warp in class, or a scene you want is missing,{" "}
            <a href={FEEDBACK_URL}>send us a note</a>. Tell us the course and the
            topic, and we’ll try to build it.
          </p>
        </section>
      </main>

      <footer className="footer">
        <span>Secant Labs · built by Torin Gastich</span>
        <a href="/">All tools</a>
      </footer>
    </div>
  );
}

export const page = (
  <StrictMode>
    <Teachers />
  </StrictMode>
);

// Prerendered and hydrated the same way as main.tsx.
if (typeof document !== "undefined") {
  const root = document.getElementById("root")!;
  if (root.firstElementChild) hydrateRoot(root, page);
  else createRoot(root).render(page);
}

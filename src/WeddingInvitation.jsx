import { useEffect, useMemo, useRef, useState } from "react";

const WEDDING_DATE = new Date(2027, 4, 3, 18, 0, 0); // 3 May 2027, 6:00 PM (visitor's local time)

function getTimeLeft(targetDate) {
  const difference = targetDate.getTime() - Date.now();

  if (difference <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true };
  }

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / (1000 * 60)) % 60),
    seconds: Math.floor((difference / 1000) % 60),
    passed: false,
  };
}

function ScratchReveal({ onComplete }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const size = 300;
    canvas.width = size;
    canvas.height = size;

    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, "#fff5d6");
    gradient.addColorStop(0.28, "#d8b875");
    gradient.addColorStop(0.58, "#f7e7bd");
    gradient.addColorStop(1, "#a98243");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#543b22";
    ctx.textAlign = "center";
    ctx.font = "600 17px Georgia";
    ctx.fillText("SCRATCH TO REVEAL", size / 2, size / 2 - 10);
    ctx.font = "28px Georgia";
    ctx.fillText("✧", size / 2, size / 2 + 34);
  }, []);

  const getPosition = (event) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const point = event.touches?.[0] ?? event;
    return {
      x: ((point.clientX - rect.left) / rect.width) * canvas.width,
      y: ((point.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const scratch = (event) => {
    if (!isDrawing && event.type !== "mousedown" && event.type !== "touchstart") return;
    event.preventDefault();

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const { x, y } = getPosition(event);

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 25, 0, Math.PI * 2);
    ctx.fill();

    if (completed) return;

    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let clearPixels = 0;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] === 0) clearPixels++;
    }

    if ((clearPixels / (pixels.length / 4)) * 100 > 38) {
      setCompleted(true);
      onComplete?.();
    }
  };

  return (
    <div className="relative mx-auto aspect-square w-[min(280px,75vw)] overflow-hidden rounded-full border border-[#d8bd86] bg-[#f8efd9] shadow-[0_18px_55px_rgba(40,15,20,0.22)]">
      <div className="absolute inset-0 flex flex-col items-center justify-center rounded-full bg-[radial-gradient(circle,#fffaf0,#ead8b7)] text-[#713b42]">
        <span className="font-serif text-6xl italic leading-none">3</span>
        <span className="mt-1 font-serif text-lg uppercase tracking-[0.28em]">May</span>
        <span className="mt-1 font-serif text-3xl tracking-[0.16em]">2027</span>
        <span className="mt-3 text-[10px] uppercase tracking-[0.24em] text-[#9a7951]">Walima Celebration</span>
      </div>

      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none cursor-pointer rounded-full"
        onMouseDown={(event) => {
          setIsDrawing(true);
          scratch(event);
        }}
        onMouseMove={scratch}
        onMouseUp={() => setIsDrawing(false)}
        onMouseLeave={() => setIsDrawing(false)}
        onTouchStart={(event) => {
          setIsDrawing(true);
          scratch(event);
        }}
        onTouchMove={scratch}
        onTouchEnd={() => setIsDrawing(false)}
      />
    </div>
  );
}

function Countdown({ timeLeft }) {
  const units = [
    ["Days", timeLeft.days],
    ["Hours", timeLeft.hours],
    ["Minutes", timeLeft.minutes],
    ["Seconds", timeLeft.seconds],
  ];

  return (
    <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {units.map(([label, value]) => (
        <div
          key={label}
          className="rounded-2xl border border-[#d7c39d]/70 bg-white/75 px-3 py-5 shadow-[0_8px_25px_rgba(70,35,35,0.06)]"
        >
          <p className="font-serif text-3xl text-[#713b42] sm:text-4xl tabular-nums">
            {String(value).padStart(2, "0")}
          </p>
          <p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-[#927b65]">
            {label}
          </p>
        </div>
      ))}
    </div>
  );
}

export default function WeddingInvitation() {
  const [opening, setOpening] = useState(false);
  const [opened, setOpened] = useState(false);
  const [showDate, setShowDate] = useState(false);
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(WEDDING_DATE));

  const petals = useMemo(
    () =>
      Array.from({ length: 28 }, (_, id) => ({
        id,
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 10}s`,
        duration: `${12 + Math.random() * 10}s`,
        size: `${10 + Math.random() * 13}px`,
        opacity: 0.25 + Math.random() * 0.35,
      })),
    []
  );

  useEffect(() => {
    if (!opening) return;
    const timeout = window.setTimeout(() => setOpened(true), 1500);
    return () => window.clearTimeout(timeout);
  }, [opening]);

  useEffect(() => {
    const updateCountdown = () => setTimeLeft(getTimeLeft(WEDDING_DATE));
    updateCountdown();
    const timer = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(WEDDING_DATE);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f7f1e8] font-serif text-[#4d3433]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Great+Vibes&family=Montserrat:wght@300;400;500;600&display=swap');

        .font-script { font-family: 'Great Vibes', cursive; }
        .font-display { font-family: 'Cormorant Garamond', Georgia, serif; }
        .font-sans-elegant { font-family: 'Montserrat', sans-serif; }

        @keyframes curtainLeft {
          to { transform: translateX(-102%); }
        }
        @keyframes curtainRight {
          to { transform: translateX(102%); }
        }
        @keyframes petalFall {
          0% { transform: translate3d(0,-8vh,0) rotate(0deg); }
          100% { transform: translate3d(35px,110vh,0) rotate(300deg); }
        }
        @keyframes softFade {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .curtain-left { animation: curtainLeft 1.5s cubic-bezier(.7,0,.2,1) forwards; }
        .curtain-right { animation: curtainRight 1.5s cubic-bezier(.7,0,.2,1) forwards; }
        .petal { animation: petalFall linear infinite; }
        .soft-fade { animation: softFade 1s ease both; }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>

      <div className="fixed inset-0 bg-[url('/floral-bg.jpg')] bg-cover bg-center opacity-[0.12]" />
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,#fffaf0_0%,transparent_58%),linear-gradient(145deg,#f8f3eb,#efe4d7)]" />
      <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
        {petals.map((petal) => (
          <span
            key={petal.id}
            className="petal absolute -top-10 text-[#b77c80]"
            style={{
              left: petal.left,
              animationDelay: petal.delay,
              animationDuration: petal.duration,
              fontSize: petal.size,
              opacity: petal.opacity,
            }}
          >
            ✿
          </span>
        ))}
      </div>

      {!opened && (
        <button
          type="button"
          onClick={() => setOpening(true)}
          className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center overflow-hidden bg-[#321d25] text-center"
          aria-label="Open wedding invitation"
        >
          <div className="absolute inset-0 flex">
            <div
              className={`h-full w-1/2 border-r border-[#d5bd91]/25 bg-[repeating-linear-gradient(90deg,#321d25_0px,#58313a_12px,#74454b_22px,#442832_34px)] shadow-[inset_-35px_0_65px_rgba(0,0,0,.3)] ${
                opening ? "curtain-left" : ""
              }`}
            />
            <div
              className={`h-full w-1/2 border-l border-[#d5bd91]/25 bg-[repeating-linear-gradient(90deg,#442832_0px,#74454b_12px,#58313a_22px,#321d25_34px)] shadow-[inset_35px_0_65px_rgba(0,0,0,.3)] ${
                opening ? "curtain-right" : ""
              }`}
            />
          </div>
          <div className="relative z-10 mx-5 max-w-xl border border-[#d7bd8b]/65 px-8 py-14 text-[#f5e9d3] outline outline-1 outline-offset-8 outline-[#d7bd8b]/30 sm:px-16">
            <p className="font-sans-elegant text-[10px] uppercase tracking-[0.45em] text-[#dfc99f]">
              With the blessings of Allah
            </p>
            <h1 className="font-script mt-7 text-7xl text-[#f0d9ae] sm:text-8xl">
              You are invited
            </h1>
            <p className="font-display mt-5 text-xl tracking-[0.18em]">
              ALI SHAN <span className="px-2 text-[#d9b98a]">&</span> QURAT UL AIN
            </p>
            <div className="mx-auto my-7 h-px w-20 bg-[#d7bd8b]" />
            <p className="font-sans-elegant text-[10px] uppercase tracking-[0.35em] text-[#e7d5bd]">
              Tap anywhere to open
            </p>
          </div>
        </button>
      )}

      <main
        className={`relative z-20 transition-opacity duration-1000 ${
          opened ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <section className="flex min-h-screen items-center justify-center px-4 py-20 text-center sm:px-6">
          <div className="soft-fade relative w-full max-w-4xl border border-[#c9ad7d]/70 bg-[#fffdf8]/85 px-6 py-14 shadow-[0_25px_90px_rgba(74,43,42,.10)] backdrop-blur-sm sm:px-14 sm:py-20">
            <div className="pointer-events-none absolute inset-3 border border-[#d9c7a5]/70" />
            <div className="relative">
              <p className="font-sans-elegant text-[10px] uppercase tracking-[0.42em] text-[#9c795c] sm:text-xs">
                Wedding Walima Invitation
              </p>
              <div className="mx-auto mt-7 flex items-center justify-center gap-3 text-[#b18d5b]">
                <span className="h-px w-12 bg-[#cbb58d]" />
                <span className="text-xl">✧</span>
                <span className="h-px w-12 bg-[#cbb58d]" />
              </div>

              <h1 className="font-script mt-6 text-7xl leading-tight text-[#783f49] sm:text-9xl">
                Ali Shan
              </h1>
              <p className="font-display my-1 text-3xl italic text-[#b18d5b]">&</p>
              <h2 className="font-script text-7xl leading-tight text-[#783f49] sm:text-9xl">
                Qurat ul Ain
              </h2>

              <div className="mx-auto mt-8 h-px w-36 bg-gradient-to-r from-transparent via-[#c5a875] to-transparent" />

              <p className="font-display mx-auto mt-8 max-w-2xl text-lg italic leading-relaxed text-[#765f55] sm:text-xl">
                In the name of Almighty Allah, the Most Gracious, the Most Merciful
              </p>
              <p className="font-display mx-auto mt-5 max-w-2xl text-base leading-8 text-[#725d54] sm:text-lg">
                “And among His Signs is that He created for you spouses from among
                yourselves, so that you may find tranquility in them; and He placed
                between you affection and mercy.”
              </p>
              <p className="font-sans-elegant mt-4 text-[10px] uppercase tracking-[0.3em] text-[#a18360]">
                Qur’an 30:21
              </p>

              <p className="font-sans-elegant mt-12 text-[10px] uppercase tracking-[0.28em] text-[#9b8069]">
                Kindly scroll to discover the details
              </p>
              <div className="mt-3 text-xl text-[#b18d5b]">↓</div>
            </div>
          </div>
        </section>

        <section className="flex min-h-screen items-center justify-center px-4 py-20 text-center sm:px-6">
          <div className="w-full max-w-3xl border border-[#c9ad7d]/70 bg-[#fffdf8]/90 px-6 py-14 shadow-[0_20px_70px_rgba(74,43,42,.08)] sm:px-12 sm:py-16">
            <p className="font-sans-elegant text-[10px] uppercase tracking-[0.4em] text-[#9c795c]">
              A date to remember
            </p>
            <h2 className="font-script mt-4 text-6xl text-[#783f49] sm:text-8xl">
              Save the Date
            </h2>
            <p className="font-display mx-auto mb-9 mt-4 max-w-xl text-lg leading-relaxed text-[#765f55] sm:text-xl">
              A little golden secret awaits. Scratch the circle to reveal the day
              we celebrate this beautiful new beginning.
            </p>

            <ScratchReveal onComplete={() => setShowDate(true)} />

            {showDate && (
              <div className="soft-fade mt-10">
                <p className="font-script text-5xl text-[#9a626b] sm:text-6xl">
                  We look forward to celebrating with you
                </p>
                <p className="font-sans-elegant mt-4 text-xs uppercase tracking-[0.3em] text-[#9c795c]">
                  {formattedDate}
                </p>
                <p className="font-display mt-2 text-xl text-[#783f49]">
                  Walima · 6:00 PM
                </p>
                {timeLeft.passed ? (
                  <p className="font-display mt-8 text-2xl italic text-[#783f49]">
                    Today marks the beginning of the celebration. Thank you for being part of it.
                  </p>
                ) : (
                  <>
                    <p className="font-sans-elegant mt-9 text-[10px] uppercase tracking-[0.3em] text-[#9c795c]">
                      Counting down to our special day
                    </p>
                    <Countdown timeLeft={timeLeft} />
                  </>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="flex min-h-[75vh] items-center justify-center px-4 py-20 text-center sm:px-6">
          <div className="w-full max-w-3xl border border-[#c9ad7d]/70 bg-[#fffdf8]/90 px-6 py-14 shadow-[0_20px_70px_rgba(74,43,42,.08)] sm:px-12 sm:py-16">
            <p className="font-sans-elegant text-[10px] uppercase tracking-[0.4em] text-[#9c795c]">
              We would be honoured by your presence
            </p>
            <h2 className="font-script mt-4 text-6xl text-[#783f49] sm:text-8xl">
              The Venue
            </h2>
            <div className="mx-auto my-7 h-px w-24 bg-[#c9ad7d]" />
            <p className="font-display text-3xl text-[#54383a] sm:text-4xl">
              Galaxy Wedding Hall
            </p>
            <p className="font-sans-elegant mt-4 text-xs uppercase tracking-[0.22em] text-[#8d7668]">
              Nowshera, Pakistan
            </p>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Galaxy%20Wedding%20Hall%202345%2BX3X%20Nowshera%20Pakistan"
              target="_blank"
              rel="noreferrer"
              className="font-sans-elegant mt-9 inline-flex items-center justify-center border border-[#9b7652] px-8 py-3 text-[10px] font-medium uppercase tracking-[0.22em] text-[#74434a] transition-colors hover:bg-[#74434a] hover:text-white"
            >
              View venue on Google Maps
            </a>
          </div>
        </section>

        <section className="flex min-h-[80vh] items-center justify-center px-4 py-20 text-center sm:px-6">
          <div className="w-full max-w-4xl border border-[#c9ad7d]/70 bg-[#fffdf8]/90 px-6 py-16 shadow-[0_20px_70px_rgba(74,43,42,.08)] sm:px-14">
            <p className="font-sans-elegant text-[10px] uppercase tracking-[0.4em] text-[#9c795c]">
              With love and duas
            </p>
            <h2 className="font-script mt-5 text-6xl text-[#783f49] sm:text-8xl">
              A Beautiful Beginning
            </h2>
            <p className="font-display mx-auto mt-8 max-w-2xl text-lg leading-9 text-[#725d54] sm:text-xl">
              With the blessings of Allah, we begin a new journey of love, respect,
              mercy, and companionship. May Allah fill this bond with barakah,
              happiness, patience, and endless peace.
            </p>
            <p className="font-display mx-auto mt-6 max-w-2xl text-lg leading-9 text-[#725d54] sm:text-xl">
              We warmly invite you to join us on this joyous occasion. Your presence
              and duas will make our special day even more memorable.
            </p>
            <h3 className="font-script mt-10 text-5xl text-[#9a626b] sm:text-6xl">
              Thank You
            </h3>
            <a
              href="https://wa.me/?text=You%20are%20invited%20to%20the%20Walima%20of%20Ali%20Shan%20and%20Qurat%20ul%20Ain%20on%203%20May%202027."
              target="_blank"
              rel="noreferrer"
              className="font-sans-elegant mt-8 inline-flex items-center justify-center border border-[#9b7652] px-8 py-3 text-[10px] font-medium uppercase tracking-[0.22em] text-[#74434a] transition-colors hover:bg-[#74434a] hover:text-white"
            >
              Share invitation on WhatsApp
            </a>
            <p className="font-sans-elegant mt-12 text-[9px] uppercase tracking-[0.3em] text-[#b09a82]">
              Ali Shan & Qurat ul Ain · 3 May 2027
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";

function ScratchReveal({ onComplete }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const size = 260;

    canvas.width = size;
    canvas.height = size;

    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, "#fff7ad");
    gradient.addColorStop(0.25, "#d4af37");
    gradient.addColorStop(0.55, "#fff2a8");
    gradient.addColorStop(1, "#9f6b00");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#3b1200";
    ctx.font = "bold 18px Georgia";
    ctx.textAlign = "center";
    ctx.fillText("Scratch Here", size / 2, size / 2 - 5);
    ctx.font = "28px Georgia";
    ctx.fillText("💍", size / 2, size / 2 + 32);
  }, []);

  const getPosition = (event) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = event.touches ? event.touches[0].clientX : event.clientX;
    const clientY = event.touches ? event.touches[0].clientY : event.clientY;

    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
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
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();

    if (completed) return;

    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let clearPixels = 0;

    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] === 0) clearPixels++;
    }

    const percent = (clearPixels / (pixels.length / 4)) * 100;

    if (percent > 38) {
      setCompleted(true);
      onComplete?.();
    }
  };

  return (
    <div className="relative mx-auto h-[260px] w-[260px] rounded-full overflow-hidden border-[5px] border-yellow-300 shadow-[0_0_70px_rgba(250,204,21,0.45)] bg-black">
      <div className="absolute inset-0 flex flex-col items-center justify-center rounded-full bg-[radial-gradient(circle,#7f1d1d,#120104_70%)] text-yellow-300">
        <p className="font-['Great_Vibes'] text-7xl leading-none">7</p>
        <p className="font-['Playfair_Display'] text-3xl tracking-wide">jan</p>
        <p className="font-['Cinzel'] text-4xl font-bold tracking-[0.15em]">2027</p>
      </div>

      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full cursor-pointer touch-none rounded-full"
        onMouseDown={(e) => {
          setIsDrawing(true);
          scratch(e);
        }}
        onMouseMove={scratch}
        onMouseUp={() => setIsDrawing(false)}
        onMouseLeave={() => setIsDrawing(false)}
        onTouchStart={(e) => {
          setIsDrawing(true);
          scratch(e);
        }}
        onTouchMove={scratch}
        onTouchEnd={() => setIsDrawing(false)}
      />
    </div>
  );
}

export default function WeddingInvitation() {
  const [opening, setOpening] = useState(false);
  const [opened, setOpened] = useState(false);
  const [showDate, setShowDate] = useState(false);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const weddingDate = useMemo(() => new Date("2026-12-20T18:00:00"), []);

  const petals = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 8}s`,
        duration: `${8 + Math.random() * 9}s`,
        size: `${14 + Math.random() * 18}px`,
        opacity: 0.45 + Math.random() * 0.5,
      })),
    []
  );

  const sparkles = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        delay: `${Math.random() * 4}s`,
      })),
    []
  );

  useEffect(() => {
    if (opening) {
      const timeout = setTimeout(() => {
        setOpened(true);
      }, 1800);

      return () => clearTimeout(timeout);
    }
  }, [opening]);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const diff = weddingDate - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [weddingDate]);

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#140005] text-white font-serif">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Great+Vibes&family=Playfair+Display:wght@400;600;700&display=swap');
      `}</style>

      <div className="fixed inset-0 bg-[url('/floral-bg.jpg')] bg-cover bg-center opacity-40" />
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_top,#be123c55,transparent_34%),radial-gradient(circle_at_bottom,#facc1533,transparent_30%),linear-gradient(to_bottom,#050000f2,#5f050bcc,#050000f5)]" />
      <div className="fixed -top-32 -left-24 h-80 w-80 rounded-full bg-pink-400/20 blur-3xl animate-floatSlow" />
      <div className="fixed -bottom-32 -right-20 h-96 w-96 rounded-full bg-yellow-300/20 blur-3xl animate-floatSlowReverse" />

      <div className="fixed inset-0 pointer-events-none overflow-hidden z-10">
        {petals.map((petal) => (
          <span
            key={petal.id}
            className="absolute -top-12 animate-petal"
            style={{
              left: petal.left,
              animationDelay: petal.delay,
              animationDuration: petal.duration,
              fontSize: petal.size,
              opacity: petal.opacity,
            }}
          >
            🌸
          </span>
        ))}
      </div>

      {!opened && (
        <div
          onClick={() => setOpening(true)}
          className="fixed inset-0 z-50 flex items-center justify-center cursor-pointer bg-black"
        >
          <div className="absolute inset-0 flex">
            <div
              className={`w-1/2 h-full bg-[repeating-linear-gradient(90deg,#3a0000_0px,#680000_9px,#b91c1c_18px,#7f1d1d_25px,#310000_34px)] shadow-[inset_-45px_0_80px_rgba(0,0,0,0.75)] ${
                opening ? "animate-curtainLeft" : ""
              }`}
            />
            <div
              className={`w-1/2 h-full bg-[repeating-linear-gradient(90deg,#310000_0px,#7f1d1d_9px,#b91c1c_18px,#680000_27px,#3a0000_35px)] shadow-[inset_45px_0_80px_rgba(0,0,0,0.75)] ${
                opening ? "animate-curtainRight" : ""
              }`}
            />
          </div>

          <div className="relative z-10 text-center px-6">
            <p className="font-['Cinzel'] text-yellow-300 text-sm tracking-[0.45em] uppercase mb-5">
              A Royal Surprise
            </p>
            <h1 className="font-['Great_Vibes'] text-6xl md:text-8xl text-white drop-shadow-[0_0_25px_rgba(250,204,21,0.6)] animate-glow">
              Open Invitation
            </h1>
            <p className="mt-5 text-rose-100 text-sm tracking-wide">
              Tap the curtain to begin
            </p>
          </div>
        </div>
      )}

      <main className={`relative z-20 transition-opacity duration-1000 ${opened ? "opacity-100" : "opacity-0"}`}>
        <section className="min-h-screen flex items-center justify-center px-4 py-24 text-center">
          <div className="relative max-w-4xl w-full rounded-[2.5rem] border border-yellow-300/30 bg-black/45 px-6 md:px-12 py-16 shadow-[0_0_80px_rgba(0,0,0,0.55)] backdrop-blur-md overflow-hidden">
            {sparkles.map((sparkle) => (
              <span
                key={sparkle.id}
                className="absolute text-yellow-300 animate-sparkle pointer-events-none"
                style={{ left: sparkle.left, top: sparkle.top, animationDelay: sparkle.delay }}
              >
                ✨
              </span>
            ))}

            <p className="font-['Cinzel'] text-yellow-300 tracking-[0.45em] uppercase text-xs md:text-sm mb-7">
              Wedding Invitation
            </p>

            <h1 className="font-['Great_Vibes'] text-7xl md:text-9xl text-yellow-300 animate-nameGlow">
              Ali Shan
            </h1>

            <p className="font-['Playfair_Display'] text-rose-100 text-3xl md:text-4xl my-2">&</p>

            <h1 className="font-['Great_Vibes'] text-7xl md:text-9xl text-yellow-300 animate-nameGlow">
              Qurat ul Ain
            </h1>

            <div className="mx-auto mt-9 h-px w-44 bg-gradient-to-r from-transparent via-yellow-300 to-transparent" />

            <p className="mt-9 text-lg italic text-rose-50">
              In the name of Almighty Allah, the Most Gracious, the Most Merciful
            </p>

            <p className="mt-5 max-w-2xl mx-auto font-['Playfair_Display'] text-sm md:text-lg leading-8 text-rose-100">
              “And among His Signs is that He created for you spouses from among yourselves,
              so that you may find tranquility in them; and He placed between you affection
              and mercy.”
            </p>

            <p className="mt-3 font-['Cinzel'] text-yellow-200 text-sm tracking-widest">
              Qur’an 30:21
            </p>

            <p className="mt-12 text-rose-100 text-sm animate-bounce">
              Scroll down to reveal the wedding date ↓
            </p>
          </div>
        </section>

        <section className="min-h-screen flex items-center justify-center px-4 py-24 text-center">
          <div className="max-w-3xl w-full rounded-[2.5rem] bg-white/10 border border-yellow-300/30 backdrop-blur-md px-6 md:px-12 py-14">
            <p className="font-['Cinzel'] text-yellow-200 tracking-[0.4em] uppercase text-xs mb-4">
              Save The Date
            </p>

            <h2 className="font-['Great_Vibes'] text-6xl md:text-8xl text-yellow-300 mb-4 animate-nameGlow">
              Scratch to Reveal
            </h2>

            <p className="font-['Playfair_Display'] text-rose-100 mb-9 text-base md:text-lg">
              A golden secret is hidden for you. Scratch the circle to reveal our special day.
            </p>

            <ScratchReveal onComplete={() => setShowDate(true)} />

            {showDate && (
              <div className="mt-11 animate-fadeIn">
                <p className="font-['Great_Vibes'] text-5xl text-pink-200 animate-bounce">
                  Congratulations!
                </p>

                <p className="mt-2 font-['Cinzel'] text-yellow-300 tracking-[0.25em] text-sm uppercase">
                  You Are Invited
                </p>

                <div className="grid grid-cols-4 gap-3 mt-8">
                  {[
                    ["Days", timeLeft.days],
                    ["Hours", timeLeft.hours],
                    ["Mins", timeLeft.minutes],
                    ["Secs", timeLeft.seconds],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-2xl bg-black/60 border border-yellow-300/30 py-4">
                      <p className="font-['Cinzel'] text-2xl md:text-4xl font-bold text-yellow-300">
                        {value}
                      </p>
                      <p className="text-[10px] md:text-xs uppercase tracking-wider text-rose-100">
                        {label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="min-h-screen flex items-center justify-center px-4 py-24 text-center">
  <div className="max-w-3xl w-full rounded-[2.5rem] bg-black/55 border border-yellow-300/30 backdrop-blur-md px-6 md:px-12 py-14">
    
    <p className="font-['Cinzel'] text-yellow-200 tracking-[0.4em] uppercase text-xs mb-4">
      Wedding Venue
    </p>

    <h2 className="font-['Great_Vibes'] text-6xl md:text-8xl text-yellow-300 mb-8">
      Location 📍
    </h2>

    <p className="font-['Playfair_Display'] text-2xl text-white font-semibold">
      Galaxy Wedding Hall
    </p>

    <p className="text-rose-100 mt-3 text-lg">
       Nowshera, Pakistan
    </p>

    <a
      href="https://www.google.com/maps/search/?api=1&query=Galaxy%20Wedding%20Hall%202345%2BX3X%20Nowshera%20Pakistan"
      target="_blank"
      rel="noreferrer"
      className="inline-block mt-9 rounded-full bg-yellow-300 px-8 py-3 font-['Cinzel'] text-xs md:text-sm font-bold tracking-widest text-red-950 hover:scale-105 transition-transform"
    >
      Open Google Maps
    </a>

  </div>
</section>

        <section className="min-h-screen flex items-center justify-center px-4 py-24 text-center">
          <div className="max-w-4xl w-full rounded-[2.5rem] bg-white/10 border border-yellow-300/30 backdrop-blur-md px-6 md:px-12 py-16">
            <p className="font-['Cinzel'] text-yellow-200 tracking-[0.4em] uppercase text-xs mb-4">
              With Love & Dua
            </p>

            <h2 className="font-['Great_Vibes'] text-6xl md:text-8xl text-yellow-300 mb-8">
              Our Beautiful Beginning
            </h2>

            <p className="max-w-2xl mx-auto font-['Playfair_Display'] text-rose-50 leading-8 text-base md:text-lg">
              With the blessings of Allah, we begin a new journey of love, respect,
              mercy, and companionship. May Allah fill this bond with barakah,
              happiness, patience, and endless peace.
            </p>

            <p className="mt-8 text-rose-100 leading-7">
              We warmly invite you to join us on this joyous occasion. Your presence
              and duas will make our special day even more memorable.
            </p>

            <h3 className="mt-10 font-['Great_Vibes'] text-5xl text-yellow-300">
              Thank You 💖
            </h3>

            <a
              href="https://wa.me/?text=You%20are%20invited%20to%20the%20wedding%20of%20Ali%20Shan%20Khattak%20and%20Qurat%20ul%20Ain."
              target="_blank"
              rel="noreferrer"
              className="inline-block mt-9 rounded-full border border-yellow-300 px-8 py-3 font-['Cinzel'] text-xs md:text-sm font-bold tracking-widest text-yellow-300 hover:bg-yellow-300 hover:text-red-950 transition-colors"
            >
              Share on WhatsApp
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  CalendarDays,
  CalendarPlus,
  Clock3,
  Flower2,
  Heart,
  MapPin,
  Menu,
  Music,
  Navigation,
  Phone,
  Share2,
  Sparkles,
  VolumeX,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { weddingMelody } from "@/lib/weddingAudio";

const templeImage =
  "https://files.manuscdn.com/search-media/310519663887788545/8v9uJOUuKT6oVmAFmgkKo3/5fNB5EA957hPpyFyUGz2G8.jpg";
const jasmineImage =
  "https://files.manuscdn.com/search-media/310519663887788545/8v9uJOUuKT6oVmAFmgkKo3/f84Emm4bE5EYGWNGrJTVYa.jpg";
const coupleSilhouette = "/images/couple-silhouette.jpg";
const couplePortrait = "/images/couple-portrait.jpg";
const groomIllustration = "/images/groom-illustration.jpg";
const brideIllustration = "/images/bride-illustration.jpg";

// Custom wedding song served from client/public/music/wedding-song.mp3
const CUSTOM_SONG_URL = "/music/wedding-song.mp3";

const mapUrl =
  "https://www.google.com/maps/search/?api=1&query=Lench%20MCP%20Convention%20Center%20Accord%20Hall%20Irinjalakuda";
const templeMapUrl =
  "https://www.google.com/maps/search/?api=1&query=Guruvayur%20Sree%20Krishna%20Temple";
const calendarUrl =
  "https://calendar.google.com/calendar/render?action=TEMPLATE&text=Vishnu+%26+Meenakshi+Wedding&dates=20270214T053000Z/20270214T093000Z&details=Thalikettu+Ceremony+followed+by+Reception+%26+Wedding+Lunch+at+Lench+MCP+Convention+Center%2C+Irinjalakuda.&location=Guruvayur+Sree+Krishna+Temple%2C+Kerala";

interface GalleryPhoto {
  src: string;
  alt: string;
  caption: string;
  tag: string;
  className: string;
}

const galleryPhotos: GalleryPhoto[] = [
  {
    src: coupleSilhouette,
    alt: "Vishnu and Meenakshi black and white silhouette portrait",
    caption: "In every silence, a promise of forever",
    tag: "Forever Begins",
    className: "gallery-card-arch",
  },
  {
    src: couplePortrait,
    alt: "Vishnu and Meenakshi smiling together",
    caption: "Together with love, laughter & blessings",
    tag: "14 · 02 · 2027",
    className: "gallery-card-mat",
  },
];

function Countdown() {
  const target = useMemo(
    () => new Date("2027-02-14T11:00:00+05:30").getTime(),
    []
  );
  const [time, setTime] = useState(() => Math.max(0, target - Date.now()));

  useEffect(() => {
    const timer = window.setInterval(
      () => setTime(Math.max(0, target - Date.now())),
      1000
    );
    return () => window.clearInterval(timer);
  }, [target]);

  const total = Math.floor(time / 1000);
  const values = [
    Math.floor(total / 86400),
    Math.floor((total % 86400) / 3600),
    Math.floor((total % 3600) / 60),
    total % 60,
  ];
  const labels = ["Days", "Hours", "Minutes", "Seconds"];

  return (
    <div
      className="countdown"
      aria-label="Countdown to the thalikettu ceremony"
    >
      {values.map((value, index) => (
        <div className="countdown-item" key={labels[index]}>
          <strong>{String(value).padStart(2, "0")}</strong>
          <span>{labels[index]}</span>
        </div>
      ))}
    </div>
  );
}

function Ornament({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`ornament ${compact ? "ornament-compact" : ""}`}
      aria-hidden="true"
    >
      <span />
      <Flower2 size={compact ? 14 : 18} strokeWidth={1.2} />
      <span />
    </div>
  );
}

export default function Home() {
  const [opened, setOpened] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePhoto, setActivePhoto] = useState<GalleryPhoto | null>(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!activePhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActivePhoto(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePhoto]);

  useEffect(() => {
    if (!opened) return;
    const elements = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [opened]);

  useEffect(() => {
    return () => {
      weddingMelody.pause();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const startMusic = () => {
    if (CUSTOM_SONG_URL && audioRef.current) {
      audioRef.current.volume = 0.55;
      void audioRef.current
        .play()
        .then(() => setMusicPlaying(true))
        .catch(() => {
          weddingMelody.start();
          setMusicPlaying(true);
        });
      return;
    }
    weddingMelody.start();
    setMusicPlaying(true);
  };

  const toggleMusic = () => {
    if (CUSTOM_SONG_URL && audioRef.current) {
      if (musicPlaying) {
        audioRef.current.pause();
        setMusicPlaying(false);
      } else {
        void audioRef.current.play().then(() => setMusicPlaying(true));
      }
      return;
    }
    const next = weddingMelody.toggle();
    setMusicPlaying(next);
  };

  const openInvitation = () => {
    setOpened(true);
    startMusic();
    window.setTimeout(
      () =>
        document
          .getElementById("invitation")
          ?.scrollIntoView({ behavior: "smooth" }),
      420
    );
  };

  const handleShare = async () => {
    const shareData = {
      title: "Vishnu & Meenakshi — Wedding Invitation",
      text: "You are warmly invited to celebrate the wedding of Vishnu & Meenakshi on February 14, 2027.",
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Invitation link copied!");
    } catch {
      toast.error("Could not copy link");
    }
  };

  const closeMobileNav = () => setMobileMenuOpen(false);

  return (
    <div className={`wedding-site ${opened ? "is-open" : ""}`}>
      <div className="gold-dust" aria-hidden="true">
        {Array.from({ length: 26 }).map((_, i) => (
          <i key={i} style={{ "--i": i } as CSSProperties} />
        ))}
      </div>

      <div className="ambient-orbs" aria-hidden="true">
        <span className="orb orb-1" />
        <span className="orb orb-2" />
        <span className="orb orb-3" />
      </div>

      {opened && (
        <div className="ambient-petals" aria-hidden="true">
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} style={{ "--p": i } as CSSProperties} />
          ))}
        </div>
      )}

      {!opened && (
        <section className="cover" aria-label="Opening invitation">
          <div className="cover-frame">
            <div className="cover-arch">
              <span className="arch-line" />
              <div className="cover-content">
                <div className="cover-medallion">
                  <img
                    src={coupleSilhouette}
                    alt="Vishnu and Meenakshi"
                  />
                </div>
                <Ornament compact />
                <p className="cover-label">The Wedding of</p>
                <h1>
                  Vishnu <em>&amp;</em> Meenakshi
                </h1>
                <p className="cover-date">14 · 02 · 2027</p>
                <button className="gold-button shimmer-button" onClick={openInvitation}>
                  Open Invitation <ArrowUpRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      <main id="invitation" className="invitation-content">
        <header className={`site-nav ${scrolled ? "nav-scrolled" : ""}`}>
          <a href="#top" className="monogram" onClick={closeMobileNav}>
            V <span>&amp;</span> M
          </a>
          <nav aria-label="Primary navigation">
            <a href="#moments">Moments</a>
            <a href="#couple">Couple</a>
            <a href="#ceremony">The Day</a>
            <a href="#reception">Reception</a>
          </nav>
          <div className="nav-actions">
            <a className="nav-call" href="tel:9895901106">
              <Phone size={15} /> <span>Call</span>
            </a>
            <button
              type="button"
              className="nav-toggle"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </header>

        {mobileMenuOpen && (
          <div className="mobile-drawer" role="dialog" aria-label="Mobile menu">
            <a href="#moments" onClick={closeMobileNav}>
              Moments
            </a>
            <a href="#couple" onClick={closeMobileNav}>
              Meet the Couple
            </a>
            <a href="#ceremony" onClick={closeMobileNav}>
              Thalikettu Ceremony
            </a>
            <a href="#reception" onClick={closeMobileNav}>
              Reception &amp; Lunch
            </a>
            <a href="tel:9895901106" className="mobile-drawer-call" onClick={closeMobileNav}>
              <Phone size={15} /> Call 9895901106
            </a>
          </div>
        )}

        <section id="top" className="hero section-shell">
          <div
            className="hero-image"
            style={{
              backgroundImage: `linear-gradient(180deg, rgba(37,7,17,.22) 0%, rgba(37,7,17,.58) 55%, rgba(37,7,17,.92) 100%), url(${templeImage})`,
            }}
          />
          <div className="hero-layout">
            <div className="hero-copy">
              <p className="eyebrow">With the blessings of our families</p>
              <h1>
                Vishnu <span>&amp;</span> Meenakshi
              </h1>
              <p className="hero-line">
                Together with our families, we warmly invite you to celebrate the
                beginning of our forever.
              </p>
              <div className="hero-date">
                <span>Sunday</span>
                <b>14</b>
                <span>February 2027</span>
              </div>
              <div className="hero-actions">
                <a
                  className="gold-button"
                  href={calendarUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <CalendarPlus size={15} /> Save the Date
                </a>
                <a className="scroll-cue" href="#message">
                  <span>Scroll to discover</span>
                  <ArrowDown size={16} />
                </a>
              </div>
            </div>

            <div className="hero-portrait-card" aria-hidden="true">
              <div className="hero-portrait-arch">
                <img
                  src={coupleSilhouette}
                  alt="Vishnu and Meenakshi"
                />
              </div>
              <span className="hero-portrait-caption">Guruvayur · Kerala</span>
            </div>
          </div>
        </section>

        <section id="message" className="message-section content-section" data-reveal>
          <div className="section-kicker">A joyful beginning</div>
          <Ornament />
          <p className="invitation-message">
            With hearts full of happiness and gratitude, we invite you to share
            in the sacred celebration of the thalikettu ceremony of our beloved
            children. Your presence, prayers, and blessings will make this day
            truly complete.
          </p>
          <p className="signature">
            With love, <em>the Vinayan &amp; Valsaraj families</em>
          </p>
        </section>

        <section id="moments" className="moments-section content-section" data-reveal>
          <div className="mandala-bg" aria-hidden="true" />
          <div className="section-heading centered">
            <span>Captured in love</span>
            <h2>Our Moments</h2>
            <p className="section-subtitle">
              A glimpse of our journey together as we step into a lifetime of
              togetherness.
            </p>
          </div>
          <div className="moments-grid">
            {galleryPhotos.map((photo, index) => (
              <button
                type="button"
                key={photo.src}
                className={`gallery-card ${photo.className}`}
                onClick={() => setActivePhoto(photo)}
                aria-label={`View photo: ${photo.caption}`}
              >
                <div className="gallery-frame-inner">
                  <div className="gallery-media">
                    <img src={photo.src} alt={photo.alt} loading="lazy" />
                    <div className="gallery-overlay" aria-hidden="true" />
                    <span className="gallery-tag">{photo.tag}</span>
                    <span className="gallery-index">0{index + 1}</span>
                  </div>
                  <div className="gallery-caption">
                    <p>{photo.caption}</p>
                    <span>View photo</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section id="couple" className="couple-section content-section" data-reveal>
          <div className="section-heading">
            <span>Two families, one beautiful story</span>
            <h2>Meet the couple</h2>
          </div>
          <div className="couple-grid">
            <article className="person-card">
              <div className="portrait portrait-groom">
                <img
                  src={groomIllustration}
                  alt="Illustrated portrait of Vishnu Vinayan"
                  loading="lazy"
                />
              </div>
              <p className="person-role">The groom</p>
              <h3>Vishnu Vinayan</h3>
              <p className="address">Kollomparambil (H), Pullur</p>
              <p className="family">
                Son of
                <br />
                <b>Mr. Vinayan &amp; Mrs. Subha Vinayan</b>
              </p>
            </article>
            <div className="ampersand">&amp;</div>
            <article className="person-card person-card-bride">
              <div className="portrait portrait-bride">
                <img
                  src={brideIllustration}
                  alt="Illustrated portrait of Meenakshi"
                  loading="lazy"
                />
              </div>
              <p className="person-role">The bride</p>
              <h3>Meenakshi</h3>
              <p className="address">Kollamparambil (H), Tavanur</p>
              <p className="family">
                Daughter of
                <br />
                <b>Mr. Valsaraj &amp; Mrs. Sreeja Valsaraj</b>
              </p>
            </article>
          </div>
        </section>

        <section id="ceremony" className="detail-section ceremony-section" data-reveal>
          <div className="detail-visual">
            <div className="temple-mark">
              <Sparkles size={20} />
              <span>ॐ</span>
            </div>
          </div>
          <div className="detail-copy">
            <p className="eyebrow">The sacred moment</p>
            <h2>
              Thalikettu
              <br />
              <em>Ceremony</em>
            </h2>
            <div className="detail-list">
              <div>
                <CalendarDays />
                <span>
                  <small>Sunday</small>February 14, 2027
                </span>
              </div>
              <div>
                <Clock3 />
                <span>
                  <small>Time</small>11:00 AM – 3:00 PM
                </span>
              </div>
              <div>
                <MapPin />
                <span>
                  <small>Venue</small>Guruvayur Sree Krishna Temple
                </span>
              </div>
            </div>
            <div className="detail-actions">
              <a
                className="outline-button"
                href={templeMapUrl}
                target="_blank"
                rel="noreferrer"
              >
                View temple directions <ArrowUpRight size={16} />
              </a>
              <a
                className="gold-button"
                href={calendarUrl}
                target="_blank"
                rel="noreferrer"
              >
                <CalendarPlus size={15} /> Add to Calendar
              </a>
            </div>
          </div>
        </section>

        <section className="countdown-section content-section" data-reveal>
          <div className="section-kicker">Counting every moment</div>
          <h2>
            Until we say <em>yes</em>
          </h2>
          <Countdown />
        </section>

        <section id="reception" className="reception-section" data-reveal>
          <div
            className="reception-photo"
            style={{
              backgroundImage: `linear-gradient(90deg, rgba(48,10,18,.86), rgba(48,10,18,.24)), url(${jasmineImage})`,
            }}
          />
          <div className="reception-copy">
            <p className="eyebrow">After the ceremony</p>
            <h2>
              Celebrate
              <br />
              <em>with us</em>
            </h2>
            <p className="reception-intro">
              Please join us for a warm afternoon of togetherness, good wishes,
              and a traditional wedding lunch.
            </p>
            <div className="venue-card">
              <p className="venue-label">Reception &amp; Lunch</p>
              <h3>Lench MCP Convention Center</h3>
              <p>Accord Hall, Irinjalakuda</p>
              <a
                className="gold-button small"
                href={mapUrl}
                target="_blank"
                rel="noreferrer"
              >
                <Navigation size={15} /> Get directions
              </a>
            </div>
          </div>
        </section>

        <section className="closing-section content-section" data-reveal>
          <Heart size={18} fill="currentColor" />
          <p>Your presence will make our celebration brighter.</p>
          <Ornament compact />
          <h2>
            Vishnu <span>&amp;</span> Meenakshi
          </h2>
          <p className="closing-date">14 · 02 · 2027</p>
          <div className="closing-actions">
            <a className="phone-link" href="tel:9895901106">
              <Phone size={15} /> 9895901106
            </a>
            <button
              type="button"
              className="share-button"
              onClick={handleShare}
            >
              <Share2 size={15} /> Share Invitation
            </button>
          </div>
        </section>

        <footer>
          <p>With love and blessings</p>
          <strong>Vishnu &amp; Meenakshi</strong>
          <span>♡</span>
        </footer>
      </main>

      {CUSTOM_SONG_URL && (
        <audio ref={audioRef} src={CUSTOM_SONG_URL} loop preload="auto" />
      )}

      {opened && (
        <button
          type="button"
          className={`music-fab ${musicPlaying ? "is-playing" : ""}`}
          onClick={toggleMusic}
          aria-label={musicPlaying ? "Pause wedding music" : "Play wedding music"}
          title={musicPlaying ? "Pause music" : "Play music"}
        >
          {musicPlaying ? (
            <>
              <Music size={15} />
              <span className="eq-bars" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </>
          ) : (
            <>
              <VolumeX size={15} />
              <span className="music-label">Music Off</span>
            </>
          )}
        </button>
      )}

      {activePhoto && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.caption}
          onClick={() => setActivePhoto(null)}
        >
          <button
            type="button"
            className="lightbox-close"
            aria-label="Close photo"
            onClick={() => setActivePhoto(null)}
          >
            <X size={22} />
          </button>
          <div
            className="lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={activePhoto.src} alt={activePhoto.alt} />
            <p>{activePhoto.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
}

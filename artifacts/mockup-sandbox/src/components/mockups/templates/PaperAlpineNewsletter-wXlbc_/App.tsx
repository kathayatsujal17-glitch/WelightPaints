import { useState } from 'react';
import {
  Star,
  ArrowRight,
  MapPin,
  Compass,
  Sun,
  Coffee,
  Camera,
  Quote,
  Instagram,
  Twitter,
  Globe,
  ChevronDown,
  Reply,
  Archive,
  Trash2,
  MoreHorizontal,
  Bookmark,
} from 'lucide-react';

const css = `
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .fade-up { animation: fadeUp .7s ease both; }
  .fade-up-1 { animation-delay: .08s; }
  .fade-up-2 { animation-delay: .16s; }
  .fade-up-3 { animation-delay: .24s; }

  .paper-grain {
    background-image:
      radial-gradient(rgba(0,0,0,0.022) 1px, transparent 1px);
    background-size: 4px 4px;
  }

  .photo-zoom { overflow: hidden; }
  .photo-zoom img {
    transition: transform .8s cubic-bezier(.2,.6,.2,1);
  }
  .photo-zoom:hover img { transform: scale(1.045); }

  .underline-link {
    background-image: linear-gradient(currentColor, currentColor);
    background-size: 0% 1px;
    background-position: 0 100%;
    background-repeat: no-repeat;
    transition: background-size .35s ease;
  }
  .underline-link:hover { background-size: 100% 1px; }

  ::selection { background: #C4502C; color: #FBF6EE; }

  .nl-scroll::-webkit-scrollbar { width: 10px; }
  .nl-scroll::-webkit-scrollbar-track { background: #E8DFD0; }
  .nl-scroll::-webkit-scrollbar-thumb { background: #C9B99C; border-radius: 8px; border: 2px solid #E8DFD0; }
`;

const destinations = [
  {
    tag: 'No. 01',
    place: 'Hokkaidō, Japan',
    title: 'Powder season without the crowds',
    blurb:
      'Skip Niseko entirely. The onsen towns around Asahikawa get the same snowfall, half the lift lines, and ramen that will ruin you for everywhere else.',
    img: 'https://images.unsplash.com/photo-1542640244-7e672d6cef4e?w=900&h=640&fit=crop',
    days: '8–10 days',
    season: 'Jan – Feb',
  },
  {
    tag: 'No. 02',
    place: 'Alentejo, Portugal',
    title: 'The Portugal that tourists forgot',
    blurb:
      'Cork forests, whitewashed villages, and €14 lunches that last three hours. Évora is the anchor, but the magic is in the drives between nowhere and nowhere.',
    img: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=900&h=640&fit=crop',
    days: '5–7 days',
    season: 'Apr – Jun',
  },
  {
    tag: 'No. 03',
    place: 'Salta, Argentina',
    title: 'High desert, higher altitude wine',
    blurb:
      'Cafayate sits at 1,700m and grows Torrontés like nowhere on earth. Rent a car, take Ruta 68 through the Quebrada, and stop every twenty minutes. You will anyway.',
    img: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=900&h=640&fit=crop',
    days: '6 days',
    season: 'Sep – Nov',
  },
];

const photoStrip = [
  'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=400&h=400&fit=crop',
];

export default function App() {
  const [saved, setSaved] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  return (
    <div className="min-h-screen bg-[#D8CDB8] paper-grain nl-scroll" style={{ fontFamily: "'Inter', sans-serif" }}>
      <link
        href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
        rel="stylesheet"
      />
      <style dangerouslySetInnerHTML={{ __html: css }} />

      {/* ===== Email client chrome ===== */}
      <div className="max-w-[720px] mx-auto pt-10 px-4 pb-20">
        <div className="fade-up bg-[#FBF6EE] rounded-t-xl border border-[#D6C9B2] border-b-0 px-6 py-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-[15px] font-semibold text-[#2A2118] tracking-tight">
                The Slow Route — Issue 47: Three places to disappear this winter
              </h1>
              <div className="mt-2 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#C4502C] flex items-center justify-center text-[#FBF6EE] text-[11px] font-semibold">
                  SR
                </div>
                <div className="text-[12px] leading-tight">
                  <span className="font-semibold text-[#2A2118]">The Slow Route</span>
                  <span className="text-[#8A7B66]"> &lt;dispatch@slowroute.co&gt;</span>
                  <div className="text-[#8A7B66] flex items-center gap-1">
                    to me <ChevronDown size={12} />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 text-[#8A7B66]">
              <span className="text-[11px] mr-2 hidden sm:block">Thu, Nov 14, 6:02 AM</span>
              {[Reply, Archive, Trash2, MoreHorizontal].map((Icon, i) => (
                <button key={i} className="p-2 rounded-md hover:bg-[#EFE6D6] transition-colors">
                  <Icon size={15} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ===== The newsletter body ===== */}
        <div className="fade-up fade-up-1 bg-[#F6EFE2] border border-[#D6C9B2] shadow-[0_30px_60px_-30px_rgba(60,40,20,0.35)]">

          {/* Masthead */}
          <div className="px-8 sm:px-12 pt-12 pb-8 text-center border-b border-[#DCCFB8]">
            <p className="text-[11px] tracking-[0.35em] uppercase text-[#A1542C] font-medium" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
              Issue Nº 47 · November 2025
            </p>
            <h2
              className="mt-4 text-[#241B12] text-[52px] sm:text-[64px] leading-[0.95] tracking-[-0.02em]"
              style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
            >
              The Slow Route
            </h2>
            <p className="mt-3 text-[13px] text-[#7C6D58] italic" style={{ fontFamily: "'Fraunces', serif" }}>
              A weekly dispatch for people who travel like they have time.
            </p>
            <div className="mt-6 flex items-center justify-center gap-6 text-[10px] tracking-[0.2em] uppercase text-[#9B8A70]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
              <span>Read time: 6 min</span>
              <span className="w-1 h-1 rounded-full bg-[#C4A580]" />
              <span>41,208 readers</span>
            </div>
          </div>

          {/* Hero feature */}
          <div className="px-8 sm:px-12 pt-10">
            <div className="photo-zoom relative">
              <img
                src="https://images.unsplash.com/photo-1483921020237-2ff51e8e4b22?w=1200&h=760&fit=crop"
                alt="Snow-covered village in Hokkaido at dusk"
                className="w-full h-[340px] sm:h-[420px] object-cover"
              />
              <div className="absolute bottom-4 left-4 bg-[#241B12]/85 backdrop-blur-sm text-[#F6EFE2] px-3 py-1.5 text-[10px] tracking-[0.2em] uppercase flex items-center gap-1.5" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                <Camera size={11} /> Biei, Hokkaidō — 4:47 PM
              </div>
            </div>

            <div className="mt-8 sm:mt-10">
              <p className="text-[11px] tracking-[0.3em] uppercase text-[#A1542C] font-medium" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                The Feature
              </p>
              <h3
                className="mt-3 text-[32px] sm:text-[40px] leading-[1.05] text-[#241B12] tracking-[-0.01em]"
                style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
              >
                Winter is when the world gets quiet.
                <span className="italic text-[#A1542C]"> Go listen to it.</span>
              </h3>
              <div className="mt-6 space-y-4 text-[15px] leading-[1.75] text-[#4A3F31]">
                <p>
                  Every November the same thing happens: flights to anywhere warm triple in
                  price, and everyone fights over the same five beaches. Meanwhile, half the
                  planet is putting on its best show — empty trails, low light that
                  photographers chase all year, and locals who actually have time to talk
                  to you.
                </p>
                <p>
                  This issue is three places where winter isn't the off-season. It's the
                  whole point. We've done the routes, slept in the questionable guesthouses,
                  and eaten the things we couldn't pronounce so you don't have to guess.
                </p>
              </div>
              <div className="mt-6 flex items-center gap-3">
                <img
                  src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop"
                  alt="Editor"
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-[#DCCFB8]"
                />
                <div className="text-[12px]">
                  <span className="font-semibold text-[#2A2118]">Mara Ellison</span>
                  <span className="text-[#8A7B66]"> · Editor, currently writing from a café in Asahikawa</span>
                </div>
              </div>
            </div>
          </div>

          {/* Divider ornament */}
          <div className="flex items-center justify-center gap-3 my-12 text-[#B89F7C]">
            <span className="h-px w-16 bg-[#D2C2A6]" />
            <Compass size={16} />
            <span className="h-px w-16 bg-[#D2C2A6]" />
          </div>

          {/* Destination list */}
          <div className="px-8 sm:px-12">
            <h4 className="text-[11px] tracking-[0.3em] uppercase text-[#A1542C] font-medium mb-8" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
              This week's three
            </h4>

            <div className="space-y-12">
              {destinations.map((d, i) => (
                <div key={i} className={`fade-up fade-up-${i + 1} grid sm:grid-cols-[200px_1fr] gap-6 group`}>
                  <div className="photo-zoom">
                    <img src={d.img} alt={d.place} className="w-full h-[160px] sm:h-[150px] object-cover" />
                  </div>
                  <div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-[11px] tracking-[0.25em] text-[#A1542C]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                        {d.tag}
                      </span>
                      <span className="text-[10px] tracking-[0.15em] uppercase text-[#9B8A70] flex items-center gap-1.5" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                        <Sun size={11} /> {d.season} · {d.days}
                      </span>
                    </div>
                    <h5
                      className="mt-2 text-[22px] leading-tight text-[#241B12]"
                      style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
                    >
                      {d.title}
                    </h5>
                    <p className="mt-1 text-[12px] text-[#A1542C] flex items-center gap-1 font-medium">
                      <MapPin size={12} /> {d.place}
                    </p>
                    <p className="mt-3 text-[14px] leading-[1.7] text-[#4A3F31]">{d.blurb}</p>
                    <a
                      href="#"
                      className="underline-link mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#241B12]"
                      onClick={(e) => e.preventDefault()}
                    >
                      Read the full guide <ArrowRight size={13} className="text-[#A1542C]" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pull quote */}
          <div className="mx-8 sm:mx-12 my-14 bg-[#241B12] text-[#F0E6D4] px-8 sm:px-12 py-12 relative">
            <Quote size={32} className="text-[#C4502C] mb-5" />
            <p
              className="text-[24px] sm:text-[28px] leading-[1.3] italic"
              style={{ fontFamily: "'Fraunces', serif", fontWeight: 400 }}
            >
              "The fastest way to ruin a place is to be in a hurry while you're there."
            </p>
            <p className="mt-5 text-[11px] tracking-[0.25em] uppercase text-[#A89578]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
              — A bartender in Lisbon, who was right
            </p>
          </div>

          {/* Field notes */}
          <div className="px-8 sm:px-12">
            <h4 className="text-[11px] tracking-[0.3em] uppercase text-[#A1542C] font-medium mb-6" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
              Field notes
            </h4>
            <div className="grid sm:grid-cols-3 gap-px bg-[#DCCFB8] border border-[#DCCFB8]">
              {[
                {
                  icon: Coffee,
                  title: 'Pack this',
                  text: 'A collapsible thermos. Every winter trip is improved by hot tea on a cold platform at 6 AM.',
                },
                {
                  icon: Globe,
                  title: 'Book this',
                  text: 'JR East Welcome Pass is back for 2026 — ¥15,000 for three days of unlimited shinkansen. Quietly the best rail deal on earth.',
                },
                {
                  icon: Star,
                  title: 'Skip this',
                  text: 'The "ice hotel" trend. You will pay €400 to not sleep. Stay nearby, visit for an hour, leave smug and warm.',
                },
              ].map((n, i) => (
                <div key={i} className="bg-[#F6EFE2] p-6 hover:bg-[#FBF6EE] transition-colors">
                  <n.icon size={18} className="text-[#A1542C]" />
                  <h6 className="mt-3 text-[14px] font-semibold text-[#241B12]">{n.title}</h6>
                  <p className="mt-2 text-[13px] leading-[1.65] text-[#5A4E3D]">{n.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Photo strip */}
          <div className="px-8 sm:px-12 mt-12">
            <div className="flex items-baseline justify-between mb-4">
              <h4 className="text-[11px] tracking-[0.3em] uppercase text-[#A1542C] font-medium" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                From readers this week
              </h4>
              <a href="#" onClick={(e) => e.preventDefault()} className="underline-link text-[12px] font-medium text-[#241B12]">
                #theslowroute
              </a>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {photoStrip.map((src, i) => (
                <div key={i} className="photo-zoom aspect-square">
                  <img src={src} alt="Reader submission" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="px-8 sm:px-12 mt-14 mb-14">
            <div className="border-2 border-[#241B12] p-8 sm:p-10 text-center bg-[#FBF6EE]">
              <p
                className="text-[26px] leading-tight text-[#241B12]"
                style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
              >
                Forwarded this by a friend with good taste?
              </p>
              <p className="mt-3 text-[14px] text-[#5A4E3D] max-w-md mx-auto">
                One email a week. Three places worth your time. Zero "hidden gems" that
                stopped being hidden in 2014.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => setSubscribed(true)}
                  className="px-7 py-3 bg-[#C4502C] hover:bg-[#A8401F] text-[#FBF6EE] text-[13px] font-semibold tracking-wide transition-colors"
                >
                  {subscribed ? 'You\u2019re on the list ✓' : 'Subscribe — it\u2019s free'}
                </button>
                <button
                  onClick={() => setSaved(!saved)}
                  className="px-6 py-3 border border-[#241B12] text-[#241B12] text-[13px] font-semibold tracking-wide hover:bg-[#241B12] hover:text-[#FBF6EE] transition-colors flex items-center gap-2"
                >
                  <Bookmark size={14} fill={saved ? 'currentColor' : 'none'} />
                  {saved ? 'Saved for later' : 'Save this issue'}
                </button>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-[#241B12] text-[#A89578] px-8 sm:px-12 py-10">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              <div>
                <p className="text-[#F0E6D4] text-[18px]" style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}>
                  The Slow Route
                </p>
                <p className="mt-1 text-[12px]">Written from wherever the train stopped last.</p>
              </div>
              <div className="flex items-center gap-4">
                {[Instagram, Twitter, Globe].map((Icon, i) => (
                  <a key={i} href="#" onClick={(e) => e.preventDefault()} className="p-2 border border-[#4A3D2C] hover:border-[#C4502C] hover:text-[#F0E6D4] transition-colors">
                    <Icon size={15} />
                  </a>
                ))}
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-[#3A2F22] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[11px]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
              <span>© 2025 Slow Route Media · 1187 Granville St, Vancouver BC</span>
              <div className="flex gap-5">
                <a href="#" onClick={(e) => e.preventDefault()} className="underline-link hover:text-[#F0E6D4]">Unsubscribe</a>
                <a href="#" onClick={(e) => e.preventDefault()} className="underline-link hover:text-[#F0E6D4]">View in browser</a>
              </div>
            </div>
          </div>
        </div>

        {/* bottom rim of email client */}
        <div className="fade-up fade-up-2 bg-[#FBF6EE] rounded-b-xl border border-[#D6C9B2] border-t-0 px-6 py-3 flex items-center justify-between text-[12px] text-[#8A7B66]">
          <span className="flex items-center gap-2"><Reply size={13} /> Reply to Mara</span>
          <span style={{ fontFamily: "'JetBrains Mono', monospace" }} className="text-[10px] tracking-wider">ISSUE 47 / 52</span>
        </div>
      </div>
    </div>
  );
}
import { useState } from 'react';
import {
  ArrowDown, ArrowRight, ArrowUpRight, Bell, CalendarCheck2, Check,
  ChevronDown, ClipboardCheck, Megaphone, Shirt, Star, UtensilsCrossed, Wrench,
} from 'lucide-react';
import { Logo, Stars } from './ui';

const MODULES = [
  { icon: UtensilsCrossed, name: 'Food', line: 'The week’s menu, meal ratings and feedback the mess can actually act on.' },
  { icon: Wrench, name: 'Maintenance', line: 'Report an issue in under a minute and watch it move to resolved.' },
  { icon: Shirt, name: 'Laundry', line: 'Book a pickup slot and track every stage till it is back in your room.' },
  { icon: CalendarCheck2, name: 'Attendance & leave', line: 'Night attendance, leave requests and approvals without the register chase.' },
  { icon: Megaphone, name: 'Announcements', line: 'Notices that reach every resident, sorted by how much they matter.' },
  { icon: ClipboardCheck, name: 'Warden control room', line: 'Complaints, food analytics, occupancy and approvals in one calm queue.' },
];

const MENU: Record<string, { breakfast: string; lunch: string; dinner: string }> = {
  Monday: { breakfast: 'Poha, boiled egg, banana, tea', lunch: 'Dal tadka, jeera rice, bhindi fry, roti, curd', dinner: 'Paneer butter masala, dal, rice, roti, gulab jamun' },
  Tuesday: { breakfast: 'Idli sambar, coconut chutney, coffee', lunch: 'Rajma, steamed rice, aloo gobi, roti, salad', dinner: 'Chicken curry / soya chaap, dal, rice, roti' },
  Wednesday: { breakfast: 'Aloo paratha, curd, pickle, tea', lunch: 'Chole, rice, mixed veg, roti, buttermilk', dinner: 'Egg curry / mushroom masala, dal fry, rice, roti' },
  Thursday: { breakfast: 'Upma, sprouts, fruit, coffee', lunch: 'Sambar rice, beans poriyal, papad, roti', dinner: 'Palak paneer, dal, jeera rice, roti, kheer' },
  Friday: { breakfast: 'Masala dosa, sambar, chutney, tea', lunch: 'Veg biryani, raita, mirchi salan, sweet', dinner: 'Dal makhani, seasonal veg, rice, butter roti' },
  Saturday: { breakfast: 'Puri sabzi, jalebi, tea', lunch: 'Kadhi pakoda, rice, aloo beans, roti', dinner: 'Hakka noodles, manchurian, fried rice, soup' },
  Sunday: { breakfast: 'Chole bhature, lassi', lunch: 'Special thali — dal, two sabzi, rice, roti, sweet, papad', dinner: 'Khichdi, kadhi, roasted papad, pickle' },
};

type View = 'student' | 'warden';

function HeroPanel() {
  return (
    <div className="relative overflow-hidden rounded-[1.75rem] bg-ink p-5 text-ivory shadow-[0_32px_80px_-32px_rgba(22,21,17,0.55)] sm:p-7">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold text-ivory/60">A resident’s evening</p>
        <span className="pill bg-ivory/10 text-ivory">Room 214 · Block B</span>
      </div>
      <p className="display mt-5 text-[30px] font-bold leading-[1.05] sm:text-[36px]">
        Good evening,<br />Aarav.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-ivory/[0.07] p-4">
          <p className="flex items-center gap-1.5 text-[12px] font-semibold text-ivory/55"><UtensilsCrossed size={13} /> Tonight’s dinner</p>
          <p className="mt-2 text-[15px] font-semibold leading-snug">Paneer butter masala, dal, rice, roti</p>
          <p className="mt-2 flex items-center gap-1 text-[13px] text-ivory/60"><Star size={13} className="fill-clay text-clay" /> 4.4 from 128 ratings</p>
        </div>
        <div className="rounded-2xl bg-ivory/[0.07] p-4">
          <p className="flex items-center gap-1.5 text-[12px] font-semibold text-ivory/55"><Shirt size={13} /> Laundry</p>
          <p className="mt-2 text-[15px] font-semibold leading-snug">9 items, in the wash</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ivory/15">
            <div className="h-full w-2/3 rounded-full bg-clay" />
          </div>
          <p className="mt-2 text-[13px] text-ivory/60">Back by tomorrow, 6 PM</p>
        </div>
        <div className="rounded-2xl bg-ivory/[0.07] p-4">
          <p className="flex items-center gap-1.5 text-[12px] font-semibold text-ivory/55"><Wrench size={13} /> Maintenance</p>
          <p className="mt-2 text-[15px] font-semibold leading-snug">Fan noise · DE-1042</p>
          <span className="pill mt-2.5 bg-clay-soft text-clay-deep">In progress</span>
        </div>
        <div className="rounded-2xl bg-clay p-4">
          <p className="flex items-center gap-1.5 text-[12px] font-semibold text-ivory/75"><Bell size={13} /> Announcement</p>
          <p className="mt-2 text-[15px] font-semibold leading-snug">Water maintenance, Saturday 10 AM–1 PM</p>
          <p className="mt-2 text-[13px] text-ivory/75">Blocks B and C</p>
        </div>
      </div>
    </div>
  );
}

function InsideDormEase() {
  const [view, setView] = useState<View>('student');
  const rows = view === 'student'
    ? [
        ['Tonight’s dinner', 'Paneer butter masala, dal, rice, roti', '4.4 ★'],
        ['Laundry', '9 items — in the wash, back tomorrow 6 PM', 'On track'],
        ['Maintenance DE-1042', 'Ceiling fan noise, Room 214', 'In progress'],
        ['Leave request', '9–12 January, family function', 'With the warden'],
        ['Attendance', '13 of the last 14 nights', '93%'],
      ]
    : [
        ['Complaints queue', '6 open — 2 not yet picked up', 'Needs action'],
        ['Leave decisions', '2 requests waiting', 'Today'],
        ['Food rating', 'Breakfast 4.1 · Lunch 3.8 · Dinner 4.4', 'This week'],
        ['Tonight’s register', '214 of 226 residents marked', '9:30 PM'],
        ['Announcements', 'Water maintenance notice published', 'Blocks B, C'],
      ];
  return (
    <section id="inside" className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 lg:py-28">
      <p className="eyebrow text-center">Inside DormEase</p>
      <h2 className="display mx-auto mt-3 max-w-[680px] text-center text-[36px] font-bold leading-[1.05] sm:text-[48px]">
        One hostel. Two points of view.
      </h2>
      <div className="mt-9 flex justify-center">
        <div className="inline-flex rounded-full border border-line bg-paper p-1.5" role="tablist" aria-label="Choose a point of view">
          {(['student', 'warden'] as View[]).map((v) => (
            <button
              key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}
              className={`cursor-pointer rounded-full px-6 py-2.5 text-[15px] font-semibold capitalize transition-colors ${view === v ? 'bg-ink text-ivory' : 'text-muted hover:text-ink'}`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      <div key={view} className="rise mx-auto mt-8 max-w-[880px] overflow-hidden rounded-[1.75rem] border border-line bg-paper">
        <div className="flex items-center justify-between bg-ink px-6 py-5 text-ivory sm:px-8">
          <p className="display text-[19px] font-bold">{view === 'student' ? 'Aarav’s day' : 'The warden’s queue'}</p>
          <span className="pill bg-ivory/10 text-ivory">{view === 'student' ? 'Room 214 · Block B' : 'Blocks A–C'}</span>
        </div>
        <ul className="divide-y divide-line">
          {rows.map(([title, detail, tag]) => (
            <li key={title} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-6 py-4.5 sm:px-8" style={{ paddingTop: 18, paddingBottom: 18 }}>
              <p className="w-full text-[16px] font-semibold sm:w-[220px]">{title}</p>
              <p className="min-w-[200px] flex-1 text-[15px] text-muted">{detail}</p>
              <span className="pill bg-panel text-ink-soft">{tag}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mx-auto mt-6 max-w-[560px] text-center text-[15px] leading-relaxed text-muted">
        {view === 'student'
          ? 'Everything a resident needs for the day, without a single trip to the warden’s door.'
          : 'Everything waiting on a decision, in one queue — with a record of every call made.'}
      </p>
    </section>
  );
}

function WeekMenu() {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const [day, setDay] = useState(MENU[today] ? today : 'Monday');
  const meals = MENU[day];
  return (
    <section id="menu" className="mx-auto max-w-[1240px] px-5 sm:px-8">
      <div className="rounded-[2rem] bg-sage px-6 py-14 sm:px-12 lg:py-20">
        <p className="eyebrow text-center !text-sage-deep">The mess, this week</p>
        <h2 className="display mx-auto mt-3 max-w-[600px] text-center text-[36px] font-bold leading-[1.05] sm:text-[48px]">
          Know what’s for dinner before you’re hungry.
        </h2>
        <div className="no-scrollbar mt-10 flex justify-start gap-2 overflow-x-auto pb-1 sm:justify-center">
          {Object.keys(MENU).map((d) => (
            <button
              key={d} onClick={() => setDay(d)} aria-pressed={day === d}
              className={`chip shrink-0 ${day === d ? 'chip-active' : '!border-transparent'}`}
            >
              {d}{d === today ? ' · today' : ''}
            </button>
          ))}
        </div>
        <div key={day} className="rise mx-auto mt-6 grid max-w-[920px] gap-3 sm:grid-cols-3">
          {(['breakfast', 'lunch', 'dinner'] as const).map((meal) => (
            <article key={meal} className="rounded-[1.25rem] bg-paper p-6">
              <p className="flex items-center gap-2 text-[13px] font-semibold capitalize text-clay">
                <UtensilsCrossed size={15} /> {meal}
              </p>
              <p className="mt-3 text-[16.5px] font-medium leading-relaxed">{meals[meal]}</p>
            </article>
          ))}
        </div>
        <p className="mt-7 flex flex-wrap items-center justify-center gap-2 text-center text-[14.5px] font-medium text-sage-deep">
          Residents rate every meal <Stars value={4} size={15} /> — and the mess committee sees exactly why.
        </p>
      </div>
    </section>
  );
}

const FAQS = [
  ['Who is DormEase for?', 'Hostels that run on registers, notice boards and corridor conversations. Students get one place for food, maintenance, laundry, attendance and announcements. Wardens get one queue for everything waiting on them.'],
  ['What does a student actually do with it?', 'Check the menu and rate meals, raise a maintenance ticket and follow its status, book laundry pickups, apply for leave, and read announcements — each in under a minute, from their phone.'],
  ['What does the warden see?', 'Open complaints sorted by state, food ratings by meal with the comments behind them, tonight’s attendance register, leave requests to approve or reject, and a way to publish announcements every resident sees.'],
  ['Why does tracking matter so much?', 'Most hostel friction is not the problem itself — it is not knowing whether anyone has seen it. A ticket number, a status and a timestamp turn “sir, I told you last week” into a record both sides can point to.'],
];

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="mx-auto max-w-[880px] px-5 py-20 sm:px-8 lg:py-28">
      <p className="eyebrow text-center">Questions</p>
      <h2 className="display mt-3 text-center text-[36px] font-bold leading-[1.05] sm:text-[48px]">Asked, answered.</h2>
      <div className="mt-12 divide-y divide-line border-y border-line">
        {FAQS.map(([q, a], i) => (
          <div key={q}>
            <button
              onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}
              className="flex w-full cursor-pointer items-center justify-between gap-4 py-6 text-left"
            >
              <span className="display text-[19px] font-bold">{q}</span>
              <ChevronDown size={20} className={`shrink-0 text-clay transition-transform duration-300 ${open === i ? 'rotate-180' : ''}`} />
            </button>
            {open === i && <p className="rise max-w-[720px] pb-7 text-[16px] leading-relaxed text-muted">{a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-line/70 bg-ivory/92 backdrop-blur">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-4 sm:px-8">
        <a href="#top" aria-label="DormEase home"><Logo /></a>
        <nav className="hidden items-center gap-8 text-[15px] font-medium text-muted md:flex" aria-label="Primary">
          <a href="#modules" className="transition-colors hover:text-ink">Modules</a>
          <a href="#inside" className="transition-colors hover:text-ink">Inside</a>
          <a href="#students" className="transition-colors hover:text-ink">For students</a>
          <a href="#wardens" className="transition-colors hover:text-ink">For wardens</a>
          <a href="#faq" className="transition-colors hover:text-ink">FAQ</a>
        </nav>
        <a href="#inside" className="btn-dark btn-sm">See DormEase</a>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="mx-auto max-w-[1240px] px-5 pb-16 pt-10 sm:px-8 lg:pb-24 lg:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow rise">Welcome to DormEase</p>
            <h1 className="display rise rise-1 mt-4 text-[52px] font-extrabold leading-[0.98] sm:text-[72px] lg:text-[80px]">
              Hostel life,<br />finally<br /><span className="text-clay">in order.</span>
            </h1>
            <p className="rise rise-2 mt-6 max-w-[480px] text-[18px] leading-relaxed text-muted">
              Food, maintenance, laundry, attendance and announcements — the five things every hostel runs on, brought together in one calm, considered webpage.
            </p>
            <div className="rise rise-3 mt-8 flex flex-wrap gap-3">
              <a href="#inside" className="btn-primary">Look inside <ArrowDown size={17} /></a>
              <a href="#modules" className="btn-ghost">Explore the modules</a>
            </div>
            <ul className="rise rise-3 mt-8 grid max-w-[520px] gap-2 text-[14px] font-medium text-ink-soft sm:grid-cols-2">
              {['No queues at the warden’s door', 'Every request tracked', 'Made for students and wardens'].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><Check size={15} className="text-clay" strokeWidth={3} /> {t}</li>
              ))}
            </ul>
          </div>
          <div className="rise rise-2 self-center"><HeroPanel /></div>
        </div>
      </section>

      {/* Modules */}
      <section id="modules" className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="rounded-[2rem] bg-panel px-6 py-14 sm:px-12 lg:py-20">
          <p className="eyebrow text-center">Everything in its place</p>
          <h2 className="display mx-auto mt-3 max-w-[640px] text-center text-[36px] font-bold leading-[1.05] sm:text-[48px]">
            Six modules. One hostel, running itself.
          </h2>
          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((m) => (
              <article key={m.name} className="rounded-[1.25rem] bg-paper p-6 transition-transform duration-200 hover:-translate-y-1">
                <m.icon size={24} className="text-clay" strokeWidth={1.9} />
                <h3 className="display mt-4 text-[19px] font-bold">{m.name}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{m.line}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <InsideDormEase />
      <WeekMenu />

      {/* Students */}
      <section id="students" className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">For students</p>
            <h2 className="display mt-3 text-[36px] font-bold leading-[1.05] sm:text-[48px]">Your whole hostel day, on one screen.</h2>
            <p className="mt-5 max-w-[500px] text-[17px] leading-relaxed text-muted">
              Wake up to tonight’s menu, your laundry status and anything the warden needs you to know. Report the dripping tap between classes, rate lunch honestly, apply for leave from your bed.
            </p>
            <a href="#menu" className="btn-dark mt-7">See this week’s menu <ArrowUpRight size={17} /></a>
          </div>
          <div className="grid gap-3">
            {[
              ['Rate the meal, not the mess queue', 'One tap after lunch. Ratings go straight to the mess committee, with your words attached.'],
              ['A ticket number for every problem', 'Maintenance requests get a reference, a status and a history. No more “sir, I told you last week.”'],
              ['Leave without the paper chase', 'Apply, and the warden’s decision lands back with you — approved or not, you will know.'],
            ].map(([t, b]) => (
              <article key={t} className="card p-6">
                <h3 className="display text-[18px] font-bold">{t}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{b}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Wardens */}
      <section id="wardens" className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="rounded-[2rem] bg-ink px-6 py-14 text-ivory sm:px-12 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="eyebrow !text-ivory/55">For wardens</p>
              <h2 className="display mt-3 text-[36px] font-bold leading-[1.05] sm:text-[48px]">The whole hostel, in one queue.</h2>
              <p className="mt-5 max-w-[500px] text-[17px] leading-relaxed text-ivory/65">
                Complaints sorted by urgency, food ratings by meal, tonight’s attendance and every leave request waiting on you — answered from one place, with a record of every decision.
              </p>
              <a href="#inside" className="btn-primary mt-7">See the warden’s view <ArrowUpRight size={17} /></a>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                ['Complaints queue', 'Submitted, in progress, resolved — with the resident seeing each step.'],
                ['Food analytics', 'Average rating per meal and the comments behind the number.'],
                ['Attendance in minutes', 'Mark the block present or absent; leave approvals sit beside the register.'],
                ['Announcements that land', 'Priority-tagged notices every resident sees first thing.'],
              ].map(([t, b]) => (
                <article key={t} className="rounded-[1.25rem] bg-ivory/[0.07] p-5">
                  <h3 className="display text-[16px] font-bold leading-snug">{t}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-ivory/60">{b}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-[1240px] px-5 pt-20 sm:px-8 lg:pt-28">
        <p className="eyebrow text-center">How it works</p>
        <h2 className="display mx-auto mt-3 max-w-[560px] text-center text-[36px] font-bold leading-[1.05] sm:text-[48px]">
          From “the tap is leaking” to fixed.
        </h2>
        <ol className="mx-auto mt-14 grid max-w-[1000px] gap-10 sm:grid-cols-3 sm:gap-6">
          {[
            ['01', 'Report it in a minute', 'Pick a category, describe the problem, done. You get a ticket number instantly.'],
            ['02', 'The warden picks it up', 'It lands in the control room queue. One step moves it to in progress — you see it happen.'],
            ['03', 'Resolved, on record', 'Marked resolved with a timestamp. The full history stays with your room.'],
          ].map(([n, t, b]) => (
            <li key={n}>
              <p className="display text-[44px] font-extrabold leading-none text-clay">{n}</p>
              <h3 className="display mt-4 text-[19px] font-bold">{t}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{b}</p>
            </li>
          ))}
        </ol>
      </section>

      <Faq />

      {/* Final CTA */}
      <section className="mx-auto max-w-[1240px] px-5 pb-20 sm:px-8 lg:pb-28">
        <div className="rounded-[2rem] bg-clay px-6 py-16 text-center text-ivory sm:px-12 lg:py-24">
          <p className="eyebrow !text-ivory/70">DormEase</p>
          <h2 className="display mx-auto mt-3 max-w-[720px] text-[38px] font-extrabold leading-[1.02] sm:text-[56px]">
            A calmer hostel starts with a clearer system.
          </h2>
          <p className="mx-auto mt-5 max-w-[520px] text-[17px] leading-relaxed text-ivory/80">
            Food, maintenance, laundry, attendance and announcements — designed as one, for the people who live there and the people who run it.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a href="#inside" className="btn-dark">Look inside DormEase <ArrowRight size={17} /></a>
            <a href="https://github.com/Aryan-Explore/DORMEASE" target="_blank" rel="noreferrer" className="btn-ghost !border-ivory/40 !text-ivory hover:!border-ivory">
              View on GitHub <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-[300px] text-[14px] leading-relaxed text-muted">
              The hostel webpage for students and wardens. Food, maintenance, laundry, attendance and announcements — finally in order.
            </p>
          </div>
          {[
            ['Explore', [['Modules', '#modules'], ['Inside DormEase', '#inside'], ['This week’s menu', '#menu'], ['How it works', '#how']]],
            ['People', [['For students', '#students'], ['For wardens', '#wardens'], ['Questions', '#faq']]],
            ['Project', [['GitHub repository', 'https://github.com/Aryan-Explore/DORMEASE']]],
          ].map(([head, links]) => (
            <nav key={head as string} aria-label={head as string}>
              <p className="text-[13px] font-semibold text-muted">{head as string}</p>
              <ul className="mt-3.5 space-y-2.5 text-[15px] font-medium">
                {(links as [string, string][]).map(([label, href]) => (
                  <li key={label}>
                    <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})} className="transition-colors hover:text-clay">{label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-3 border-t border-line px-5 py-6 text-[13px] text-muted sm:px-8">
          <p>{'© '}{new Date().getFullYear()}{' DormEase'}</p>
          <p>Built for collegiate comfort.</p>
        </div>
      </footer>
    </div>
  );
}

const sections = [
  {
    number: "01",
    title: "Cardiology Notes",
    description: "Structured learning resources for cardiac care technology students.",
    icon: "📚",
    label: "STUDENT LIBRARY",
  },
  {
    number: "02",
    title: "ECG Library",
    description: "Explore ECG recordings, interpretations and clinical cases.",
    icon: "〰",
    label: "ECG LEARNING",
  },
  {
    number: "03",
    title: "Echocardiography",
    description: "Learn cardiac imaging, measurements and echo case studies.",
    icon: "♡",
    label: "CARDIAC IMAGING",
  },
  {
    number: "04",
    title: "Clinical Quizzes",
    description: "Test your knowledge with interactive clinical questions.",
    icon: "✳️",
    label: "TEST YOURSELF",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <header className="border-b border-white/10">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <a href="/" className="text-lg font-bold tracking-wider">
            THE <span className="text-red-500">CARDIAC</span> JOURNAL
          </a>
          <div className="hidden gap-8 text-sm text-gray-400 md:flex">
            <a href="#home" className="hover:text-white">Home</a>
            <a href="#library" className="hover:text-white">Student Library</a>
            <a href="#about" className="hover:text-white">About</a>
          </div>
          <a href="#library" className="rounded-full border border-red-500/60 px-5 py-2 text-sm hover:bg-red-600">
            Explore Library ↗️
          </a>
        </nav>
      </header>

      <section id="home" className="relative overflow-hidden px-6 py-28 md:py-36">
        <div className="pointer-events-none absolute -right-32 -top-20 h-96 w-96 rounded-full bg-red-700/10 blur-[120px]" />
        <div className="relative mx-auto max-w-7xl">
          <p className="mb-7 text-xs font-semibold tracking-[0.35em] text-red-500">
            THE FUTURE OF CARDIAC LEARNING
          </p>
          <h1 className="max-w-4xl text-5xl font-bold leading-tight tracking-tight md:text-7xl">
            Understand the heart.
            <br />
            <span className="text-red-500">Master cardiac care.</span>
          </h1>
          <p className="mt-7 max-w-2xl text-base leading-8 text-gray-400 md:text-lg">
            A dedicated learning platform for Cardiac Care Technology students.
            Learn, explore and strengthen your clinical knowledge.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <a href="#library" className="rounded-md bg-red-600 px-7 py-4 text-sm font-semibold hover:bg-red-700">
              Explore Learning Resources →
            </a>
            <a href="#about" className="rounded-md border border-white/20 px-7 py-4 text-sm hover:bg-white/5">
              Discover the Journal
            </a>
          </div>
          <div className="mt-20 flex flex-wrap gap-10 border-t border-white/10 pt-8 text-sm text-gray-500">
            <span>ECG INTERPRETATION</span>
            <span>CARDIAC IMAGING</span>
            <span>CLINICAL KNOWLEDGE</span>
          </div>
        </div>
      </section>

      <section id="library" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12">
          <p className="text-xs font-semibold tracking-[0.3em] text-red-500">EXPLORE AND LEARN</p>
          <h2 className="mt-4 text-3xl font-bold md:text-4xl">Your learning space.</h2>
          <p className="mt-3 text-gray-400">Everything you need to strengthen your cardiac knowledge.</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {sections.map((item) => (
            <a
              key={item.number}
              href="#"
              className="group rounded-xl border border-white/10 bg-[#101010] p-8 transition duration-300 hover:-translate-y-1 hover:border-red-500/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-4xl">{item.icon}</span>
                <span className="text-sm text-gray-600">{item.number}</span>
              </div>
              <p className="mt-9 text-[10px] font-bold tracking-[0.25em] text-red-500">{item.label}</p>
              <h3 className="mt-3 text-2xl font-semibold">{item.title}</h3>
              <p className="mt-3 leading-7 text-gray-400">{item.description}</p>
              <p className="mt-7 text-sm text-white group-hover:text-red-400">Explore section ↗️</p>
            </a>
          ))}
        </div>
      </section>

      <section id="about" className="border-t border-white/10 px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-semibold tracking-widest text-red-500">THE CARDIAC JOURNAL</p>
          <h2 className="mt-4 text-2xl font-bold">Learn. Revise. Understand.</h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-gray-400">
            Created to make cardiac education more accessible, organised and engaging for students.
          </p>
          <div className="mt-12 border-t border-white/10 pt-6 text-xs text-gray-600">
            © 2026 The Cardiac Journal. All rights reserved.
          </div>
        </div>
      </section>
    </main>
  );
}
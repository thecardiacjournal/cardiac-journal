<!DOCTYPE html>
<html>
<head>
  <base target="_top">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet">

  <style>
    :root {
      --bg: #080808;
      --panel: #111111;
      --panel2: #161616;
      --crimson: #B51F35;
      --red: #E13B50;
      --cream: #F2E8D9;
      --muted: #A39B96;
      --line: rgba(225,59,80,.22);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html { scroll-behavior: smooth; }

    body {
      background: var(--bg);
      color: #F5F1EC;
      font-family: 'DM Sans', sans-serif;
      overflow-x: hidden;
    }

    .page {
      width: 100%;
      max-width: 1120px;
      margin: auto;
      padding: 28px 22px 42px;
    }

    /* TOP LABEL */

    .eyebrow {
      display: flex;
      align-items: center;
      gap: 10px;
      color: var(--red);
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 3px;
      text-transform: uppercase;
    }

    .eyebrow:before {
      content: "";
      width: 25px;
      height: 1px;
      background: var(--red);
    }

    /* HERO */

    .hero {
      position: relative;
      padding: 32px 30px;
      overflow: hidden;
      border: 1px solid var(--line);
      border-radius: 18px;
      background:
        radial-gradient(ellipse at 95% 15%, rgba(181,31,53,.19), transparent 38%),
        linear-gradient(120deg, #141111, #0D0D0D 65%);
    }

    .hero:after {
      content: "✚";
      position: absolute;
      right: 35px;
      top: 15px;
      color: rgba(225,59,80,.09);
      font-size: 145px;
      font-weight: 800;
      transform: rotate(-12deg);
      pointer-events: none;
    }

    .hero-content {
      position: relative;
      z-index: 1;
      max-width: 700px;
    }

    .hero h1 {
      font-family: 'Playfair Display', serif;
      color: var(--cream);
      font-size: clamp(29px, 5vw, 43px);
      line-height: 1.15;
      margin: 19px 0 13px;
      font-weight: 600;
    }

    .hero h1 span {
      color: var(--red);
    }

    .hero p {
      color: #B9B1AC;
      font-size: 14px;
      line-height: 1.85;
      max-width: 590px;
    }

    .hero-bottom {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 15px;
      margin-top: 23px;
    }

    .status {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: #DAD0C8;
      font-size: 11px;
      letter-spacing: .6px;
    }

    .dot {
      width: 7px;
      height: 7px;
      background: #55B887;
      border-radius: 50%;
      box-shadow: 0 0 10px #55B887;
    }

    .hero-tag {
      border: 1px solid rgba(225,59,80,.35);
      padding: 7px 11px;
      border-radius: 5px;
      color: #E9A2AA;
      font-size: 10px;
      letter-spacing: 1px;
    }

    /* SECTION HEADINGS */

    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: end;
      gap: 15px;
      margin: 37px 0 17px;
    }

    .section-head h2 {
      color: var(--cream);
      font-family: 'Playfair Display', serif;
      font-size: 25px;
      font-weight: 600;
      margin-top: 8px;
    }

    .section-head p {
      color: var(--muted);
      font-size: 11px;
      line-height: 1.6;
      text-align: right;
    }

    /* UPDATE CARDS */

    .updates {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 13px;
    }

    .update-card {
      position: relative;
      background: linear-gradient(145deg, #171515, #101010);
      border: 1px solid #292323;
      border-radius: 12px;
      padding: 19px;
      min-height: 190px;
      transition: .25s ease;
      overflow: hidden;
    }

    .update-card:hover {
      border-color: rgba(225,59,80,.65);
      transform: translateY(-4px);
      background: #191313;
    }

    .update-card:before {
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      height: 2px;
      width: 42px;
      background: var(--red);
    }

    .update-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 20px;
    }

    .category {
      color: #E99BA5;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 1.4px;
      text-transform: uppercase;
    }

    .new-label {
      color: #D8C7B7;
      font-size: 9px;
      border: 1px solid #51403A;
      padding: 4px 7px;
      border-radius: 4px;
    }

    .update-card h3 {
      color: #F2E8D9;
      font-size: 15px;
      line-height: 1.45;
      margin-bottom: 9px;
    }

    .update-card p {
      color: #A9A09A;
      font-size: 11px;
      line-height: 1.75;
    }

    /* FEATURE STRIP */

    .feature-strip {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 13px;
      margin-top: 14px;
    }

    .feature {
      background: var(--panel);
      border: 1px solid #292323;
      border-radius: 12px;
      padding: 19px;
      display: flex;
      gap: 15px;
      align-items: flex-start;
    }

    .feature-icon {
      flex-shrink: 0;
      width: 39px;
      height: 39px;
      display: grid;
      place-items: center;
      background: rgba(181,31,53,.15);
      border: 1px solid rgba(225,59,80,.25);
      border-radius: 9px;
      color: #E77785;
      font-size: 18px;
    }

    .feature h3 {
      color: var(--cream);
      font-size: 13px;
      margin-bottom: 6px;
    }

    .feature p {
      color: var(--muted);
      font-size: 11px;
      line-height: 1.7;
    }

    /* FUTURE */

    .future {
      position: relative;
      margin-top: 35px;
      padding: 23px;
      border-radius: 14px;
      border: 1px solid rgba(181,31,53,.35);
      background:
        radial-gradient(ellipse at 100% 50%, rgba(181,31,53,.14), transparent 55%),
        #101010;
      overflow: hidden;
    }

    .future-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-bottom: 17px;
    }

    .future h2 {
      color: var(--cream);
      font-family: 'Playfair Display', serif;
      font-size: 23px;
      margin-top: 8px;
    }

    .coming {
      color: #E7A0A8;
      background: rgba(181,31,53,.14);
      border: 1px solid rgba(225,59,80,.35);
      padding: 7px 10px;
      border-radius: 5px;
      font-size: 9px;
      letter-spacing: 1px;
      white-space: nowrap;
    }

    .future-content {
      display: flex;
      align-items: center;
      gap: 18px;
    }

    .future-symbol {
      font-size: 35px;
      color: var(--red);
      flex-shrink: 0;
    }

    .future-content h3 {
      color: #F0E4D9;
      font-size: 15px;
      margin-bottom: 6px;
    }

    .future-content p {
      color: var(--muted);
      font-size: 12px;
      line-height: 1.75;
      max-width: 650px;
    }

    /* FOOTER */

    .footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      border-top: 1px solid #252020;
      margin-top: 32px;
      padding-top: 18px;
    }

    .footer strong {
      color: var(--cream);
      font-family: 'Playfair Display', serif;
      font-size: 14px;
    }

    .footer span {
      color: #77706C;
      font-size: 9px;
      letter-spacing: 1px;
    }

    /* INTERACTION */

    .reveal {
      opacity: 0;
      transform: translateY(13px);
      transition: opacity .6s ease, transform .6s ease;
    }

    .reveal.visible {
      opacity: 1;
      transform: translateY(0);
    }

    @media(max-width: 700px) {
      .page { padding: 17px 12px 28px; }

      .hero {
        padding: 25px 19px;
        border-radius: 13px;
      }

      .hero:after {
        right: 4px;
        top: 25px;
        font-size: 100px;
      }

      .hero p { font-size: 12px; }

      .section-head {
        align-items: flex-start;
        flex-direction: column;
        margin-top: 30px;
      }

      .section-head p { text-align: left; }

      .updates {
        grid-template-columns: 1fr;
        gap: 10px;
      }

      .update-card {
        min-height: auto;
        padding: 17px;
      }

      .update-meta { margin-bottom: 13px; }

      .feature-strip { grid-template-columns: 1fr; }

      .future { padding: 18px; }

      .future h2 { font-size: 21px; }

      .future-content { align-items: flex-start; }

      .footer {
        flex-direction: column;
        align-items: flex-start;
      }
    }

    @media(prefers-reduced-motion: reduce) {
      *, *:before, *:after {
        transition-duration: .01ms !important;
        animation-duration: .01ms !important;
      }
    }
  </style>
</head>

<body>
  <main class="page">

    <!-- HERO -->
    <section class="hero reveal">
      <div class="hero-content">
        <div class="eyebrow">THE CARDIAC JOURNAL</div>

        <h1>Knowledge. Precision.<br><span>Clinical Excellence.</span></h1>

        <p>
          A dedicated learning space for cardiac care technology students
          and aspiring cardiovascular professionals. Explore organised
          academic resources, examination material and clinical learning
          opportunities — all in one place.
        </p>

        <div class="hero-bottom">
          <div class="status">
            <span class="dot"></span>
            A growing learning community
          </div>
          <div class="hero-tag">LEARN · REVISE · ADVANCE</div>
        </div>
      </div>
    </section>

    <!-- LATEST UPDATES -->
    <section class="reveal">
      <div class="section-head">
        <div>
          <div class="eyebrow">WHAT'S HAPPENING</div>
          <h2>Latest Updates</h2>
        </div>
        <p>New resources and developments<br>from The Cardiac Journal</p>
      </div>

      <div class="updates" id="updates"></div>
    </section>

    <!-- JOURNAL HIGHLIGHTS -->
    <section class="reveal">
      <div class="section-head">
        <div>
          <div class="eyebrow">EXPLORE THE JOURNAL</div>
          <h2>Learning, Organised.</h2>
        </div>
      </div>

      <div class="feature-strip">

        <div class="feature">
          <div class="feature-icon">⌑</div>
          <div>
            <h3>Academic Resource Libraries</h3>
            <p>
              Dedicated Second Year and Third Year subject-wise
              libraries with lecture presentations, handwritten
              notes and typed notes.
            </p>
          </div>
        </div>

        <div class="feature">
          <div class="feature-icon">✧</div>
          <div>
            <h3>Examination Preparation</h3>
            <p>
              Separate Second Year and Third Year preparation
              libraries featuring PYQs and Most Repeated Questions,
              organised subject-wise.
            </p>
          </div>
        </div>

      </div>
    </section>

    <!-- FUTURE FEATURE -->
    <section class="future reveal">
      <div class="future-top">
        <div>
          <div class="eyebrow">THE NEXT CHAPTER</div>
          <h2>Coming to the Journal</h2>
        </div>
        <div class="coming">IN DEVELOPMENT</div>
      </div>

      <div class="future-content">
        <div class="future-symbol">⌖</div>
        <div>
          <h3>Cath Lab Case Studies</h3>
          <p>
            An upcoming clinical learning space focused on
            catheterisation laboratory cases, procedural understanding
            and cardiovascular case-based learning.
          </p>
        </div>
      </div>
    </section>

    <!-- FOOTER -->
    <footer class="footer">
      <strong>The Cardiac Journal</strong>
      <span>ADVANCING CARDIAC LEARNING</span>
    </footer>

  </main>

  <script>
    /*
      LATEST UPDATES EDITOR

      To add an update, copy one object and edit its details.
      The newest update should be placed first.

      category: Small category label
      title: Update heading
      description: Short explanation
      label: NEW / UPDATED / AVAILABLE
    */

    const updates = [
      {
        category: "ACADEMIC LIBRARY",
        title: "Second Year Notes Library",
        description:
          "Four subject-wise resource libraries are organised with lecture presentations, handwritten notes and typed notes.",
        label: "AVAILABLE"
      },
      {
        category: "ACADEMIC LIBRARY",
        title: "Third Year Notes Library",
        description:
          "Applied CCT, Clinical CCT and Advanced CCT resources are organised into dedicated subject libraries.",
        label: "AVAILABLE"
      },
      {
        category: "EXAM PREPARATION",
        title: "PYQs & Most Repeated Questions",
        description:
          "Separate Second Year and Third Year examination preparation libraries, with resources organised by subject.",
        label: "AVAILABLE"
      }
    ];

    const updateContainer = document.getElementById("updates");

    updates.forEach((item) => {
      const card = document.createElement("article");
      card.className = "update-card";

      const meta = document.createElement("div");
      meta.className = "update-meta";

      const category = document.createElement("span");
      category.className = "category";
      category.textContent = item.category;

      const label = document.createElement("span");
      label.className = "new-label";
      label.textContent = item.label;

      meta.append(category, label);

      const heading = document.createElement("h3");
      heading.textContent = item.title;

      const description = document.createElement("p");
      description.textContent = item.description;

      card.append(meta, heading, description);
      updateContainer.appendChild(card);
    });

    // Smooth reveal as sections enter view
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    document.querySelectorAll(".reveal").forEach((element) => {
      observer.observe(element);
    });
  </script>
</body>
</html>

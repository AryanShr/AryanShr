<p>
<a href="https://aryanshr.github.io/">
  <picture>
    <source media="(max-width: 640px)" srcset="art/expedition-narrow.svg">
    <img width="100%" src="art/expedition-wide.svg" alt="Aryan Shrivastav. Here be robots. An explorer in a yellow jacket and a broken red robot stand where a range of paper hills ends and a blank map begins.">
  </picture>
</a>
</p>

**Where the old maps ran out, the story goes, they wrote "here be dragons". My unknown was full of robots.**

I started out shooting them in a college game. Now I build them. This page is the map of how I got from one to the other. Each of the eleven projects is a chapter, with the hurdle in it and what it taught me. I took one broken robot along from the first chapter, and it learns something in every one.

The hills up there are real. Each is a month in which I pushed public code, and more commits make a taller hill. [A small script](art/expedition.mjs) redraws them every night.

I'm a Project Engineer (SDE-2) and AI Initiative Lead at Winjit in Pune, India, and I'm open to AI and ML engineer roles.

**[Website](https://aryanshr.github.io/)** · **[Résumé](https://aryanshr.github.io/resume.html)** · **[LinkedIn](https://www.linkedin.com/in/aryanshrivastav/)** · **[Email](mailto:aryanshrivastav603@gmail.com)**

## Learning to walk

NIT Goa, 2020 to 2024.

### 1. Rust Beach

<p>
<a href="https://github.com/AryanShr/RoboSlayer">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="art/roboslayer-still.webp">
    <img width="100%" src="art/roboslayer.webp" alt="RoboSlayer being played. A boy in black and white runs, jumps and shoots at golden robots that come in from both sides.">
  </picture>
</a>
</p>

<img align="right" width="132" src="art/robot-1.svg" alt="The robot, now with a heartbeat.">

**[RoboSlayer](https://github.com/AryanShr/RoboSlayer)**, a side-scrolling shooter. C and SDL2, 2022. **[Play it in your browser](https://aryanshr.github.io/#beach)**

**The hurdle.** Everything moves at once, and all of it shoots at you.

**What I did.** I used no game engine, so I wrote the gravity, the bullets and the sprite animation myself. You have five hearts, and a robot takes three headshots.

**What it taught me.** A world that looks alive is one loop. Read what changed, update it, draw it, and go round again.

*The robot gets a heartbeat.*

<br clear="both">

### 2. The Imaginary Machine

<p>
<a href="https://github.com/AryanShr/SIC-assembler">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="art/sic-assembler-still.webp">
    <img width="100%" src="art/sic-assembler.webp" alt="The assembler at work. The first pass fills a map with labels and addresses. The second pass looks each label up in the map and writes the machine code.">
  </picture>
</a>
</p>

<img align="right" width="132" src="art/robot-2.svg" alt="The robot, now with instructions it can follow.">

**[SIC assembler](https://github.com/AryanShr/SIC-assembler)**, built with my classmate Aditya. Python, 2022.

**The hurdle.** It writes code for a computer that only exists in a textbook, and a program can jump to a place it hasn't reached yet.

**What I did.** We read every program twice. The first pass gives each label an address. The second translates each line with that map in hand.

**What it taught me.** When you can't solve something in one go, map the ground first and cross it second.

*The robot gets instructions it can follow.*

<br clear="both">

### 3. The Cave of Hands

<p>
<a href="https://github.com/AryanShr/hoverPointer">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="art/hover-pointer-still.webp">
    <img width="100%" src="art/hover-pointer.webp" alt="A camera window tracks a pointing hand. Its pointer draws a dashed route across a paper map and plants a flag with every click.">
  </picture>
</a>
</p>

<img align="right" width="132" src="art/robot-3.svg" alt="The robot, now with an eye.">

**[Hover Pointer](https://github.com/AryanShr/hoverPointer)**, a mouse you move with one finger in the air. Python, OpenCV and MediaPipe, 2022.

**The hurdle.** A hand never holds still, so the pointer shook.

**What I did.** The program finds 21 points on the hand in every frame. The pointer then goes only a seventh of the way to the fingertip each time, so the shaking fades and the movement stays. Bring two fingertips together to click.

**What it taught me.** Real input is noisy. Smooth it before you act on it.

*The robot gets an eye.* <sub>The hand in the clip is a stand-in from MediaPipe's test photos. The program following it is mine.</sub>

<br clear="both">

### 4. Seventeen Thousand Stars

<p>
<a href="https://github.com/AryanShr/Anime-Recommendation-System">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="art/anime-recommender-still.webp">
    <img width="100%" src="art/anime-recommender.webp" alt="Thousands of stars, one for each title. The view flies to Steins;Gate and then to Cowboy Bebop, and lines join each one to the titles it recommends.">
  </picture>
</a>
</p>

<img align="right" width="132" src="art/robot-4.svg" alt="The robot, now with taste.">

**[Anime recommender](https://github.com/AryanShr/Anime-Recommendation-System)**. Python and scikit-learn, 2023.

**The hurdle.** There was too much to choose from, and no dataset to choose with.

**What I did.** I collected nearly 17,000 titles from MyAnimeList with five scrapers, threw out more than 5,000 duplicate rows, and matched what was left by genre.

**What it taught me.** Most of a model is its data. Collecting and cleaning took far more code than recommending.

*The robot gets taste.*

<br clear="both">

### 5. Shapeshifter Swamp

<p>
<a href="https://aryanshr.github.io/#swamp">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="art/malware-lab-still.webp">
    <img width="100%" src="art/malware-lab.webp" alt="Two training runs side by side. With the GAN on its own, the share still caught falls and then sticks at 16 percent. With diffusion noise it falls to 0.06 percent.">
  </picture>
</a>
</p>

<img align="right" width="132" src="art/robot-5.svg" alt="The robot, now with a skin that changes colour.">

**My final-year research** on malware that rewrites itself. PyTorch, GANs, diffusion and reinforcement learning, 2024.

**The hurdle.** The thing you're looking for changes every time you look.

**What I did.** I trained models to disguise malware, to find the blind spots in the detectors that should catch it. The first one got stuck with 16% of its disguises still caught. Adding diffusion noise to the training brought that to 0.06% on the training data.

**What it taught me.** To defend something, learn how it gets fooled. And when a model stops improving, change how it learns.

*The robot gets a skin that changes colour.*

<br clear="both">

## The first real expedition

Winjit, from June 2024. This code is private, so I can show you the map but not the ground. The clips from here on are drawings of how each system works, not recordings. The payments, loans and table names in them are made up, and the big numbers are real.

<p>
  <img width="100%" src="art/expedition-one.svg" alt="The explorer and the robot walk past water wheels in a river, a rope bridge over a pink canyon, and a cable car in a storm.">
</p>

### 6. The River That Never Stops

<p>
<a href="https://aryanshr.github.io/#river">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="art/planning-platform-still.webp">
    <img width="100%" src="art/planning-platform.webp" alt="Slips of paper from five accounting books float down three channels of a river marked Kafka, turn a water wheel and fill in three reports. A counter passes one million rows a month, and queries take 70 percent less time than before.">
  </picture>
</a>
</p>

<img align="right" width="132" src="art/robot-6.svg" alt="The robot, now with a strong back.">

**A financial planning platform**. Java, Spring Boot, Kafka, Redis and Angular, 2024 to 2025.

**The hurdle.** More than a million accounting rows a month and 10,000 events a minute, and the river doesn't pause while you work on it.

**What I did.** I split the flow into services, let Kafka carry the events and put Redis in front of the slow questions. Queries now take 70% less time.

**What it taught me.** Don't try to hold the water back. Dig it better channels.

*The robot gets a strong back.*

<br clear="both">

### 7. Two-Day Canyon

<p>
<a href="https://aryanshr.github.io/#canyon">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="art/micro-lending-still.webp">
    <img width="100%" src="art/micro-lending.webp" alt="A loan for 120 dollars waits on each of five rock pillars while two days pass. Then rope bridges join the pillars and it crosses in under five minutes. Vendor A is swapped for Vendor B, and the next loan crosses the same bridges.">
  </picture>
</a>
</p>

<img align="right" width="132" src="art/robot-7.svg" alt="The robot, now with a hand to shake.">

**A micro-lending app** for students. Java, Spring Boot, Camunda and AWS, 2025 to 2026.

**The hurdle.** A small loan took two days to arrive.

**What I did.** I put every card and payment provider behind one common interface, and let a workflow engine carry each loan from step to step. It now takes under five minutes.

**What it taught me.** The waiting is mostly in the handovers, so build the bridge there.

*The robot gets a hand to shake.*

<br clear="both">

### 8. Storm Pass

<p>
<a href="https://aryanshr.github.io/#storm">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="art/payments-still.webp">
    <img width="100%" src="art/payments.webp" alt="Letters with payments hang from a cable between an outbox and an inbox while lightning knocks some of them down. The outbox sends those again, and the inbox skips the ones it has seen. Six letters sent, three payments made, none paid twice.">
  </picture>
</a>
</p>

<img align="right" width="132" src="art/robot-8.svg" alt="The robot, now with a memory.">

**Payments and cards**. Java, Spring Boot, Camunda and the outbox pattern.

**The hurdle.** The line drops, and then everything gets sent twice.

**What I did.** Every service writes down what it has sent and what it has seen, across three databases. A request that arrives five times still pays once. It handles 500,000+ requests a day.

**What it taught me.** Assume every message will come late, twice or not at all, and plan for all three.

*The robot gets a memory.*

<br clear="both">

## Leading the way

Winjit, as AI Initiative Lead and SDE-2 since April 2026.

<p>
  <img width="100%" src="art/expedition-two.svg" alt="A jungle with nineteen clearings and a line that joins four of them, a camp at dusk with four small robots, and a city at night. The explorer now carries a flag.">
</p>

### 9. The Jungle With No Signs

<p>
<a href="https://aryanshr.github.io/#jungle">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="art/query-engine-still.webp">
    <img width="100%" src="art/query-engine.webp" alt="The question is: which customers missed a payment after changing phones? Three tables light up among 1,900 dots, a red path finds the loans table that joins them, and the SQL is written out.">
  </picture>
</a>
</p>

<img align="right" width="132" src="art/robot-9.svg" alt="The robot, now with a voice.">

**An AI query engine** that turns plain English into SQL. Python, pgvector and graph search.

**The hurdle.** 19 databases, 1,900+ tables, and nothing that says how they fit together.

**What I did.** It finds the right tables by meaning, then walks a graph to work out the path between them. You ask a question and get the query.

**What it taught me.** When there is no map, draw one while you walk, and let others use it.

*The robot gets a voice.*

<br clear="both">

### 10. Camp Four

<p>
<a href="https://aryanshr.github.io/#camp4">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="art/ai-tools-still.webp">
    <img width="100%" src="art/ai-tools.webp" alt="Four small robots take turns. One finds a missing case in a specification, one stops a commit with a password in it, one turns code into a map, and one turns a document into a checked PDF.">
  </picture>
</a>
</p>

<img align="right" width="132" src="art/robot-10.svg" alt="The robot, now with four small friends.">

**Four AI tools** for the teams at work, built on Claude and MCP. TypeScript and Python.

**The hurdle.** Days went into reading and checking.

**What I did.** I built one that finds the gaps in a specification, one that looks for security holes before every push, one that turns a codebase into a map you can read, and one that turns its docs into checked PDFs. A set of skills beside them writes code and tests.

**What it taught me.** A tool only counts when somebody else picks it up.

*The robot gets four small friends.*

<br clear="both">

### 11. The City of 50,000 Lights

<p>
<a href="https://aryanshr.github.io/#city">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="art/mobile-banking-still.webp">
    <img width="100%" src="art/mobile-banking.webp" alt="Three services answer a phone through one, with 20 percent less to send. Then come three checks: is it a real phone, is it a real person, and does it behave like you. City windows light up behind the number 50,000.">
  </picture>
</a>
</p>

<img align="right" width="132" src="art/robot-11.svg" alt="The robot, now with a sixth sense.">

**A mobile banking app**, which is where I am now. Java, Spring Boot and React Native.

**The hurdle.** More than 50,000 people, on every kind of phone.

**What I did.** I lead the architecture between the phones and the bank behind them. The app sends 20% less data and 15% fewer people give up while signing up. It also notices when a phone or a visitor is not what it claims to be.

**What it taught me.** Build for the phone in someone's hand, not the one on your desk.

*The robot gets a sixth sense.*

<br clear="both">

## The kit bag

<table>
  <tr><td><b>AI</b></td><td>Python, PyTorch, scikit-learn, pgvector, RAG, MCP, Claude Code</td></tr>
  <tr><td><b>Backend</b></td><td>Java, Spring Boot, Kafka, Redis, PostgreSQL, Camunda</td></tr>
  <tr><td><b>Cloud</b></td><td>AWS, Docker, Kubernetes, Terraform, Jenkins, Grafana</td></tr>
  <tr><td><b>Frontend</b></td><td>TypeScript, React, React Native, Angular, Next.js</td></tr>
</table>

## Achievements

<p>
<a href="https://aryanshr.github.io/#achievements">
  <img width="100%" src="art/ridge.svg" alt="Flag Ridge, five snowy peaks with flags. Top 36 at HackRx 4.0, 153rd at the ICPC regional, first at HackAI at IIT Bombay, first at Capture the Flag, and Knight on LeetCode.">
</a>
</p>

<img align="right" width="132" src="art/robot-12.svg" alt="The robot, now with a red scarf.">

This is Flag Ridge, where the contests and awards are.

- **1st at HackAI**, IIT Bombay Techfest, 2023. We built a travel assistant made of small agents, where three taxis bid for your ride. [The organisers wrote it up](https://fetch.ai/blog/iitb-techfest-hackai-results).
- **1st in a 14-hour Capture the Flag**, Goa College of Engineering, 2024.
- **Top 36 of 4,000+ teams** at HackRx 4.0, 2023.
- **153rd** at the ICPC Asia Amritapuri regional, 2024.
- **Knight on LeetCode**, rated 1909, with 600+ problems solved.
- **3rd at two datathons**, run by BITS Pilani and IIT BHU.
- **Extra Miler award** at Winjit, twice in 2025, for steady production and CI/CD.

**What contests taught me.** Get one small thing working end to end, then make it better until the bell.

*The robot gets a red scarf, for the summit.*

<br clear="both">

## The edge of the map

<p>
<a href="mailto:aryanshrivastav603@gmail.com">
  <img width="100%" src="art/edge.svg" alt="The explorer and the finished robot stand where the coloured paper ends and look out over a blank map.">
</a>
</p>

Nothing is drawn here yet. **What should it learn next?** [Tell me](mailto:aryanshrivastav603@gmail.com).

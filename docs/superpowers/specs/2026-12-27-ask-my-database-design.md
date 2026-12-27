# "Ask my database": design

**Why:** arpakraei.github.io should answer "Who am I?" in a way only Reza could: 15+ years with databases, now a full-stack developer. Main readers are recruiters and hiring managers for developer roles in Denmark; the code itself is also evidence.

**Goals**
- Visitors click a plain question and get a visual answer; the real SQL behind it is shown, editable and runnable.
- Real screenshots of real projects. Reza's photo on the first screen.
- A normal page below (projects, background, contact) for people who only scroll.

**Non-goals:** backend, contact form, AI chat, analytics.
**Must not:** require SQL knowledge, invent facts, or break if the database fails to load.

**Constraints:** static hosting on GitHub Pages at the same address. Current site stays live until Reza approves. Facts come only from his GitHub profile and text he has approved. Works at 360px, by keyboard, in light and dark, with reduced motion.

**Approaches**
1. Plain HTML restyle: fastest, but proves less and stays an ordinary portfolio.
2. React + TypeScript + Vite with SQLite in the browser: picked. Original, and shows both halves of his experience.
3. React + Node API: needs separate hosting and adds waiting time for no visitor benefit yet.

**Left to the builder:** component layout, SQLite library, question wording, visual detail within the Persian tile palette (turquoise, cobalt, pomegranate).

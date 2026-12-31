<div align="center">

# `</>` CodeByte
# access it here `https://byte-code-snowy.vercel.app/`

### Don’t just solve problems. Remember how you solved them.

**Save → Revise → Compete → Repeat**

[Vision](#-vision) · [The Story](#-the-story) · [Benefits](#-what-you-gain) · [Features](#-features) · [Smart Pick](#-how-smart-pick-thinks) · [Tech Stack](#-tech-stack) · [Run It](#-run-it-locally)

</div>

---

## 🎯 Vision

> ### Don’t just build a platform where users solve DSA problems.
> ### Build a platform that teaches users how to become better problem solvers.

A solved count shows how much you’ve done. It doesn’t show whether you can do it again. CodeByte is built around four habits that do:

| Habit | The question you learn to ask | How CodeByte helps |
|---|---|---|
| 🧩 **Recognise** | “Which pattern is this?” | Algorithm tags group problems by idea |
| ✍️ **Explain** | “Why does this approach work?” | Notes in your own words, with code, complexity and diagrams |
| 🔁 **Recall** | “Can I still do it?” | Smart Pick brings back problems that need revision |
| ⏱️ **Perform** | “Can I do it under pressure?” | Timed contests with your notes off the screen |

---

## 📖 The Story

### Chapter 1: The grind
I had been learning and practising DSA for more than a year. I solved problems, watched them turn green and moved on. It felt like progress.

### Chapter 2: The wall
Then came the contests. Again and again, I struggled with **Question 3 and Question 4**. Some of them used ideas I had seen before, but I couldn’t recall them when it mattered.

### Chapter 3: The realisation
DSA is largely about **patterns**. You master them by understanding them, revising them and practising them again and again.

> Solving a problem once teaches you the answer.
> Revisiting it teaches you the pattern.

### Chapter 4: CodeByte
So I built **CodeByte**: a place to keep notes on every problem I solve, revise them by pattern and test myself with my own timed contests.

---

## 🔁 The Idea

```mermaid
flowchart LR
    A[Solve a problem] --> B[Save notes and code]
    B --> C[Revise by pattern]
    C --> D[Take a timed contest]
    D --> E[Mark solved or unsolved]
    E --> F[Weak problems come back]
    F --> C
```

---

## ✨ Features

*Click a feature to open it.*

<details>
<summary><b>📝 Save every problem</b></summary>

<br>

- Problem name and link, from any platform
- Difficulty: Easy, Medium or Hard
- One or more algorithm tags, such as two pointers, graph or dynamic programming
- Notes in Markdown, to explain the approach in your own words
- Solution code and language
- Time and space complexity
- Up to 5 images (2 MB each) for diagrams and dry runs

</details>

<details>
<summary><b>🔍 Find and revise</b></summary>

<br>

- Search by name
- Filter by difficulty or tag
- Sort by date solved
- Open a problem to see your notes, highlighted code, images and complexity together
- Edit or delete it at any time

</details>

<details>
<summary><b>✨ Smart Pick contest</b></summary>

<br>

Choose 2, 3 or 4 questions, and CodeByte picks the ones that most need revision.

</details>

<details>
<summary><b>✅ Manual Pick contest</b></summary>

<br>

Choose 2 to 4 of your saved problems yourself. Your selection stays while you search, filter and change pages.

</details>

<details>
<summary><b>⏱️ Live contest</b></summary>

<br>

- A countdown based on difficulty: Easy 15 min, Medium 25 min, Hard 40 min
- The timer survives a page refresh
- Notes, code and tags stay hidden on the contest screen
- Mark each question Solved or Unsolved
- Unmarked questions count as unsolved when the contest ends

</details>

<details>
<summary><b>📊 Results and history</b></summary>

<br>

- Questions solved, time used and success rate
- A quick link back to your notes for each question
- Every past contest in one list
- Resume an unfinished contest

</details>

---

## 🧠 How Smart Pick Thinks

No black box, just a score. **A higher score means the problem needs revision more.**

| Signal | Points |
|---|---|
| Days since you last attempted it | Up to 50 (maximum at 60 days) |
| You didn’t solve it last time | 30 |
| Rarely attempted in contests | 20 ÷ (1 + attempts) |

| Contest size | Easy | Medium | Hard |
|---|---|---|---|
| 2 questions | 1 | 1 | 0 |
| 3 questions | 1 | 1 | 1 |
| 4 questions | 1 | 2 | 1 |

It chooses randomly among the top three in each difficulty, avoids recently attempted problems when it can, and borrows from another difficulty if one runs out.

<details>
<summary><b>Try it: which problem needs revision more?</b></summary>

<br>

- **Problem A:** last attempted 30 days ago, unsolved, 1 attempt
- **Problem B:** solved 3 days ago, never attempted in a contest

**Answer:** A scores about **65** and B about **23**, so A comes first.

</details>

---

## 💡 What You Gain

### From this → to this

| Without a system | With CodeByte |
|---|---|
| Picking problems at random | Organising practice by pattern |
| “I’ve solved this, but how?” | Your own explanation, a search away |
| Solutions scattered across platforms | One library for all of them |
| Revising only what feels comfortable | Weak and forgotten problems come back |
| First time feeling time pressure is in a real contest | Rehearsing it whenever you like |

### The benefits

- 🧠 **Sharper pattern recognition:** seeing related problems together helps you spot what they share.
- 📌 **Better retention:** revisiting problems over time fights forgetting.
- ⚡ **Faster revision:** code, notes and complexity sit on one page.
- 🎯 **Focused practice:** less time deciding what to revise, more time revising.
- 💪 **Contest confidence:** get used to working against the clock.
- 📈 **Visible progress:** your contest history shows how you’re doing over time.
- 💼 **Interview preparation:** writing out your approach is good practice for explaining it aloud.

### Who is it for?

Students preparing for placements, developers getting ready for interviews and anyone who has practised for months but still feels stuck in contests.

> Contest results are self-reported. CodeByte can’t verify submissions on other platforms, so it works best when you’re honest with yourself.

---

## 🛠 Tech Stack

| Layer | Tools |
|---|---|
| Frontend | React, Vite, Tailwind CSS, React Router, Axios, React Icons |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Image storage | Cloudinary |

---

## 🚀 Run It Locally

You need Node.js, a MongoDB database and a Cloudinary account.

```bash
git clone <your-repository-url>
cd <project-folder>

# Backend
cd backend
npm install
npm run dev

# Frontend, in a second terminal
cd frontend
npm install
npm run dev
```

Create a `.env` file in the backend folder:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Then open `http://localhost:5173`.

---

## 🗺 What’s Next

- [ ] Spaced-repetition reminders
- [ ] Progress and weak-topic analytics
- [ ] Share contests with friends

---

<div align="center">

**If you’ve ever thought “I’ve solved this before, but how?”, CodeByte is for you.**

⭐ Star the repository if it helps you.

</div>
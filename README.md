# Digital Food Ordering System 🍔

A full-stack food ordering web application with **AI Smart Picks** — an explainable recommendation engine that suggests dishes based on your mood, budget, and veg preference, with reasons for every pick.

## ✨ Features
- Browse food categories: Indian, Chinese, Italian, Korean, Malaysian, desserts, juices, family packs
- **AI Smart Picks** (`ai-picks.html`): tell it your mood (spicy / mild / sweet / light / family), budget, and veg preference — it ranks dishes with a match score and reasons
- Cart management with add / update / delete (REST APIs)
- Order placement with inventory availability checking
- Admin page to view orders and mark them ready
- Login page and responsive HTML/CSS/JavaScript frontend

## 🛠️ Tech stack
- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js, REST APIs
- **Database:** SQLite (cart, inventory, orders tables)
- **AI feature:** Explainable scoring-based recommendation engine (`lib/recommendation.js`)

## 🤖 How the AI recommendation works
Each dish is scored out of 100:
| Factor | Weight |
|---|---|
| Dish rating | 35 |
| Budget fit | 25 |
| Mood / taste match (spice level, tags, category) | 25 |
| Popularity + value | 15 |

API example:
```
GET /api/recommendations?mood=spicy&budget=300&vegOnly=false
```

## 🚀 Getting started
```bash
git clone https://github.com/Tamil2804/Digital-Ordering-System.git
cd Digital-Ordering-System
npm install
cp .env.example .env   # fill in your own values
npm start
# Open http://localhost:3000  (AI picks: http://localhost:3000/ai-picks.html)
```

## 📂 Project structure
```
├── server.js          # Express server + REST APIs + AI route
├── lib/
│   └── recommendation.js   # AI Smart Picks scoring engine
├── data/
│   └── menu.json      # Dish catalogue with tags, price, rating
├── ai-picks.html      # AI recommendation UI
├── cart.js            # Cart logic
├── *.html             # Category, login, admin pages
└── images/            # Food images
```

## 📚 What I learned
- Building REST APIs with Express and SQLite
- Cart, inventory, and order workflows end to end
- Designing an explainable recommendation system
- Keeping secrets in environment variables, never in code

## 👤 Author
**Tamilarasan G** — Associate Software Engineer | AI/ML • Python • Java • Node.js
LinkedIn: https://www.linkedin.com/in/tamilarasan-g-07516935b · GitHub: https://github.com/Tamil2804

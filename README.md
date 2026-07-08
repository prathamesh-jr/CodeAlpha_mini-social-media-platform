# 🚀 SleekSocial - Mini Social Media Platform

SleekSocial is a modern, lightweight, full-stack mini social media web application. It features a responsive, glassmorphic dark-mode user interface that connects dynamically to an Express/Node.js backend powered by a MongoDB database. Users can seamlessly create profiles, publish real-time text posts, like content, comment on threads, and follow fellow creators.

---

## ✨ Features

- **User Identity Management:** Create and instantly switch profiles with customizable avatars and bios.
- **Dynamic Content Feed:** Create text posts that automatically populate a globally shared, chronologically sorted feed stream.
- **Interactive Engagement Engine:** Fully integrated real-time post liking system with immediate view updates.
- **Nested Sub-Commenting:** Threaded comments tied directly to individual posts.
- **Social Graph Network:** Self-referencing Follow/Unfollow toggle workflow to discover and track creators.

---

## 🛠️ Tech Stack

### Frontend
- **HTML5:** Semantic architecture layout.
- **CSS3:** Custom properties/variables, flexbox, CSS Grid layouts, glassmorphic card stylings, and fade-in animations.
- **JavaScript (Vanilla JS):** Modern ES6+ syntax handling state rendering, event delegation, and asynchronous REST communication (`Fetch API`).

### Backend
- **Node.js & Express.js:** Fast, robust server application engine handling standard RESTful API routes.
- **MongoDB & Mongoose:** Scalable NoSQL database utilizing document referencing relationships (`ref`) to smoothly stitch together posts, creators, and comment trees.
- **Dotenv & CORS:** Secure environment variable isolation and cross-origin standard allowance policies.

---

## ⚙️ Local Installation & Setup

Follow these quick instructions to get the platform up and running on your local desktop machine:

### 1. Prerequisites
Ensure you have the following installed locally:
- [Node.js](https://nodejs.org/) (v16+ recommended)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) (running locally on port `27017`)

### 2. Clone and Navigate
```bash
git clone [https://github.com/YOUR_USERNAME/mini-social-media-platform.git](https://github.com/YOUR_USERNAME/mini-social-media-platform.git)
cd mini-social-media-platform

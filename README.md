# 🧠 Simple AI Quiz Generator

A full-stack web application that uses **Artificial Intelligence** to generate quizzes dynamically based on user input.  
Enter a topic, and the app instantly creates quiz questions and answers using AI.  
This project demonstrates the integration of **Grok API** with a **modern frontend + backend stack**.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technical Architecture](#technical-architecture)
- [System Flow](#system-flow)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Example Prompt](#example-prompt)
- [Future Enhancements](#future-enhancements)
- [License](#license)
- [Author](#author)

---

## 🔍 Overview

The **Simple AI Quiz Generator** is designed to help users quickly generate quizzes on any topic using AI.  
It can be used for:
- Learning new subjects  
- Testing topic understanding  
- Creating educational or fun quizzes  

The app takes a **user-provided topic**, sends it to an AI model, and returns structured quiz data (questions, options, and answers).

---

## ✨ Features

✅ Generate AI-based quizzes in seconds  
✅ Custom topic input  
✅ Multiple-choice question generation  
✅ Real-time API communication  
✅ Responsive and simple UI  
✅ Lightweight and modular code  

---

## 🏗 Technical Architecture

                    ┌───────────────────────────────┐
                    │         FRONTEND (UI)         │
                    │  React + Tailwind CSS / Vite   │
                    │   • Input topic                │
                    │   • Display questions          │
                    └──────────────┬────────────────┘
                                   │
                       HTTP Request (POST /generate)
                                   │
                    ┌──────────────┴────────────────┐
                    │         BACKEND (API)         │
                    │   Node.js + Express Server     │
                    │   • Handles API routes         │
                    │   • Calls OpenAI API           │
                    │   • Returns formatted quiz     │
                    └──────────────┬────────────────┘
                                   │
                          Grok / LLM API
                                   │
                       Generates Quiz (JSON)
                                   │
                    ┌──────────────┴────────────────┐
                    │          FRONTEND UI          │
                    │ Displays quiz + evaluates user│
                    └───────────────────────────────┘

---

## 🔄 System Flow

1. **User enters a topic** (e.g., “Java Basics” or “History of India”)  
2. Frontend sends topic → backend `/generate-quiz` endpoint  
3. Backend creates a structured prompt for the AI model  
4. AI model (e.g., OpenAI GPT) returns a quiz (questions + answers)  
5. Backend reformats and sends the quiz JSON to frontend  
6. Frontend displays questions and handles user interaction  
7. User answers quiz → results displayed  

---

## 🧰 Tech Stack

| Layer        | Technology Used |
|---------------|-----------------|
| **Frontend**  | React.js, Vite, Tailwind CSS |
| **Backend**   | Node.js, Express.js |
| **AI Model**  | Grok API |
| **API Calls** | Axios / Fetch |
| **Styling**   | Tailwind CSS |
| **Version Control** | Git + GitHub |

---

## 📂 Project Structure

Simple-Ai-Quiz-Generator/
│
├── frontend/
│ ├── src/
│ │ ├── components/
│ │ ├── App.jsx
│ │ ├── main.jsx
│ ├── package.json
│ └── vite.config.js
│
├── backend/
│ ├── server.js / app.js
│ ├── routes/
│ │ └── quizRoutes.js
│ ├── controllers/
│ │ └── quizController.js
│ ├── package.json
│ ├── .env
│
└── README.md

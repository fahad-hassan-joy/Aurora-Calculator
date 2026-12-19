# 🖩 Aurora Calculator

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

A browser-based calculator web application crafted with **HTML**, **CSS**, and **JavaScript**, organized into clean, modular files for structure, styling, and interactive calculation logic.

🔗 **Live Demo:** [Aurora Calculator](https://fahad-hassan-joy.github.io/Aurora-Calculator/)

## ✨ Key Features

- **🎨 Clean Browser Interface:** Styled with `style.css` and structured around `index.html` for clear layout hierarchy and visual polish
- **⚡ Interactive Calculation Logic:** Client-side calculation and state handling powered by `script.js` directly in the browser
- **📦 Lightweight & Self-Contained:** Compact file footprint with no heavy external framework dependencies or complex build pipeline required
- **🗂️ Organized Codebase:** Clear separation between markup (`index.html`), presentation (`style.css`), and behavior (`script.js`) for easy maintenance and extension
## 📸 Screenshots

![Aurora Calculator Screenshot 1](<Screenshot of Aurora Calculator.png>)
![Aurora Calculator Screenshot 2](<Screenshot of Aurora Calculator(2).png>)
![Aurora Calculator Screenshot 3](<Screenshot of Aurora Calculator(3).png>)
![Aurora Calculator Screenshot 4](<Screenshot of Aurora Calculator(4).png>)
![Aurora Calculator Screenshot 5](<Screenshot of Aurora Calculator(5).png>)


## 🛠️ Tech Stack

| Layer | Technology | Role in Project |
| :--- | :--- | :--- |
| **🏗️ Structure** | HTML5 (`index.html`) | Defines the calculator layout, display, and control elements |
| **🎨 Styling & Motion** | CSS3 (`style.css`) | Controls visual theme, spacing, responsiveness, and UI transitions |
| **⚙️ Client Logic** | Vanilla JavaScript (`script.js`) | Handles input events, expression/calculation rules, and display updates |

## 🚀 Quick Start

1. **Try it online:** Open the [live demo link](https://fahad-hassan-joy.github.io/Aurora-Calculator/) in your browser
2. **Run locally:** Download or clone the `calculator/` folder and open `index.html` directly in any modern browser
## 🏗️ Working Architecture

Aurora Calculator follows a lightweight, client-side **MVC-style separation** (Structure, Styling, Logic) with zero backend dependency:

1. **UI Layer (`index.html`):** Renders the calculator layout, display screen, and interactive button grid.
2. **Presentation Layer (`style.css`):** Handles visual styling, responsive layout, color theme, and button/screen transitions.
3. **Logic Layer (`script.js`):**
   - **Input Handling:** Captures button clicks and updates the current input state.
   - **State & Expression Engine:** Validates inputs, builds expressions, and manages operations (e.g., clear, delete, operators, equals).
   - **Calculation & Display Update:** Evaluates the expression and reflects the result back to the display screen in real time.
### 🔄 Data Flow

```text
User Action (Click)
       │
       ▼
  index.html (UI)
       │
       ▼
  script.js (Event Listener & Input Validation)
       │
       ▼
  State / Calculation Engine
       │
       ▼
  Display Screen Update (DOM)
       │
       ▼
  style.css (Visual Feedback & Transitions)
```
## 📂 Project Structure

```text
calculator/
├── index.html   # Page markup and calculator layout
├── style.css    # Visual styling, layout rules, and transitions
├── script.js    # Calculator functionality and interactive behavior
└── README.md    # Project overview and usage documentation
```

## 💡 Notes & Future Improvements

- **Browser-First Architecture:** Runs completely on the client side via standard web technologies (`HTML`, `CSS`, and `JS`)
- **Potential Enhancements:** Keyboard shortcuts, calculation history log, scientific/extra math functions, and theme customization options

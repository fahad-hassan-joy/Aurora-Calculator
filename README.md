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

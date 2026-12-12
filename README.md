# Airs (AIR Script)

![Release](https://shields.io)
![Language](https://shields.io)
![Platform](https://shields.io)

**Airs** is a simple, clean programming language built for rapid app and 2D game development—combining Python-like readability with built-in UI components, frame-rate management, and real-time game effects.

> [!TIP]
> **One-Click Setup:** Download the latest installer from [**Releases**](https://github.com) to automatically install Airs and add it to your Windows `PATH`.

---

## Quick Start

1. Download and run the installer from [GitHub Releases](https://github.com).
2. Create a file named `hello.airs`:
   ```airs
   // Simple greeting in Airs
   ask("What is your name? ", userName)
   Write("Welcome to Airs, " + userName)
   ```
3. Run it from Command Prompt or PowerShell:
   ```cmd
   airs hello.airs
   ```

---

## Core Language Syntax

### Variables, I/O & Comments

| Feature | Airs Syntax | Example |
| :--- | :--- | :--- |
| **Comments** | `// comment` | `// Initialize player health` |
| **Variables** | `var name = value` or `name = value` | `var score = 0` or `lives = 3` |
| **Output** | `Write(str)` | `Write("Game Over!")` |
| **Input** | `ask(str, var)` | `ask("Enter level: ", level)` |

### Control Flow & Functions

```airs
// Conditionals
if (score > 100) {
    Write("High Score!")
} else if (score == 100) {
    Write("Exact 100!")
} else {
    Write("Keep trying!")
}

// Repeat Loop (runs exact number of times)
loop 5 {
    Write("Spawning enemy...")
}

// Conditional Loop
While (lives > 0) {
    // Game logic
}

// Functions
Function GreetPlayer(name) {
    Write("Hello, " + name)
}
```

---

## Graphics, UI & Game Development (`Render` Library)

Import the `Render` library to create windows, UI widgets, and real-time particle or camera effects.

> [!IMPORTANT]
> Always call `SetMaxFps(int)` before entering the `While(!CloseCommand)` loop, and place real-time effects (`SpawnParticle`, `CameraShake`) inside the loop.

### Complete Game & UI Example

```airs
LoadLibrary(Render)

// 1. Initialize Display
Screen = SetDisplay()
Screen.Title = "Airs Game Demo"
Screen.Size = (800, 600)
Screen.BgColour = RGB(25, 25, 35)

// 2. Lock Frame Rate (Required before While loop)
SetMaxFps(60)

// 3. Create UI Components
TitleLabel = DrawLabel()
TitleLabel.Text = "Click the button for effects!"
TitleLabel.Position = (250, 150)
TitleLabel.Size = (300, 40)
TitleLabel.Font = arial, 18
TitleLabel.BgColour = RGB(25, 25, 35)

ActionBtn = DrawButton()
ActionBtn.Text = "Trigger Effect"
ActionBtn.Position = (300, 250)
ActionBtn.Size = (200, 50)
ActionBtn.Font = arial, 16
ActionBtn.BgColour = RGB(0, 120, 215)

// 4. Register Click Events
If (MouseClicked(ActionBtn)) {
    Write("Button Clicked!")
}

// 5. Main Window & Render Loop
While(!CloseCommand) {
    dt = GetDelta()
    fps = GetFps()

    // Real-time game effects
    SpawnParticle(400, 300, 6, RGB(255, 180, 0))
    CameraShake(2, 2)
}
```

### `Render` Library Reference

<details>
<summary>Click to expand full UI, Timing & Effects API</summary>

#### UI Components
All UI widgets (`DrawButton()`, `DrawSlider()`, `DrawFrame()`, `DrawLabel()`) support:
* `.Text` — Display string
* `.Position` — `(x, y)` coordinates
* `.Size` — `(width, height)` dimensions
* `.Font` — `fontName, size` (e.g., `arial, 16`)
* `.BgColour` — `RGB(r, g, b)` color value

#### Timing & Performance
* `SetMaxFps(int)` — Caps frame rate before `While(!CloseCommand)`
* `GetFps()` — Returns current frames per second
* `GetDelta()` — Returns delta time (`dt`) between frames

#### Effects (Inside `While(!CloseCommand)`)
* `SpawnParticle(x, y, size, RGB(r, g, b))` — Spawns particles at `(x, y)`
* `CameraShake(x, y)` — Shakes the viewport camera

</details>

---

## Documentation & Links

* **Official Website:** [airs-official.github.io](https://airs-official.github.io)
* **Examples:** Check the [`Examples/`](./Examples) folder for runnable `.airs` scripts.
* **Web Docs:** Open [`docs.html`](./docs.html) for interactive documentation.
* 

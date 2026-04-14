

# dedx — Technical Specification (v0.1)

## 1. Overview

dedx is a React-based desktop application framework that renders UI using a GPU engine instead of a browser or WebView.

It enables developers to build desktop applications using JSX while maintaining a lightweight runtime, fast startup, and minimal overhead.

---

## 2. Core Principles

* No Electron or browser dependency
* No WebView usage
* GPU-first rendering
* React-like developer experience
* Minimal runtime overhead
* Clear separation of concerns

---

## 3. Goals (v0.1)

### Required Features

* JSX → desktop UI rendering
* Native window creation
* Basic components: View, Text, Button
* Click event handling
* State management via useState
* CLI (create, dev, build)

### Optional Features

* Hot reload
* Basic layout system (vertical stacking)
* Minimal native APIs

---

## 4. Architecture

### High-Level Pipeline

```
React (JSX)
   ↓
Custom Renderer (react-reconciler)
   ↓
Intermediate Representation (IR)
   ↓
Bridge (IPC)
   ↓
Rust Runtime
   ↓
GPU Renderer (wgpu)
   ↓
Window System (winit)
```

---

## 5. React Layer

### Entry API

```js
import { render, View, Text, Button } from "dedx"

render(<App />)
```

### Supported (v0.1)

* Function components
* useState
* Basic event handling

### Not Supported (v0.1)

* useEffect
* Context API
* Suspense
* Concurrent features

---

## 6. Component Model

| Component | Description       |
| --------- | ----------------- |
| View      | Container         |
| Text      | Text rendering    |
| Button    | Clickable element |

---

## 7. Intermediate Representation (IR)

### Schema

```ts
type Node = {
  id: string
  type: "view" | "text" | "button"
  props: {
    text?: string
    onClick?: string
    style?: {
      width?: number
      height?: number
      background?: string
      color?: string
    }
  }
  children: Node[]
}
```

### Rules

* Must be serializable JSON
* No functions allowed
* Event handlers referenced via IDs
* Tree structure only

---

## 8. Bridge Protocol (IPC)

### Transport

* stdin / stdout (v0.1)

---

### Render Message

```json
{
  "type": "render",
  "payload": {
    "root": Node
  }
}
```

---

### Event Message

```json
{
  "type": "event",
  "payload": {
    "nodeId": "string",
    "event": "click"
  }
}
```

---

## 9. Rust Runtime

### Responsibilities

* Window management
* GPU rendering
* Input handling
* IR parsing
* Event dispatch

---

### Structure

```
runtime/
├── main.rs
├── app.rs
├── bridge.rs
├── ir.rs
├── layout.rs
├── input.rs
├── renderer/
│   ├── mod.rs
│   ├── shapes.rs
│   ├── text.rs
```

---

## 10. Rendering Engine

### Tech Stack

* wgpu
* winit

---

### Responsibilities

* Draw rectangles
* Draw text
* Handle interactive regions
* Manage frame loop

---

### Render Loop

```rust
loop {
  handle_events();
  update_state();
  render_frame();
}
```

---

## 11. Layout System (v0.1)

### Features

* Vertical stacking
* Fixed dimensions
* Gap
* Basic padding

---

### Algorithm

```rust
y_offset += element.height + gap;
```

---

## 12. Event System

### Flow

```
User Click
   ↓
Rust Input System
   ↓
Hit Testing
   ↓
Event Dispatch (Node ID)
   ↓
Bridge to JS
   ↓
React Handler
   ↓
State Update
   ↓
New IR
   ↓
Re-render
```

---

## 13. CLI

### Commands

```
dedx create <app-name>
dedx dev
dedx build
```

---

### Responsibilities

| Command | Description         |
| ------- | ------------------- |
| create  | Scaffold project    |
| dev     | Run dev environment |
| build   | Generate executable |

---

## 14. Project Structure

```
my-app/
├── src/
│   └── App.jsx
├── package.json
├── dedx.config.js
```

---

## 15. Build System

### Tool

* esbuild

---

### Steps

1. Bundle JS
2. Attach runtime
3. Generate .exe

---

## 16. Data Flow

### Initial Render

```
JSX → React → IR → Rust → GPU → Screen
```

---

### Update Flow

```
Event → Rust → JS → setState
     → New IR → Rust → Render
```

---

## 17. Testing Strategy

### Unit

* IR parsing
* Layout logic
* Event mapping

---

### Integration

* JSX rendering
* Event handling
* State updates

---

### Manual

* App launches
* UI renders correctly
* Interactions stable
* No crashes

---

## 18. Performance Targets

* Startup < 1s
* Response < 16ms
* Low memory usage

---

## 19. Limitations (v0.1)

* Windows-only
* Minimal layout system
* Limited components
* No animation system
* No plugins

---

## 20. Roadmap

### v0.2

* Flexbox layout
* Better text rendering
* Devtools

---

### v0.3

* Native APIs
* Plugin system
* Improved events

---

### v1.0

* Cross-platform
* Performance optimizations
* Stable API

---

## 21. Development Philosophy

* Build minimal but complete systems
* Prioritize working pipelines
* Keep APIs small
* Focus on developer experience
* Maintain modular architecture

---

## 22. Success Criteria

* App can be created in <5 minutes
* JSX renders in native window
* Click updates UI
* Build produces working executable

---
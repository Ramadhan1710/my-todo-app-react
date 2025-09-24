# 📊 Architecture Diagrams - Todo Application

## 🏗️ **Layer Architecture Overview**

```
┌─────────────────────────────────────────────────────────────┐
│                    🎨 PRESENTATION LAYER                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │  TodoPage   │  │ TodoInput   │  │   TodoList/Item     │ │
│  │   (Page)    │  │(Component)  │  │   (Components)      │ │
│  └─────────────┘  └─────────────┘  └─────────────────────┘ │
│           │               │                    │           │
│           └───────────────┼────────────────────┘           │
└───────────────────────────┼────────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────────┐
│                   🔧 APPLICATION LAYER                     │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                  useTodos Hook                          │ │
│  │  • State Management (todos, loading, error)            │ │
│  │  • Use Case Orchestration                              │ │
│  │  • Performance Optimization (useMemo)                  │ │
│  │  • Error Handling & Loading States                     │ │
│  └─────────────────────────────────────────────────────────┘ │
│           │                              │                  │
│           │                              │                  │
└───────────┼──────────────────────────────┼──────────────────┘
            │                              │
┌───────────▼──────────────────────────────▼──────────────────┐
│                    🎯 DOMAIN LAYER                          │
│  ┌─────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │    Todo     │  │  TodoUseCases   │  │ TodoRepository  │ │
│  │  (Entity)   │  │ (Business Logic)│  │  (Interface)    │ │
│  └─────────────┘  └─────────────────┘  └─────────────────┘ │
│                              │                  ▲           │
└──────────────────────────────┼──────────────────┼───────────┘
                               │                  │
┌──────────────────────────────▼──────────────────┼───────────┐
│                 🏗️ INFRASTRUCTURE LAYER         │           │
│  ┌─────────────────────────┐  ┌─────────────────▼─────────┐ │
│  │  LocalStorageService    │  │  TodoRepositoryImpl       │ │
│  │  (Storage Wrapper)      │  │  (Concrete Implementation)│ │
│  └─────────────────────────┘  └───────────────────────────┘ │
│              │                              │               │
│              └──────────────────────────────┘               │
└─────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────▼─────────┐
                    │   Browser APIs    │
                    │   localStorage    │
                    └───────────────────┘
```

---

## 🔄 **Data Flow Diagram**

### **User Action: Add New Todo**

```
👤 User                    🎨 Presentation              🔧 Application
┌─────┐                    ┌──────────────┐            ┌───────────────┐
│Click│ ────────────────▶  │   TodoInput  │ ────────▶  │  useTodos     │
│ "+" │                    │              │            │  .addTodo()   │
└─────┘                    └──────────────┘            └───────────────┘
                                                                │
                                                                ▼
🎯 Domain                                               🏗️ Infrastructure
┌────────────────────────┐                           ┌─────────────────┐
│     TodoUseCases       │ ◀─────────────────────────│TodoRepositoryImpl│
│   .createTodo()        │                           │   .save()       │
├────────────────────────┤                           └─────────────────┘
│  1. Validate data      │                                     │
│  2. TodoFactory.create │                                     ▼
│  3. Call repository    │                           ┌─────────────────┐
└────────────────────────┘                           │ LocalStorage    │
                │                                    │   setItem()     │
                ▼                                    └─────────────────┘
┌────────────────────────┐                                     │
│      Todo Entity       │                                     │
│  • id: generated       │ ──────────────────────────────────────┘
│  • text: validated     │            (saved)
│  • priority: default   │
│  • timestamps: set     │
└────────────────────────┘
                │
                │ (return new todo)
                ▼
🔧 Application                      🎨 Presentation
┌───────────────┐                  ┌──────────────┐
│  useTodos     │ ──────────────▶   │  TodoList    │
│ setTodos([    │                  │ (re-render   │
│  ...prev,     │                  │  with new    │
│  newTodo      │                  │   todo)      │
│ ])            │                  └──────────────┘
└───────────────┘
```

---

## 🎯 **Component Dependency Graph**

```
App.tsx
  │
  └── TodoPage
      ├── TodoInput ──────┐
      ├── TodoFilter      │
      ├── TodoList ───────┼──── useTodos() Hook
      │   └── TodoItem ───┤      │
      │       ├── PriorityBadge  │
      │       └── PrioritySelector
      └── TodoStats ──────┘
                          │
              ┌───────────┴────────────┐
              │                        │
        Domain Layer              Infrastructure
      ┌─────────────────┐         ┌─────────────────┐
      │   TodoUseCases  │ ──────▶ │TodoRepositoryImpl│
      │   TodoFactory   │         │LocalStorageService│
      │   TodoValidator │         └─────────────────┘
      └─────────────────┘
```

---

## 🔧 **Service Dependency Injection**

```
useTodos Hook (Application Layer)
      │
      ├─ useMemo(() => {
      │    const storageService = new LocalStorageService<Todo[]>();
      │    const todoRepository = new TodoRepositoryImpl(storageService);
      │    return new TodoUseCases(todoRepository);
      │  }, []);
      │
      └─ Creates service chain:
      
LocalStorageService ──▶ TodoRepositoryImpl ──▶ TodoUseCases
     (Storage)             (Repository)          (Business Logic)
         │                      │                      │
         └── implements ────────┼── implements ────────┘
            StorageService      │     TodoRepository
                               │
                         Domain Interface
```

---

## 📊 **State Management Flow**

```
┌─────────────────────────────────────────────────────────────┐
│                     React Component State                   │
├─────────────────────────────────────────────────────────────┤
│  useState:                                                  │
│  • todos: Todo[]                    ┌─────────────────────┐ │
│  • loading: boolean                 │                     │ │
│  • error: string | null             │   useMemo Cache:    │ │
│  • activeFilter: TodoFilter         │                     │ │
│                                     │  • todoUseCases     │ │
│  Computed State (useMemo):          │  • filteredTodos    │ │
│  • filteredTodos                    │  • stats            │ │
│  • stats                            │  • filterCounts     │ │
│  • filterCounts                     │                     │ │
│                                     └─────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
               │                              ▲
               │ User Actions                 │ State Updates
               ▼                              │
┌─────────────────────────────────────────────────────────────┐
│                    Action Handlers                          │
├─────────────────────────────────────────────────────────────┤
│  • addTodo(data)           • removeTodo(id)                 │
│  • toggleTodo(id)          • updateTodoText(id, text)       │
│  • updateTodoPriority(id)  • setFilter(filter)              │
└─────────────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────┐
│                 Business Layer (Domain)                     │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 **Error Handling Architecture**

```
🎨 Presentation Layer
┌─────────────────┐    ┌─────────────────┐
│  Error Display  │    │ Loading Spinner │
│  • User-friendly│    │ • Visual feedback│ 
│  • Retry button │    │ • Progress states│
└─────────────────┘    └─────────────────┘
          ▲                       ▲
          │ Error                 │ Loading
          │ Messages              │ States  
          │                       │
🔧 Application Layer
┌─────────────────────────────────────────┐
│           useTodos Hook                 │
│  ┌─────────────────────────────────────┐│
│  │     try-catch blocks                ││
│  │  • setLoading(true/false)           ││
│  │  • setError(user-message)           ││
│  │  • console.error(technical-details) ││
│  └─────────────────────────────────────┘│
└─────────────────────────────────────────┘
          │                       
          ▼                       
🎯 Domain Layer
┌─────────────────────────────────────────┐
│        Business Validations             │
│  • TodoValidator.isValidText()          │
│  • throw new Error('business-rule')     │
└─────────────────────────────────────────┘
          │                       
          ▼                       
🏗️ Infrastructure Layer  
┌─────────────────────────────────────────┐
│       Technical Error Handling         │
│  • localStorage quota exceeded         │
│  • JSON parse errors                   │  
│  • Network failures (future API)       │
└─────────────────────────────────────────┘
```

---

## 🚀 **Performance Optimization Strategy**

```
🎯 Memoization Layers
┌─────────────────────────────────────────────────────────┐
│                Component Level                          │
│  ┌─────────────────┐  ┌─────────────────────────────┐   │
│  │   useMemo for   │  │     useMemo for             │   │
│  │ Service Creation│  │  Computed Values            │   │
│  │                 │  │  • filteredTodos            │   │
│  │ todoUseCases ───┼──┤  • stats                    │   │
│  │   (once)        │  │  • filterCounts             │   │
│  └─────────────────┘  └─────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│                 Repository Level                        │
│  ┌─────────────────────────────────────────────────────┐ │
│  │            Data Migration Cache                     │ │
│  │  • Legacy data transformation                       │ │
│  │  • Date object parsing                              │ │
│  │  • Priority field defaults                          │ │
│  └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│                  Browser Level                          │
│  ┌─────────────────────────────────────────────────────┐ │
│  │              localStorage Cache                     │ │
│  │  • Persistent data storage                          │ │
│  │  • JSON serialization                               │ │
│  │  • Error recovery                                   │ │
│  └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

---

## 🧪 **Testing Architecture**

```
🧪 Testing Pyramid
┌─────────────────────────────────────────────────────────┐
│                    E2E Tests                            │
│  ┌─────────────────────────────────────────────────────┐ │
│  │        User Journey Testing                         │ │
│  │  • Add todo → Filter → Complete → Delete            │ │
│  │  • Priority workflow                                │ │  
│  │  • Data persistence across sessions                 │ │
│  └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────┐
│                Integration Tests                        │
│  ┌─────────────────────────────────────────────────────┐ │
│  │         Component + Hook Testing                    │ │
│  │  • useTodos hook with mocked repository             │ │
│  │  • TodoPage with real interactions                  │ │
│  │  • Repository with mocked storage                   │ │
│  └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────┐
│                    Unit Tests                           │
│  ┌─────────────────────────────────────────────────────┐ │
│  │          Pure Logic Testing                         │ │
│  │  • TodoFactory.create()                             │ │
│  │  • TodoValidator.isValidText()                      │ │
│  │  • TodoUseCases methods                             │ │
│  │  • Priority configurations                          │ │
│  └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

---

## 📈 **Scalability Roadmap**

```
Current Architecture ──────▶ Future Extensions

🎯 Domain Extensions:
Todo Entity ────────▶ • DueDate field
                     • Category/Tag system  
                     • Subtasks hierarchy
                     • User ownership

TodoUseCases ───────▶ • Recurring tasks
                     • Batch operations
                     • Archive/restore
                     • Search & indexing

🏗️ Infrastructure Extensions:  
LocalStorage ───────▶ • REST API adapter
                     • GraphQL adapter
                     • Offline-first sync
                     • Real-time updates

🔧 Application Extensions:
useTodos Hook ──────▶ • Multi-user state
                     • Undo/redo system
                     • Optimistic updates
                     • Background sync

🎨 Presentation Extensions:
React Components ───▶ • Mobile responsive
                     • PWA capabilities
                     • Dark mode theme
                     • Accessibility (a11y)
```

Dokumentasi arsitektur ini memberikan gambaran lengkap tentang bagaimana aplikasi todo ini distrukturkan dan alasan di balik setiap keputusan desain. Architecture ini proven scalable dan maintainable untuk development jangka panjang! 🚀
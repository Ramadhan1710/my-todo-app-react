# 🏗️ Architecture Documentation - Todo Application

## 📋 **Ringkasan Arsitektur**

Aplikasi todo ini menggunakan **Clean Architecture** pattern yang diadaptasi untuk React/TypeScript application. Arsitektur ini memisahkan concerns ke dalam layer-layer yang terorganisir dengan baik, mengikuti prinsip **Dependency Inversion** dan **Single Responsibility**.

---

## 🎯 **Core Principles**

### **1. Dependency Direction (Aturan Dependency)**
```
Outer Layers → Inner Layers
Infrastructure → Application → Domain
Presentation → Application → Domain
```

### **2. Layer Independence**
- **Domain Layer**: Tidak bergantung pada layer lain (pure business logic)
- **Application Layer**: Hanya bergantung pada Domain
- **Infrastructure Layer**: Implements interfaces dari Domain
- **Presentation Layer**: Hanya bergantung pada Application

### **3. Business Logic Centralization**
- Semua business rules berada di Domain layer
- UI dan teknologi external tidak mempengaruhi business logic
- Easy testing dan technology migration

---

## 📁 **Struktur Folder Detail**

```
src/
├── 🎯 domain/                 # BUSINESS CORE LAYER
│   ├── entities/              # Business entities & factories
│   │   └── Todo.ts           # Core todo entity + validation
│   ├── repositories/          # Abstract repository interfaces  
│   │   └── TodoRepository.ts # Repository contract
│   └── usecases/             # Business use cases
│       └── TodoUseCases.ts   # Core business operations
│
├── 🔧 application/           # APPLICATION LAYER
│   └── hooks/                # React hooks orchestrating use cases
│       └── useTodos.ts       # Main todo management hook
│
├── 🏗️ infrastructure/        # INFRASTRUCTURE LAYER  
│   ├── repositories/         # Concrete repository implementations
│   │   └── TodoRepositoryImpl.ts # localStorage implementation
│   └── storage/              # External storage services
│       └── LocalStorageService.ts # Browser localStorage wrapper
│
├── 🎨 presentation/          # PRESENTATION LAYER
│   ├── components/           # React UI components
│   │   ├── TodoInput/        # Input component for adding todos
│   │   ├── TodoItem/         # Individual todo item display
│   │   ├── TodoList/         # List of todos with interactions
│   │   ├── TodoFilter/       # Filter controls (all/active/completed)
│   │   ├── Priority/         # Priority-related components
│   │   │   ├── PriorityBadge.tsx     # Visual priority indicator
│   │   │   └── PrioritySelector.tsx  # Priority selection dropdown
│   │   └── shared/           # Reusable UI components
│   └── pages/                # Page-level components
│       └── TodoPage.tsx      # Main todo application page
│
└── 🔗 shared/               # CROSS-CUTTING CONCERNS
    └── types/               # Shared type definitions
        ├── index.ts         # Common types (TodoFilter, etc)
        └── priority.ts      # Priority-related types & config
```

---

## 🎯 **Layer-by-Layer Breakdown**

### **1. Domain Layer (Business Core)**

#### **📍 Location**: `src/domain/`
#### **🎯 Purpose**: Contains pure business logic, entities, and rules
#### **🚫 Dependencies**: None (completely independent)

```typescript
// entities/Todo.ts
export interface Todo {
  readonly id: string;
  readonly text: string;
  readonly completed: boolean;
  readonly priority: TodoPriority;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

// Business factory with validation
export class TodoFactory {
  static create(data: CreateTodoData): Todo {
    // Business rule: text validation
    if (!TodoValidator.isValidText(data.text)) {
      throw new Error('Invalid todo text');
    }
    
    return {
      id: generateUniqueId(),
      text: data.text.trim(),
      completed: false,
      priority: data.priority || 'medium', // Default business rule
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }
}
```

#### **🔑 Key Components**:
- **Entities**: `Todo` interface + factory methods
- **Repository Interfaces**: `TodoRepository` contract
- **Use Cases**: `TodoUseCases` with business operations
- **Validators**: Business rule validation
- **Value Objects**: Priority types and configurations

---

### **2. Application Layer (Use Case Orchestration)**

#### **📍 Location**: `src/application/`  
#### **🎯 Purpose**: Orchestrates business use cases and manages application state
#### **✅ Dependencies**: Domain layer only

```typescript
// hooks/useTodos.ts
export const useTodos = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Dependency injection - infrastructure implementations
  const todoUseCases = useMemo(() => {
    const storageService = new LocalStorageService<Todo[]>();
    const todoRepository = new TodoRepositoryImpl(storageService);
    return new TodoUseCases(todoRepository);
  }, []);

  // Use case orchestration
  const addTodo = async (data: CreateTodoData) => {
    try {
      setLoading(true);
      const newTodo = await todoUseCases.createTodo(data);
      setTodos(prev => [...prev, newTodo]);
    } catch (error) {
      setError('Failed to create todo');
    } finally {
      setLoading(false);
    }
  };

  // Computed state dengan memoization
  const filteredTodos = useMemo(() => {
    return todos
      .filter(/* filter logic */)
      .sort(/* priority sorting */);
  }, [todos, activeFilter]);
};
```

#### **🔑 Key Features**:
- **State Management**: React useState untuk UI state  
- **Use Case Orchestration**: Calls domain use cases
- **Error Handling**: User-friendly error messages
- **Performance**: useMemo untuk expensive calculations
- **Dependency Injection**: Injects infrastructure implementations

---

### **3. Infrastructure Layer (External Interfaces)**

#### **📍 Location**: `src/infrastructure/`
#### **🎯 Purpose**: Implements external services (storage, APIs, etc)
#### **✅ Dependencies**: Domain interfaces (implements contracts)

```typescript
// repositories/TodoRepositoryImpl.ts
export class TodoRepositoryImpl implements TodoRepository {
  constructor(private storageService: StorageService<Todo[]>) {}

  async save(todo: Todo): Promise<void> {
    const todos = await this.findAll();
    const updatedTodos = [...todos, todo];
    await this.storageService.set(this.STORAGE_KEY, updatedTodos);
  }

  async findAll(): Promise<Todo[]> {
    const todos = await this.storageService.get(this.STORAGE_KEY);
    const rawTodos = (todos || []) as LegacyTodo[];
    
    // Data migration untuk backward compatibility
    return rawTodos.map((todo: LegacyTodo): Todo => ({
      ...todo,
      priority: todo.priority || 'medium', // Default untuk data lama
      createdAt: new Date(todo.createdAt),
      updatedAt: new Date(todo.updatedAt)
    }));
  }
}

// storage/LocalStorageService.ts  
export class LocalStorageService<T> implements StorageService<T> {
  async get(key: string): Promise<T | null> {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Error reading from localStorage: ${key}`, error);
      return null;
    }
  }
}
```

#### **🔑 Key Features**:
- **Repository Implementation**: Concrete localStorage implementation
- **Storage Service**: Browser localStorage wrapper dengan error handling
- **Data Migration**: Handles old data format compatibility
- **Error Handling**: Graceful degradation pada storage errors

---

### **4. Presentation Layer (User Interface)**

#### **📍 Location**: `src/presentation/`
#### **🎯 Purpose**: React components dan user interactions  
#### **✅ Dependencies**: Application layer hooks

```typescript
// pages/TodoPage.tsx
export const TodoPage: React.FC = () => {
  const {
    todos,
    loading,
    error,
    addTodo,
    toggleTodo,
    updateTodoText,
    updateTodoPriority,
    removeTodo,
    setFilter,
    stats
  } = useTodos(); // Application layer hook

  const handleAddTodo = async (text: string, priority?: TodoPriority) => {
    await addTodo({ text, priority }); // Delegate ke application layer
  };

  return (
    <div className="todo-page">
      <TodoInput onAddTodo={handleAddTodo} />
      <TodoFilterComponent 
        activeFilter={activeFilter}
        onFilterChange={setFilter}
        totalCount={filterCounts.total}
      />
      <TodoList 
        todos={todos}
        onToggle={toggleTodo}
        onDelete={removeTodo}
        onUpdate={updateTodoText}
        onUpdatePriority={updateTodoPriority}
      />
      <TodoStats stats={stats} />
    </div>
  );
};
```

#### **🔑 Key Features**:
- **Component Composition**: Modular component architecture
- **Props Drilling Alternative**: Uses application hooks
- **User Interaction Handling**: Events delegated ke application layer
- **Loading & Error States**: UI feedback untuk user experience
- **Responsive Design**: Tailwind CSS untuk modern styling

---

### **5. Shared Layer (Cross-cutting Concerns)**

#### **📍 Location**: `src/shared/`
#### **🎯 Purpose**: Types, constants, utilities yang digunakan across layers

```typescript
// types/priority.ts
export type TodoPriority = 'high' | 'medium' | 'low';

export interface PriorityConfig {
  value: TodoPriority;
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: string;
  order: number;
}

export const TODO_PRIORITIES: Record<TodoPriority, PriorityConfig> = {
  high: {
    value: 'high',
    label: 'Tinggi',
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    icon: '🔴',
    order: 1
  },
  // ... other priorities
};

// types/index.ts
export type TodoFilter = 'all' | 'active' | 'completed';

export interface TodoStats {
  total: number;
  completed: number;
  pending: number;
}
```

---

## 🔄 **Data Flow Architecture**

### **User Interaction Flow**
```
1. User clicks "Add Todo" in TodoInput component
   ↓
2. TodoPage.handleAddTodo() called
   ↓  
3. useTodos.addTodo() orchestrates the operation
   ↓
4. TodoUseCases.createTodo() applies business rules
   ↓
5. TodoRepositoryImpl.save() persists to localStorage
   ↓
6. State updated → UI re-renders with new todo
```

### **Dependency Injection Flow**
```
useTodos hook creates:
StorageService → TodoRepositoryImpl → TodoUseCases
     ↑                ↑                   ↑
Infrastructure   Infrastructure      Domain
   Layer           Layer            Layer
```

---

## 🚀 **Architecture Benefits**

### **✅ Achieved Goals**

#### **1. Testability**
```typescript
// Easy unit testing - mock dependencies
const mockRepository = {
  save: jest.fn(),
  findAll: jest.fn(() => Promise.resolve([])),
};

const todoUseCases = new TodoUseCases(mockRepository);
// Test business logic tanpa UI atau localStorage
```

#### **2. Technology Independence**  
```typescript
// Ganti localStorage ke API? Ganti infrastructure saja:
class ApiTodoRepository implements TodoRepository {
  async save(todo: Todo) {
    await fetch('/api/todos', { 
      method: 'POST', 
      body: JSON.stringify(todo) 
    });
  }
}

// Domain, Application, Presentation: ZERO CHANGES!
```

#### **3. Feature Extensibility**
```typescript
// Tambah fitur baru tanpa merusak existing code:
class TodoUseCases {
  // Existing methods untouched
  async createTodo() { /* ... */ }
  
  // New feature - clean addition
  async createRecurringTodo(data: RecurringTodoData) {
    // New business logic
  }
}
```

#### **4. Error Isolation**
- UI errors tidak crash business logic
- Storage errors di-handle gracefully
- Each layer has its own error handling strategy

#### **5. Code Reusability**
- Domain entities reusable across different UIs
- Infrastructure services interchangeable
- Application hooks composable

---

## 🎯 **Implementation Patterns Used**

### **1. Repository Pattern**
```typescript
// Abstract interface (Domain)
interface TodoRepository {
  save(todo: Todo): Promise<void>;
  findAll(): Promise<Todo[]>;
}

// Concrete implementation (Infrastructure)  
class TodoRepositoryImpl implements TodoRepository {
  // localStorage implementation
}
```

### **2. Factory Pattern**
```typescript
// Domain factory dengan business rules
class TodoFactory {
  static create(data: CreateTodoData): Todo {
    // Validation + default values
  }
  
  static update(todo: Todo, data: UpdateTodoData): Todo {
    // Immutable updates dengan business rules
  }
}
```

### **3. Use Case Pattern**
```typescript
// Orchestrates business operations
class TodoUseCases {
  constructor(private repository: TodoRepository) {}
  
  async createTodo(data: CreateTodoData): Promise<Todo> {
    const todo = TodoFactory.create(data); // Business rules
    await this.repository.save(todo);      // Persistence
    return todo;
  }
}
```

### **4. Dependency Injection**
```typescript
// Constructor injection untuk loose coupling
export class TodoRepositoryImpl implements TodoRepository {
  constructor(private storageService: StorageService<Todo[]>) {}
}

// Hook-level injection
const todoUseCases = useMemo(() => {
  const storageService = new LocalStorageService<Todo[]>();
  const todoRepository = new TodoRepositoryImpl(storageService);
  return new TodoUseCases(todoRepository);
}, []);
```

---

## 📈 **Performance Optimizations**

### **1. Memoization Strategy**
```typescript
// Service instances - create once
const todoUseCases = useMemo(() => {
  // Expensive service initialization
}, []); // No dependencies = create once

// Computed values - recalculate smartly  
const filteredTodos = useMemo(() => {
  // Filter + sort operations
}, [todos, activeFilter]); // Only when dependencies change
```

### **2. Component Optimization**
- **Component splitting**: Small, focused components
- **Props optimization**: Minimal prop drilling
- **State collocation**: State close to where it's used
- **Lazy loading**: Components loaded on demand

### **3. Data Migration**
```typescript
// Backward compatibility untuk existing users
const migratedTodos = rawTodos.map((todo: LegacyTodo): Todo => ({
  ...todo,
  priority: todo.priority || 'medium', // Default untuk data lama
  createdAt: new Date(todo.createdAt),
  updatedAt: new Date(todo.updatedAt)
}));
```

---

## 🎯 **Future Scalability**

### **Easy Additions**
- **New Features**: Add use cases tanpa breaking existing
- **New UI Frameworks**: Replace React dengan Vue/Angular
- **New Storage**: Replace localStorage dengan API/Database
- **New Platforms**: Mobile apps using same business logic

### **Planned Extensions**
- **Due Dates**: Add date fields ke Todo entity
- **Categories**: Add category system dengan new entities  
- **Collaborative**: Add user management use cases
- **Offline Sync**: Add sync repository implementations

---

## 🧪 **Testing Strategy**

### **Unit Tests Structure**
```
tests/
├── domain/
│   ├── entities/
│   │   └── Todo.test.ts        # Entity + Factory tests
│   └── usecases/
│       └── TodoUseCases.test.ts # Business logic tests
├── infrastructure/
│   └── repositories/
│       └── TodoRepositoryImpl.test.ts # Integration tests
├── application/
│   └── hooks/
│       └── useTodos.test.ts    # Hook integration tests  
└── presentation/
    └── components/
        └── TodoPage.test.tsx   # UI component tests
```

### **Testing Approach**
- **Domain**: Pure unit tests (fast, isolated)
- **Infrastructure**: Integration tests with mocks
- **Application**: Hook testing dengan React Testing Library
- **Presentation**: Component tests dengan user interactions

---

## 📚 **References & Resources**

### **Architecture Patterns**
- Clean Architecture by Robert C. Martin
- Hexagonal Architecture (Ports & Adapters)
- Onion Architecture principles

### **React Patterns**
- Custom Hooks for state management
- Compound Component pattern
- Render Props pattern (in some components)

### **TypeScript Patterns**
- Interface segregation
- Generic constraints
- Mapped types untuk flexibility

---

## 💡 **Key Takeaways**

1. **Separation of Concerns**: Each layer has single responsibility
2. **Dependency Inversion**: High-level modules don't depend on low-level
3. **Testability**: Business logic testable without UI/DB
4. **Flexibility**: Easy to change UI or storage technology  
5. **Maintainability**: Clear structure untuk team collaboration
6. **Scalability**: Architecture grows dengan feature requirements

**Architecture ini proven untuk medium-to-large applications dan team collaboration yang efektif!** 🚀
## 1. Architecture Design
```mermaid
flowchart TD
    Frontend[React Frontend] --> API[API Layer]
    API --> Data[Data Storage]
    API --> External[External Platforms]
    Frontend --> Auth[Authentication]
    Auth --> Supabase[Supabase]
    Data --> Supabase

    subgraph Client
        Frontend
    end

    subgraph Server
        API
        Auth
    end

    subgraph Data
        Supabase
    end

    subgraph External
        OpenAI[OpenAI]
        Anthropic[Anthropic]
        Google[Google AI]
        Azure[Azure AI]
        AWS[AWS Bedrock]
    end
```

## 2. Technology Description
- Frontend: React@18 + TailwindCSS@3 + Vite
- Initialization Tool: Vite
- Backend: Express@4 (for API routes and server-side logic)
- Database: Supabase (PostgreSQL) for user data and order management
- Authentication: Supabase Auth
- State Management: Zustand
- UI Components: Custom components + Lucide React icons
- Charts: Chart.js for price comparison visualizations

## 3. Route Definitions
| 路由 | 用途 |
|------|------|
| / | 首页，包含价格比较工具和排行榜 |
| /model/:id | 模型详情页，展示详细信息和订购选项 |
| /platforms | 平台导航页，列出所有支持的 AI 平台 |
| /dashboard | 个人中心，管理订单和收藏 |
| /login | 登录页面 |
| /register | 注册页面 |

## 4. API Definitions

### 4.1 Price Comparison API
- **Endpoint**: GET /api/compare
- **Parameters**:
  - modelType: string (e.g., "gpt-4", "claude-3")
  - tokenCount: number
- **Response**:
  ```typescript
  interface PriceComparison {
    platforms: PlatformPrice[];
    bestValue: PlatformPrice;
  }

  interface PlatformPrice {
    platform: string;
    model: string;
    price: number;
    currency: string;
    estimatedTime: string;
    link: string;
  }
  ```

### 4.2 Order API
- **Endpoint**: POST /api/orders
- **Parameters**:
  - platform: string
  - model: string
  - tokenCount: number
  - userId: string
- **Response**:
  ```typescript
  interface Order {
    id: string;
    platform: string;
    model: string;
    tokenCount: number;
    price: number;
    status: "pending" | "completed" | "cancelled";
    createdAt: string;
  }
  ```

### 4.3 User API
- **Endpoint**: GET /api/users/:id
- **Response**:
  ```typescript
  interface User {
    id: string;
    email: string;
    name: string;
    preferences: UserPreferences;
  }

  interface UserPreferences {
    defaultModelType: string;
    defaultTokenCount: number;
    currency: string;
  }
  ```

## 5. Server Architecture Diagram
```mermaid
flowchart TD
    Controller[API Controllers] --> Service[Business Logic Services]
    Service --> Repository[Data Access Layer]
    Repository --> Database[Supabase Database]
    Service --> ExternalAPI[External Platform APIs]

    subgraph Controllers
        PriceController[Price Comparison Controller]
        OrderController[Order Controller]
        UserController[User Controller]
    end

    subgraph Services
        PriceService[Price Calculation Service]
        OrderService[Order Management Service]
        UserService[User Service]
    end

    subgraph Repositories
        OrderRepository[Order Repository]
        UserRepository[User Repository]
        PriceRepository[Price Data Repository]
    end
```

## 6. Data Model

### 6.1 Data Model Definition
```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER ||--o{ FAVORITE : saves
    PLATFORM ||--o{ MODEL : offers
    MODEL ||--o{ PRICE_TIER : has
    MODEL ||--o{ ORDER : is_ordered

    USER {
        string id PK
        string email
        string name
        json preferences
        timestamp created_at
    }

    ORDER {
        string id PK
        string user_id FK
        string platform
        string model
        integer token_count
        float price
        string status
        timestamp created_at
    }

    FAVORITE {
        string id PK
        string user_id FK
        string model
        string platform
        timestamp created_at
    }

    PLATFORM {
        string id PK
        string name
        string logo_url
        string website_url
        string description
    }

    MODEL {
        string id PK
        string platform_id FK
        string name
        string description
        json technical_specs
    }

    PRICE_TIER {
        string id PK
        string model_id FK
        integer min_tokens
        integer max_tokens
        float price_per_1k_tokens
        string currency
    }
```

### 6.2 Data Definition Language

#### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

GRANT SELECT ON users TO anon;
GRANT ALL PRIVILEGES ON users TO authenticated;
```

#### Orders Table
```sql
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  platform VARCHAR(100) NOT NULL,
  model VARCHAR(100) NOT NULL,
  token_count INTEGER NOT NULL,
  price FLOAT NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

GRANT SELECT ON orders TO authenticated;
GRANT ALL PRIVILEGES ON orders TO authenticated;
```

#### Favorites Table
```sql
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  model VARCHAR(100) NOT NULL,
  platform VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

GRANT SELECT ON favorites TO authenticated;
GRANT ALL PRIVILEGES ON favorites TO authenticated;
```

#### Platforms Table
```sql
CREATE TABLE platforms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  logo_url VARCHAR(255),
  website_url VARCHAR(255) NOT NULL,
  description TEXT
);

GRANT SELECT ON platforms TO anon;
```

#### Models Table
```sql
CREATE TABLE models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform_id UUID REFERENCES platforms(id),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  technical_specs JSONB DEFAULT '{}'
);

GRANT SELECT ON models TO anon;
```

#### Price Tiers Table
```sql
CREATE TABLE price_tiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id UUID REFERENCES models(id),
  min_tokens INTEGER,
  max_tokens INTEGER,
  price_per_1k_tokens FLOAT NOT NULL,
  currency VARCHAR(10) DEFAULT 'USD'
);

GRANT SELECT ON price_tiers TO anon;
```

### 6.3 Initial Data

#### Platforms
```sql
INSERT INTO platforms (name, logo_url, website_url, description) VALUES
('OpenAI', 'https://example.com/openai-logo.png', 'https://openai.com', 'GPT models including GPT-4 and GPT-3.5'),
('Anthropic', 'https://example.com/anthropic-logo.png', 'https://anthropic.com', 'Claude models including Claude 3 and Claude 2'),
('Google AI', 'https://example.com/google-ai-logo.png', 'https://ai.google', 'Gemini models from Google'),
('Azure AI', 'https://example.com/azure-ai-logo.png', 'https://azure.microsoft.com/en-us/products/ai-services', 'Azure OpenAI Service'),
('AWS Bedrock', 'https://example.com/aws-bedrock-logo.png', 'https://aws.amazon.com/bedrock', 'AWS Bedrock for foundation models');
```

#### Models and Price Tiers
```sql
-- OpenAI Models
INSERT INTO models (platform_id, name, description, technical_specs) VALUES
((SELECT id FROM platforms WHERE name = 'OpenAI'), 'gpt-4', 'Latest GPT-4 model', '{"context_window": 128000, "training_data": "Up to July 2024"}'),
((SELECT id FROM platforms WHERE name = 'OpenAI'), 'gpt-3.5-turbo', 'Fast and cost-effective model', '{"context_window": 16000, "training_data": "Up to July 2024"}');

-- Anthropic Models
INSERT INTO models (platform_id, name, description, technical_specs) VALUES
((SELECT id FROM platforms WHERE name = 'Anthropic'), 'claude-3-opus', 'Most powerful Claude model', '{"context_window": 200000, "training_data": "Up to December 2023"}'),
((SELECT id FROM platforms WHERE name = 'Anthropic'), 'claude-3-sonnet', 'Balanced performance and cost', '{"context_window": 200000, "training_data": "Up to December 2023"}');

-- Price Tiers
INSERT INTO price_tiers (model_id, min_tokens, max_tokens, price_per_1k_tokens, currency) VALUES
-- GPT-4
((SELECT id FROM models WHERE name = 'gpt-4'), 0, 1000000, 0.03, 'USD'),
-- GPT-3.5
((SELECT id FROM models WHERE name = 'gpt-3.5-turbo'), 0, 1000000, 0.0015, 'USD'),
-- Claude 3 Opus
((SELECT id FROM models WHERE name = 'claude-3-opus'), 0, 1000000, 0.08, 'USD'),
-- Claude 3 Sonnet
((SELECT id FROM models WHERE name = 'claude-3-sonnet'), 0, 1000000, 0.03, 'USD');
```
# Questism Backend

Production-ready backend for the **Questism** gamified productivity app.

## Stack

- **Runtime:** Node.js 20 (LTS)
- **Framework:** Express.js
- **Database:** PostgreSQL 16 (Docker)
- **Auth:** JWT (HttpOnly cookies)
- **ORM:** Raw SQL via `pg` (node-postgres)
- **Container:** Docker Compose

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) & Docker Compose
- [Node.js 20](https://nodejs.org/) (for local development outside Docker)

## Getting Started

### 1. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and fill in your own values (especially `JWT_SECRET` and `POSTGRES_PASSWORD`).

### 2. Start Services

```bash
docker compose up -d
```

Wait for the postgres health check to pass:

```bash
docker compose ps
```

### 3. Apply Database Schema

```bash
docker exec -i questism_postgres psql -U questism_user -d questism < src/db/schema.sql
```

> Replace `questism_user` and `questism` with your `POSTGRES_USER` and `POSTGRES_DB` values if different.

### 4. Access

| Service  | URL                    |
| -------- | ---------------------- |
| **API**  | http://localhost:3000   |
| **Adminer** | http://localhost:8080 |

### 5. Adminer Login

- **System:** PostgreSQL
- **Server:** postgres
- **Username:** value from `POSTGRES_USER`
- **Password:** value from `POSTGRES_PASSWORD`
- **Database:** value from `POSTGRES_DB`

## API Endpoints

### Auth (Public)
| Method | Path                  | Description            |
| ------ | --------------------- | ---------------------- |
| POST   | `/api/auth/register`  | Register a new hunter  |
| POST   | `/api/auth/login`     | Login                  |
| POST   | `/api/auth/logout`    | Logout (clears cookie) |

### Game State (Protected)
| Method | Path                                     | Description                       |
| ------ | ---------------------------------------- | --------------------------------- |
| GET    | `/api/me`                                | Full game state                   |
| PATCH  | `/api/me/character`                      | Update character profile          |
| GET    | `/api/stats`                             | Get stats                         |
| PATCH  | `/api/stats`                             | Update stats                      |
| GET    | `/api/energy`                            | Get energy                        |
| PATCH  | `/api/energy`                            | Update energy                     |

### Quests (Protected)
| Method | Path                          | Description         |
| ------ | ----------------------------- | ------------------- |
| GET    | `/api/quests`                 | List quests         |
| POST   | `/api/quests`                 | Create quest        |
| DELETE | `/api/quests/:id`             | Delete quest        |
| PATCH  | `/api/quests/:id/toggle`      | Toggle completion   |

### Projects (Protected)
| Method | Path                                          | Description         |
| ------ | --------------------------------------------- | ------------------- |
| GET    | `/api/projects`                               | List projects       |
| POST   | `/api/projects`                               | Create project      |
| PATCH  | `/api/projects/:id`                           | Update project      |
| DELETE | `/api/projects/:id`                           | Delete project      |
| GET    | `/api/projects/:id/tasks`                     | List tasks          |
| POST   | `/api/projects/:id/tasks`                     | Create task         |
| PATCH  | `/api/projects/:id/tasks/:taskId`             | Update task         |
| DELETE | `/api/projects/:id/tasks/:taskId`             | Delete task         |
| PATCH  | `/api/projects/:id/tasks/:taskId/toggle`      | Toggle task         |

### Todos (Protected)
| Method | Path                      | Description         |
| ------ | ------------------------- | ------------------- |
| GET    | `/api/todos`              | List todos          |
| POST   | `/api/todos`              | Create todo         |
| DELETE | `/api/todos/:id`          | Delete todo         |
| PATCH  | `/api/todos/:id/toggle`   | Toggle completion   |

### Rewards (Protected)
| Method | Path                      | Description         |
| ------ | ------------------------- | ------------------- |
| GET    | `/api/rewards`            | List rewards        |
| POST   | `/api/rewards`            | Create reward       |
| DELETE | `/api/rewards/:id`        | Delete reward       |
| POST   | `/api/rewards/:id/buy`    | Buy reward          |

### Boss (Protected)
| Method | Path                                   | Description         |
| ------ | -------------------------------------- | ------------------- |
| GET    | `/api/boss`                            | Get boss            |
| PATCH  | `/api/boss`                            | Update boss         |
| PATCH  | `/api/boss/damage`                     | Deal damage         |
| POST   | `/api/boss/attacks`                    | Add attack          |
| PATCH  | `/api/boss/attacks/:attackId/toggle`   | Toggle attack       |
| DELETE | `/api/boss/attacks/:attackId`          | Delete attack       |

### Activity (Protected)
| Method | Path                           | Description                    |
| ------ | ------------------------------ | ------------------------------ |
| GET    | `/api/activity?month=YYYY-MM`  | Activity log (full month)      |

### Daily Check (Protected)
| Method | Path               | Description                        |
| ------ | ------------------ | ---------------------------------- |
| POST   | `/api/daily-check`  | End-of-day routine / quest reset  |

## Development

For local development (outside Docker):

```bash
npm install
npm run dev
```

The `--watch` flag enables hot reload for file changes.

## License

Private — All rights reserved.

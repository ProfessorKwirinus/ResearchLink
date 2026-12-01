# ResearchLink

REST API service for shortening, managing and tracking
URLs of scientific and academic resources.

## Project Overview

ResearchLink allows researchers, students and academic
communities to create short links for scientific articles,
publications, journals and other online resources.

The service supports automatically generated short codes,
custom aliases, URL redirection and click tracking.

## Features

- Automatic short code generation
- Custom URL aliases
- REST API with CRUD operations
- URL and request body validation
- HTTP 302 redirection
- Atomic click counter updates
- PostgreSQL persistent storage
- Database availability monitoring
- Structured JSON error responses
- Interactive Swagger UI documentation
- Docker-based deployment

## Technology Stack

| Technology | Version |
|---|---|
| JavaScript | Node.js runtime |
| Node.js | 24.23.0 |
| npm | 11.21.3 |
| Express | 5.3.0 |
| PostgreSQL | 16.15 |
| pg-promise | 12.9.0 |
| OpenAPI | 3.0.3 |
| Swagger UI | Interactive API documentation |
| Docker | Containerization |
| Docker Compose | Container orchestration |

## Project Structure

```text
ResearchLink/
├── db/
│   └── init.sql
├── src/
│   ├── routes/
│   │   ├── health.js
│   │   ├── links.js
│   │   └── redirect.js
│   ├── app.js
│   ├── db.js
│   ├── server.js
│   └── utils.js
├── .dockerignore
├── .env.sample
├── .gitignore
├── Dockerfile
├── compose.yaml
├── openapi.yaml
├── package.json
├── package-lock.json
├── test.txt
└── README.md
```

## Installation and Startup

Requirements:

- Git
- Docker
- Docker Compose

Clone the repository:

```bash
git clone https://github.com/ProfessorKwirinus/ResearchLink.git
cd ResearchLink
```

Create the environment configuration:

```bash
cp .env.sample .env
```

Review the environment variables before starting the service.

Build and start the containers:

```bash
docker compose up -d --build --wait
```

Check container status:

```bash
docker compose ps
```

The application is available at:

http://localhost:8080

## API Documentation

Interactive Swagger UI:

http://localhost:8080/docs/

OpenAPI specification:

http://localhost:8080/openapi.yaml

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Check service and database availability |
| POST | /api/links | Create a short link |
| GET | /api/links | Retrieve all short links |
| GET | /api/links/{code} | Retrieve a specific link |
| PATCH | /api/links/{code} | Update the original URL |
| DELETE | /api/links/{code} | Delete a short link |
| GET | /r/{code} | Redirect and increment the click counter |

## Usage Examples

### Health Check

```bash
curl -i http://localhost:8080/health
```

### Create a Short Link

```bash
curl -i -X POST http://localhost:8080/api/links \
  -H "Content-Type: application/json" \
  -d '{"originalUrl":"https://arxiv.org/abs/1706.03762","alias":"transformer"}'
```

### Create a Link with an Automatically Generated Code

```bash
curl -i -X POST http://localhost:8080/api/links \
  -H "Content-Type: application/json" \
  -d '{"originalUrl":"https://arxiv.org/abs/1810.04805"}'
```

### Retrieve All Links

```bash
curl -i http://localhost:8080/api/links
```

### Retrieve a Specific Link

```bash
curl -i http://localhost:8080/api/links/transformer
```

### Update a Link

```bash
curl -i -X PATCH http://localhost:8080/api/links/transformer \
  -H "Content-Type: application/json" \
  -d '{"originalUrl":"https://arxiv.org/abs/1810.04805"}'
```

### Redirect to the Original URL

```bash
curl -i http://localhost:8080/r/transformer
```

### Delete a Link

```bash
curl -i -X DELETE http://localhost:8080/api/links/transformer
```

## Database Schema

The PostgreSQL database contains the `links` table.

| Column | Data Type | Description |
|---|---|---|
| code | VARCHAR(32) | Primary key and short link identifier |
| original_url | TEXT | Original destination URL |
| created_at | TIMESTAMPTZ | Link creation timestamp |
| clicks | INTEGER | Number of redirect requests |

Short codes must contain between 3 and 32 characters.
The click counter cannot be negative.

## HTTP Status Codes

| Status | Description |
|---|---|
| 200 OK | Successful request |
| 201 Created | Short link created |
| 204 No Content | Short link deleted |
| 302 Found | Temporary URL redirection |
| 400 Bad Request | Invalid input |
| 404 Not Found | Short link does not exist |
| 409 Conflict | Alias already exists |
| 503 Service Unavailable | Database is unavailable |

## Testing

The application was manually tested using curl,
Swagger UI and direct PostgreSQL queries.

The following scenarios were verified:

- Short link creation
- Automatic code generation
- Custom alias creation
- Link retrieval
- Link modification and deletion
- Invalid URL rejection
- Invalid alias rejection
- Malformed JSON handling
- Duplicate alias detection
- Nonexistent link handling
- HTTP redirection
- Click counter updates
- Database unavailability handling
- Recovery after database restart
- Data persistence after container recreation

Selected integration testing results are available
in the [test.txt](test.txt) file.

## Data Persistence

PostgreSQL data is stored in a Docker named volume.

Stopping and recreating the containers does not
remove the stored links or click counters.

## Shutdown

Stop the application:

```bash
docker compose down
```

To start it again:

```bash
docker compose up -d --wait
```

## Project Status

The core REST API functionality is implemented and
manually tested in a local Docker environment.

## Author

Daniel Zhuravel

GitHub: https://github.com/ProfessorKwirinus
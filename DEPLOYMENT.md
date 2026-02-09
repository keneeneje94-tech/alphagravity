# Deployment Guide for AlphaGravity

This application is designed to be deployed as a single "Monolith" container that serves both the NestJS API and the React Frontend.

## Prerequisites

- **Docker** and **Docker Compose** installed on the server.
- valid `.env` file (see below).

## Quick Start (Production)

1.  **Clone the repository** to your server.
2.  **Create your production environment file:**
    ```bash
    cp .env.example .env
    ```
3.  **Edit `.env`** with real credentials (Database passwords, API keys, etc).
    *   Ensure `DB_TYPE=postgres`
    *   Ensure `DB_HOST=alphagravity-db` (matches docker service name)
    *   Ensure `REDIS_HOST=alphagravity-redis`

4.  **Connect to Render via Blueprint (Easiest)**
    *   **Click this link:** [https://dashboard.render.com/blueprints/new](https://dashboard.render.com/blueprints/new)
    *   Connect your repository.
    *   Render will read `render.yaml` and auto-create:
        *   **Postgres Database** (Free Tier)
        *   **Redis** (Free Tier)
        *   **Web Service** (Docker Monolith)
    *   Click **Apply**.

5.  **Manual Docker Deploy (Alternative)**:
    ```bash
    docker-compose -f docker-compose.prod.yml up -d --build
    ```

5.  **Access the App:**
    The app will be available at `http://YOUR_SERVER_IP` (Port 80 is mapped to container port 3000).

## Local Development (Windows/Mac)

For local testing without Docker, use the provided script:

1.  **Run the Monolith Script**:
    ```cmd
    .\start_app.bat
    ```
2.  **Access Local**: `http://localhost:3000`

## Architecture Note

*   **Backend**: NestJS (Port 3000)
*   **Frontend**: React (Vite Build), served statically by NestJS at `/`.
*   **Database**: Postgres (Production) or SQLite (Local Dev fallback).
*   **Cache**: Redis (Production) or In-Memory (Local Dev fallback).

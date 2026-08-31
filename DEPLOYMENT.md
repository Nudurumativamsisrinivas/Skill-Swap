# SkillSwap - Production Deployment Configuration Guide

This guide details the environment configuration required to build and deploy the **SkillSwap** project manually onto **Railway** (backend + database) and **Vercel** (frontend React SPA).

---

## 1. Backend Production Configuration (Railway)

When hosting the Spring Boot backend on Railway, configure the active profile as `prod` and set the following environment variables:

| Variable | Description / Purpose | Example Value |
| :--- | :--- | :--- |
| `SPRING_PROFILES_ACTIVE` | Loads profile-specific configurations | `prod` |
| `PORT` | Dynamic server port automatically allocated by Railway | `8081` |
| `DB_URL` | MySQL Connection JDBC URL | `jdbc:mysql://host:3306/DATABASE` |
| `DB_USERNAME` | MySQL database connection user | `root` |
| `DB_PASSWORD` | MySQL database connection secret | `your-db-secret` |
| `JWT_SECRET` | 256-bit cryptographically secure signing secret (Base64) | `404E635266556...` |
| `FRONTEND_URL` | Allowed origin for CORS validation (Vercel domain) | `https://skillswap.vercel.app` |
| `ADMIN_EMAIL` | Platform administrator account email address | `admin@skillswap.com` |
| `ADMIN_PASSWORD` | Platform administrator account password | `your-admin-password` |
| `UPLOAD_DIR` | Local folder directory path for avatar storage | `./uploads/profile-pictures` |

*Note: JPA/Hibernate automatically initializes the database schema schema updates on startup once credentials resolve.*

---

## 2. Frontend Production Configuration (Vercel)

When hosting the React SPA on Vercel, define the target backend endpoint using this public environment variable:

| Variable | Description / Purpose | Example Value |
| :--- | :--- | :--- |
| `VITE_API_URL` | Base URL routing endpoint targeting the Railway service | `https://skillswap-backend.up.railway.app` |

*Important: Do not include a trailing slash in the `VITE_API_URL` value. Axios handles relative `/api/v1` routes automatically.*

---

## 3. How to Run Locally for Development

### Running the Backend
1. Ensure your local MySQL instance is active on port `3306`.
2. Configure your local database password by setting a temporary variable:
   ```powershell
   $env:DB_PASSWORD="YOUR_DATABASE_PASSWORD"
   ```
3. Run the Spring Boot application using the Maven Wrapper:
   ```powershell
   ./mvnw spring-boot:run
   ```

### Running the Frontend
1. Install node dependencies:
   ```bash
   npm install
   ```
2. Launch the Vite hot-module reload server:
   ```bash
   npm run dev
   ```
3. Navigate to: `http://localhost:3000`

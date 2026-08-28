# Nove.com Backend - Setup Guide

## Quick Start (Automated)

The easiest way to get started is to use the automated setup script:

```bash
cd backend
./setup-and-run.sh
```

This script will:
1. Install Java 21 (if not present)
2. Install Maven (if not present)
3. Install PostgreSQL (if not present)
4. Install Redis (if not present)
5. Create the database
6. Build and run the application

## Manual Setup

If you prefer to set up manually, follow these steps:

### Prerequisites

1. **Java 21**
   ```bash
   brew install openjdk@21
   sudo ln -sfn /opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk /Library/Java/JavaVirtualMachines/openjdk-21.jdk
   export JAVA_HOME=$(/usr/libexec/java_home -v 21)
   ```

2. **Maven**
   ```bash
   brew install maven
   ```

3. **PostgreSQL** (optional, for production profile)
   ```bash
   brew install postgresql@16
   brew services start postgresql@16
   createdb novedb
   ```

4. **Redis** (optional, for production profile)
   ```bash
   brew install redis
   brew services start redis
   ```

### Running the Application

#### Option 1: Local Development (H2 In-Memory Database - Recommended for Quick Start)

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

This uses an in-memory H2 database - no PostgreSQL required!

**Access Points:**
- API: http://localhost:8080
- H2 Console: http://localhost:8080/h2-console
  - JDBC URL: `jdbc:h2:mem:novedb`
  - Username: `sa`
  - Password: (leave empty)
- Swagger UI: http://localhost:8080/swagger-ui.html
- API Docs: http://localhost:8080/v3/api-docs

#### Option 2: Development Profile (PostgreSQL)

First, set up the database:

```bash
# Create database
createdb novedb

# Create user and grant permissions
psql -d novedb -c "CREATE USER nove_user WITH PASSWORD 'nove_pass_123';"
psql -d novedb -c "GRANT ALL PRIVILEGES ON DATABASE novedb TO nove_user;"
psql -d novedb -c "GRANT ALL ON SCHEMA public TO nove_user;"
```

Then run:

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

Or set environment variables:

```bash
export SPRING_PROFILES_ACTIVE=dev
export DB_URL=jdbc:postgresql://localhost:5432/novedb
export DB_USERNAME=nove_user
export DB_PASSWORD=nove_pass_123
mvn spring-boot:run
```

## Configuration Profiles

The application supports multiple profiles:

- **local**: H2 in-memory database (no PostgreSQL needed, perfect for quick testing)
- **dev**: PostgreSQL with debug logging
- **prod**: Production settings with optimized logging

## Environment Variables

For production deployment, configure these variables:

### Database
- `DB_URL`: Database JDBC URL
- `DB_USERNAME`: Database username
- `DB_PASSWORD`: Database password

### JWT
- `JWT_SECRET`: Secret key for JWT tokens (256-bit recommended)
- `JWT_ACCESS_EXPIRATION`: Access token expiration in milliseconds
- `JWT_REFRESH_EXPIRATION`: Refresh token expiration in milliseconds

### AWS S3 (for file uploads)
- `AWS_ACCESS_KEY`: AWS access key
- `AWS_SECRET_KEY`: AWS secret key
- `AWS_REGION`: AWS region (default: ap-south-1)
- `AWS_S3_BUCKET`: S3 bucket name

### Redis
- `REDIS_HOST`: Redis host (default: localhost)
- `REDIS_PORT`: Redis port (default: 6379)
- `REDIS_PASSWORD`: Redis password

### Razorpay (payment gateway)
- `RAZORPAY_KEY_ID`: Razorpay key ID
- `RAZORPAY_KEY_SECRET`: Razorpay key secret
- `RAZORPAY_WEBHOOK_SECRET`: Razorpay webhook secret

### Email (SMTP)
- `MAIL_HOST`: SMTP host
- `MAIL_PORT`: SMTP port
- `MAIL_USERNAME`: SMTP username
- `MAIL_PASSWORD`: SMTP password

### Frontend
- `FRONTEND_BASE_URL`: Frontend application URL (for email links)

### CORS
- `CORS_ALLOWED_ORIGINS`: Allowed origins for CORS (comma-separated)

## Building for Production

```bash
# Build JAR file
mvn clean package -DskipTests

# Run the JAR
java -jar target/nove-backend-1.0.0.jar
```

## Testing the API

Once the application is running, you can:

1. **Access Swagger UI**: http://localhost:8080/swagger-ui.html
2. **Test Health Check**: http://localhost:8080/actuator/health
3. **Register a User**: POST http://localhost:8080/api/auth/register
4. **Login**: POST http://localhost:8080/api/auth/login

## Default Admin User

After the database migrations run, an admin user is created:

- **Email**: admin@nove.com
- **Password**: Admin@123

## Troubleshooting

### Port Already in Use
If port 8080 is already in use:
```bash
# Find process using port 8080
lsof -ti:8080

# Kill the process
kill -9 $(lsof -ti:8080)
```

Or change the port:
```bash
mvn spring-boot:run -Dspring-boot.run.arguments=--server.port=8081
```

### Database Connection Issues
- Ensure PostgreSQL is running: `brew services list`
- Check connection: `psql -d novedb -U nove_user`
- For local profile, no PostgreSQL needed!

### Java Version Issues
Ensure Java 21 is active:
```bash
java -version
export JAVA_HOME=$(/usr/libexec/java_home -v 21)
```

## Project Structure

```
backend/
├── src/main/java/com/nove/
│   ├── config/          # Configuration classes
│   ├── controller/      # REST controllers
│   ├── dto/             # Data transfer objects
│   ├── entity/          # JPA entities
│   ├── repository/      # Spring Data repositories
│   ├── security/        # Security configuration and JWT
│   ├── service/         # Business logic
│   ├── exception/       # Custom exceptions
│   └── util/            # Utility classes
├── src/main/resources/
│   ├── db/migration/    # Flyway database migrations
│   └── application*.yml # Configuration files
└── pom.xml              # Maven dependencies
```

## Next Steps

1. Start the backend: `./setup-and-run.sh`
2. Test the API using Swagger UI
3. Set up the frontend application
4. Configure environment variables for production deployment

## Support

For issues or questions, please check:
- Swagger UI for API documentation
- Application logs in the console
- H2 Console for database inspection (local profile)

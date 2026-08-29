# 🚀 How to Run Backend Manually

## ✅ Step 1: Check if Backend is Already Running

```bash
# Check if port 8080 is in use
lsof -i :8080

# OR check process
ps aux | grep spring-boot
```

If you see a process, the backend is already running! Skip to Step 3.

---

## 🛑 Step 2: Stop Existing Backend (if needed)

```bash
# Kill process on port 8080
kill -9 $(lsof -ti:8080)

# OR find and kill Maven process
pkill -f "spring-boot:run"
```

---

## ▶️ Step 3: Start Backend

### Open Terminal and Run:

```bash
# Navigate to backend directory
cd /Users/jeslinjp/Documents/my_projects/Nove.com/backend

# Set Java environment
export JAVA_HOME=/opt/homebrew/Cellar/openjdk@21/21.0.12/libexec/openjdk.jdk/Contents/Home
export PATH="$JAVA_HOME/bin:/opt/homebrew/bin:$PATH"

# Run backend with local profile
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

### Expected Output:
```
  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_\__, | / / / /
 =========|_|==============|___/=/_/_/_/
 :: Spring Boot ::                (v3.3.4)

... [logs] ...

Started NoveApplication in 3.6 seconds (process running for 3.7)
Tomcat started on port 8080 (http) with context path '/'
```

---

## ✅ Step 4: Verify Backend is Running

```bash
# Test health endpoint
curl http://localhost:8080/actuator/health

# Test registration endpoint
curl http://localhost:8080/api/auth/register

# Check if port 8080 is listening
lsof -i :8080
```

**Expected Response:**
- Health: `{"status":"DOWN"}` (Redis warning - non-critical)
- Register: Should return 400 (missing fields) not 404
- Port: Should show Java process listening

---

## 🐛 Troubleshooting

### Problem: "No such file or directory: mvn"
```bash
# Install Maven
brew install maven

# Verify installation
mvn -version
```

### Problem: "JAVA_HOME not set"
```bash
# Find Java installation
/usr/libexec/java_home -V

# Set JAVA_HOME (replace version if different)
export JAVA_HOME=/opt/homebrew/Cellar/openjdk@21/21.0.12/libexec/openjdk.jdk/Contents/Home
```

### Problem: "Port 8080 already in use"
```bash
# Find what's using port 8080
lsof -i :8080

# Kill the process (replace PID with actual process ID)
kill -9 <PID>
```

### Problem: "Build failed"
```bash
# Clean and rebuild
mvn clean install -DskipTests

# Then run
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

---

## 📝 Configuration Files

Backend uses these configuration files:
- `/backend/src/main/resources/application.yml` - Main config
- `/backend/src/main/resources/application-local.yml` - Local development config

Key settings in `application-local.yml`:
```yaml
spring:
  datasource:
    url: jdbc:sqlite:nove_local.db
    driver-class-name: org.sqlite.JDBC

app:
  cors:
    allowed-origins: http://localhost:3000,http://localhost:5173

server:
  port: 8080
```

---

## 🔄 Quick Commands Reference

```bash
# Start backend
cd /Users/jeslinjp/Documents/my_projects/Nove.com/backend && export JAVA_HOME=/opt/homebrew/Cellar/openjdk@21/21.0.12/libexec/openjdk.jdk/Contents/Home && export PATH="$JAVA_HOME/bin:/opt/homebrew/bin:$PATH" && mvn spring-boot:run -Dspring-boot.run.profiles=local

# Stop backend
pkill -f "spring-boot:run"

# Check if running
curl http://localhost:8080/actuator/health

# View logs
# (logs appear in the terminal where you ran mvn spring-boot:run)
```

---

## ⚠️ Known Warnings (Non-Critical)

### Redis Connection Warning
```
RedisConnectionFailureException: Unable to connect to Redis
Connection refused: localhost:6379
```
**Status:** Non-critical - Redis is optional. Backend works without it.

### Health Status DOWN
```json
{"status":"DOWN"}
```
**Reason:** Reports DOWN because Redis is unavailable, but app is fully functional.

---

## ✅ Success Indicators

Backend is working correctly when:
- ✅ You see "Started NoveApplication" in logs
- ✅ "Tomcat started on port 8080" appears
- ✅ `curl http://localhost:8080/api/auth/register` returns 400 (not 404)
- ✅ `lsof -i :8080` shows Java process
- ✅ Database file `nove_local.db` exists in backend folder

---

## 🚫 Stop Backend

```bash
# Press Ctrl+C in the terminal where backend is running

# OR force kill
pkill -f "spring-boot:run"

# OR kill specific port
kill -9 $(lsof -ti:8080)
```

---

## 📊 Backend Status Check Script

Save this as `check-backend.sh`:

```bash
#!/bin/bash

echo "=== Backend Status Check ==="
echo ""

# Check if port 8080 is in use
if lsof -i :8080 > /dev/null 2>&1; then
    echo "✅ Port 8080: IN USE"
    echo "Process:"
    lsof -i :8080 | grep LISTEN
else
    echo "❌ Port 8080: NOT IN USE"
fi

echo ""

# Check health endpoint
echo "Testing health endpoint..."
HEALTH=$(curl -s http://localhost:8080/actuator/health 2>/dev/null)
if [ $? -eq 0 ]; then
    echo "✅ Health endpoint: RESPONDING"
    echo "Response: $HEALTH"
else
    echo "❌ Health endpoint: NOT RESPONDING"
fi

echo ""

# Check database file
if [ -f "/Users/jeslinjp/Documents/my_projects/Nove.com/backend/nove_local.db" ]; then
    echo "✅ Database file: EXISTS"
    ls -lh /Users/jeslinjp/Documents/my_projects/Nove.com/backend/nove_local.db
else
    echo "❌ Database file: NOT FOUND"
fi
```

Make it executable and run:
```bash
chmod +x check-backend.sh
./check-backend.sh
```

---

**Need help?** Check the logs in the terminal where you ran `mvn spring-boot:run`

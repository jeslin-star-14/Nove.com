# Quick Start Guide - Nove.com Backend

## Current Status

The backend has compilation errors that need to be fixed before it can run. The main issues are:

### Issues Found:

1. **Admin Controllers (admin_temp_disabled folder)** - These have method signature mismatches and missing method implementations
2. **Service Layer** - Some methods referenced by controllers don't exist or have incorrect signatures
3. **Entity Fields** - Lombok field access warnings (these are just warnings, not errors)

### Temporary Solution - Exclude Admin Controllers

Since the admin controllers are in a `admin_temp_disabled` folder, they can be excluded from compilation.

## Installation Steps

### 1. Install Required Software

```bash
# Java 21 is already installed at:
# /opt/homebrew/Cellar/openjdk@21/21.0.12/libexec/openjdk.jdk/Contents/Home

# Maven is installed at:
# /opt/homebrew/bin/mvn

# Set environment variables:
export JAVA_HOME=/opt/homebrew/Cellar/openjdk@21/21.0.12/libexec/openjdk.jdk/Contents/Home
export PATH="$JAVA_HOME/bin:/opt/homebrew/bin:$PATH"
```

### 2. Add to your ~/.zshrc file (permanent setup):

```bash
echo 'export JAVA_HOME=/opt/homebrew/Cellar/openjdk@21/21.0.12/libexec/openjdk.jdk/Contents/Home' >> ~/.zshrc
echo 'export PATH="$JAVA_HOME/bin:/opt/homebrew/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

## Next Steps to Fix the Backend

### Option 1: Delete Admin Controllers (Quick Fix)

```bash
cd backend
rm -rf src/main/java/com/nove/controller/admin_temp_disabled/
```

Then try to compile again:

```bash
/opt/homebrew/bin/mvn clean compile
```

### Option 2: Fix the Compilation Errors

The following files need fixes:

1. **Service Method Signatures** - Methods need to match what controllers expect
2. **Entity Getters** - Some entities are missing getter methods
3. **DTO Mappings** - Some response types don't match

## Running with H2 Database (No PostgreSQL needed)

Once compilation succeeds:

```bash
cd backend
export JAVA_HOME=/opt/homebrew/Cellar/openjdk@21/21.0.12/libexec/openjdk.jdk/Contents/Home
export PATH="$JAVA_HOME/bin:/opt/homebrew/bin:$PATH"

/opt/homebrew/bin/mvn spring-boot:run -Dspring-boot.run.profiles=local
```

Access:
- API: http://localhost:8080
- H2 Console: http://localhost:8080/h2-console
- Swagger: http://localhost:8080/swagger-ui.html

## Summary of Errors

Total compilation errors: **85+**

Main categories:
- Method not found in services (40+)
- Type incompatibility (20+)
- Missing entity fields/getters (15+)
- Parameter mismatch (10+)

**Recommendation**: The admin_temp_disabled folder should be either:
1. Removed completely (quickest fix)
2. Fixed to match the service layer APIs
3. Moved outside src/main/java so it's not compiled

Would you like me to:
1. Delete the admin controllers and try to run?
2. Fix all the compilation errors?
3. Create a detailed fix plan for each error?

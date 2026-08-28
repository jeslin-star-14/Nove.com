#!/bin/bash

# Nove.com Backend Setup and Run Script
# This script will install dependencies, configure the application, and run it

set -e  # Exit on error

echo "========================================="
echo "Nove.com Backend Setup"
echo "========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if running on macOS
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo -e "${RED}This script is designed for macOS. Please install dependencies manually.${NC}"
    exit 1
fi

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check and install Java 21
echo -e "${YELLOW}Checking Java installation...${NC}"
if command_exists java; then
    JAVA_VERSION=$(java -version 2>&1 | awk -F '"' '/version/ {print $2}' | cut -d'.' -f1)
    if [ "$JAVA_VERSION" -ge 21 ]; then
        echo -e "${GREEN}✓ Java $JAVA_VERSION is already installed${NC}"
    else
        echo -e "${YELLOW}Java version is less than 21. Installing Java 21...${NC}"
        brew install openjdk@21
        sudo ln -sfn /opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk /Library/Java/JavaVirtualMachines/openjdk-21.jdk
    fi
else
    echo -e "${YELLOW}Java not found. Installing Java 21...${NC}"
    brew install openjdk@21
    sudo ln -sfn /opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk /Library/Java/JavaVirtualMachines/openjdk-21.jdk
fi

# Set JAVA_HOME
export JAVA_HOME=$(/usr/libexec/java_home -v 21)
export PATH="$JAVA_HOME/bin:$PATH"

echo ""
echo -e "${YELLOW}Checking Maven installation...${NC}"
if ! command_exists mvn; then
    echo -e "${YELLOW}Maven not found. Installing Maven...${NC}"
    brew install maven
else
    echo -e "${GREEN}✓ Maven is already installed${NC}"
fi

echo ""
echo -e "${YELLOW}Checking PostgreSQL installation...${NC}"
if ! command_exists psql; then
    echo -e "${YELLOW}PostgreSQL not found. Installing PostgreSQL...${NC}"
    brew install postgresql@16
    brew services start postgresql@16
    echo -e "${GREEN}✓ PostgreSQL installed and started${NC}"
else
    echo -e "${GREEN}✓ PostgreSQL is already installed${NC}"
    # Check if PostgreSQL is running
    if brew services list | grep postgresql | grep started > /dev/null; then
        echo -e "${GREEN}✓ PostgreSQL is running${NC}"
    else
        echo -e "${YELLOW}Starting PostgreSQL...${NC}"
        brew services start postgresql@16
    fi
fi

echo ""
echo -e "${YELLOW}Checking Redis installation...${NC}"
if ! command_exists redis-cli; then
    echo -e "${YELLOW}Redis not found. Installing Redis...${NC}"
    brew install redis
    brew services start redis
    echo -e "${GREEN}✓ Redis installed and started${NC}"
else
    echo -e "${GREEN}✓ Redis is already installed${NC}"
    # Check if Redis is running
    if brew services list | grep redis | grep started > /dev/null; then
        echo -e "${GREEN}✓ Redis is running${NC}"
    else
        echo -e "${YELLOW}Starting Redis...${NC}"
        brew services start redis
    fi
fi

echo ""
echo "========================================="
echo "Setting up database..."
echo "========================================="

# Database setup
DB_NAME="novedb"
DB_USER="nove_user"
DB_PASS="nove_pass_123"

# Check if database exists
if psql -lqt | cut -d \| -f 1 | grep -qw $DB_NAME; then
    echo -e "${GREEN}✓ Database '$DB_NAME' already exists${NC}"
else
    echo -e "${YELLOW}Creating database '$DB_NAME'...${NC}"
    createdb $DB_NAME || true
    psql -d $DB_NAME -c "CREATE USER $DB_USER WITH PASSWORD '$DB_PASS';" || true
    psql -d $DB_NAME -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;" || true
    psql -d $DB_NAME -c "GRANT ALL ON SCHEMA public TO $DB_USER;" || true
    echo -e "${GREEN}✓ Database created successfully${NC}"
fi

echo ""
echo "========================================="
echo "Building the application..."
echo "========================================="

cd "$(dirname "$0")"

# Clean and compile
mvn clean compile

echo ""
echo "========================================="
echo "Configuration Summary"
echo "========================================="
echo "Profile: local (using H2 in-memory database)"
echo "Server Port: 8080"
echo "H2 Console: http://localhost:8080/h2-console"
echo "API Docs: http://localhost:8080/swagger-ui.html"
echo "========================================="
echo ""
echo -e "${GREEN}Setup complete! Starting the application...${NC}"
echo ""

# Run the application with local profile (H2 database)
mvn spring-boot:run -Dspring-boot.run.profiles=local

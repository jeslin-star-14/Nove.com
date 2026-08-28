#!/bin/bash

# Nove.com Backend - Environment Setup Script
# This script sets up the Java and Maven environment variables

echo "Setting up Java 21 environment..."

# Export Java Home
export JAVA_HOME=/opt/homebrew/Cellar/openjdk@21/21.0.12/libexec/openjdk.jdk/Contents/Home
export PATH="$JAVA_HOME/bin:/opt/homebrew/bin:$PATH"

# Verify setup
echo "JAVA_HOME: $JAVA_HOME"
echo ""
echo "Java version:"
java -version
echo ""
echo "Maven version:"
mvn --version
echo ""
echo "Environment setup complete!"
echo ""
echo "To make this permanent, add these lines to your ~/.zshrc:"
echo "export JAVA_HOME=/opt/homebrew/Cellar/openjdk@21/21.0.12/libexec/openjdk.jdk/Contents/Home"
echo "export PATH=\"\$JAVA_HOME/bin:/opt/homebrew/bin:\$PATH\""

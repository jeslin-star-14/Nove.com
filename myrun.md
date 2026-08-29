export JAVA_HOME=/opt/homebrew/Cellar/openjdk@21/21.0.12/libexec/openjdk.jdk/Contents/Home
export PATH="$JAVA_HOME/bin:/opt/homebrew/bin:$PATH"

cd backend

lsof -n -P -iTCP:8080 -sTCP:LISTEN
# if you see a PID, kill it:
# kill <PID>

mvn spring-boot:run -Dspring-boot.run.profiles=local
# Builds the Spring Boot backend from the repo root (used by Render).
# ---- build ----
FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY springboot-backend/pom.xml .
RUN mvn -q -B dependency:go-offline
COPY springboot-backend/src ./src
RUN mvn -q -B package -DskipTests

# ---- run ----
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/tuljai-dairy-1.0.0.jar app.jar
EXPOSE 5000
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=70 -XX:+UseSerialGC -Xss512k -XX:TieredStopAtLevel=1"
ENTRYPOINT ["java", "-jar", "app.jar"]

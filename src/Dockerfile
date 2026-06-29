# Stage 1: Build
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /app

# Copy solution and project files
COPY WhatsAppClone.slnx ./
COPY Domain/WhatsAppClone.Domain.csproj Domain/
COPY Application/WhatsAppClone.Application.csproj Application/
COPY Infrastructure/WhatsAppClone.Infrastructure.csproj Infrastructure/
COPY Persistence/WhatsAppClone.Persistence.csproj Persistence/
COPY API/WhatsAppClone.API.csproj API/

# Restore dependencies
RUN dotnet restore

# Copy everything else and publish
COPY . .
RUN dotnet publish API/WhatsAppClone.API.csproj -c Release -o out

# Stage 2: Runtime
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=build /app/out .
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
ENTRYPOINT ["dotnet", "WhatsAppClone.API.dll"]

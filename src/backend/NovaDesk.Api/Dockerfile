FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /source
COPY src/backend/NovaDesk.Api/NovaDesk.Api.csproj src/backend/NovaDesk.Api/
RUN dotnet restore src/backend/NovaDesk.Api/NovaDesk.Api.csproj
COPY src/backend/NovaDesk.Api/ src/backend/NovaDesk.Api/
RUN dotnet publish src/backend/NovaDesk.Api/NovaDesk.Api.csproj -c Release --no-restore -o /app/publish
FROM mcr.microsoft.com/dotnet/aspnet:10.0
USER root
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=build /app/publish .
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "NovaDesk.Api.dll"]

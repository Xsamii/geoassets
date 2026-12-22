FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY GeoAssets.Api/GeoAssets.Api.csproj GeoAssets.Api/
RUN dotnet restore GeoAssets.Api/GeoAssets.Api.csproj
COPY . .
RUN dotnet publish GeoAssets.Api/GeoAssets.Api.csproj -c Release --no-restore -o /out
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /out .
RUN mkdir -p /app/keys && chown -R $APP_UID /app/keys
ENV ASPNETCORE_HTTP_PORTS=8080
ENV GeoAssets__KeyDirectory=/app/keys
USER $APP_UID
ENTRYPOINT ["dotnet", "GeoAssets.Api.dll"]

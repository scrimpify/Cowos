# Built from the api/ folder: docker build --build-arg PROJECT=Cowos.Api -t cowos-api .
# CI builds linux/arm64 images for the Graviton app server (08 §14).
ARG PROJECT=Cowos.Api

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
ARG PROJECT
WORKDIR /src
COPY . .
RUN dotnet publish src/${PROJECT}/${PROJECT}.csproj -c Release -o /app /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0
ARG PROJECT
ENV ASPNETCORE_HTTP_PORTS=8080 \
    COWOS_ENTRYPOINT=${PROJECT}.dll
WORKDIR /app
COPY --from=build /app .
USER $APP_UID
EXPOSE 8080
# Arguments after the image name reach the program, for example "migrate".
ENTRYPOINT ["sh", "-c", "exec dotnet \"$COWOS_ENTRYPOINT\" \"$@\"", "--"]

# Docker CI demo: GitHub Actions and Jenkins

A minimal Node.js HTTP service with Docker builds in GitHub Actions and Jenkins.

## Run locally

Requires Node.js 20 or newer:

```bash
npm test
npm start
```

Open `http://localhost:3000/` or `http://localhost:3000/health`.

## Build and run with Docker

```bash
docker build -t jk-docker-demo .
docker run --rm -p 3000:3000 jk-docker-demo
```

## Publish to GitHub Container Registry

The workflow in `.github/workflows/docker.yml` runs tests and builds the image for pull requests. Pushes to `main` and version tags (`v*`) build and publish to GHCR using the repository's `GITHUB_TOKEN`; no personal access token is needed. The repository must allow GitHub Actions to write packages.

## Run the Jenkins pipeline

Configure a Jenkins Multibranch Pipeline for this GitHub repository on a Linux agent with Docker installed. Add a Jenkins username/password credential with ID `ghcr-credentials`; use your GitHub username and a personal access token with the `write:packages` scope. The pipeline tests and builds each branch, and publishes the build-number and `latest` tags to GHCR from `main`.

## Push the project to GitHub

Run these commands in Git Bash from the project directory:

```bash
git add .
git commit -m "Add Docker CI pipelines"
git branch -M main
git push -u origin main
```

After the GitHub Actions workflow succeeds on `main`, the image will be available as `ghcr.io/rakshith2886/jk-docker-ci:latest`.

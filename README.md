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

## Publish to Docker Hub

Create a Docker Hub repository named `jk-docker-ci`. In the GitHub repository settings, add these Actions secrets:

- `DOCKERHUB_USERNAME`: your Docker Hub username
- `DOCKERHUB_TOKEN`: a Docker Hub access token

The workflow in `.github/workflows/docker.yml` runs tests and builds the image for pull requests. Pushes to `main` and version tags (`v*`) publish to Docker Hub. Pull requests from forks can still build without registry secrets.

## Run the Jenkins pipeline

Configure a Jenkins Multibranch Pipeline for this GitHub repository on a Linux agent with Docker installed. Add a Jenkins username/password credential with ID `dockerhub-credentials`; use your Docker Hub username and an access token as the password. The pipeline tests and builds each branch, and publishes the build-number and `latest` tags to Docker Hub from `main`.

## Push the project to GitHub

Run these commands in Git Bash from the project directory:

```bash
git add .
git commit -m "Add Docker CI pipelines"
git branch -M main
git push -u origin main
```

After either pipeline succeeds on `main`, the image will be available as `docker.io/<dockerhub-username>/jk-docker-ci:latest`.

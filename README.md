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

## GitHub -> Jenkins -> Docker Hub

Create a Docker Hub repository named `jk-docker-ci`. In Jenkins, create a Pipeline job configured as **Pipeline script from SCM**:

- Repository: `https://github.com/Rakshith2886/jk-docker-ci.git`
- Branch: `*/main`
- Script path: `Jenkinsfile`

Run the first build manually. The Jenkinsfile then polls GitHub every five minutes, tests and builds changes, and publishes build-number and `latest` tags to Docker Hub when `main` changes. Polling is used because `localhost:8080` cannot receive GitHub webhooks.

The Jenkinsfile supports the Windows Jenkins controller at `http://localhost:8080`; Docker Desktop must be running and accessible to the Jenkins service account. Add a Jenkins username/password credential with ID `dockerhub-credentials`; use your Docker Hub username and an access token as the password.

## Push the project to GitHub

Run these commands in Git Bash from the project directory:

```bash
git add .
git commit -m "Add Docker CI pipelines"
git branch -M main
git push -u origin main
```

After either pipeline succeeds on `main`, the image will be available as `docker.io/<dockerhub-username>/jk-docker-ci:latest`.

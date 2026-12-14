pipeline {
  agent any

  options {
    skipDefaultCheckout(true)
  }

  triggers {
    pollSCM('H/5 * * * *')
  }

  environment {
    LOCAL_IMAGE_NAME = 'jk-docker-ci'
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Test') {
      steps {
        sh 'docker run --rm --volume "$WORKSPACE:/app" --workdir /app node:22-alpine npm test'
      }
    }

    stage('Build Docker image') {
      steps {
        sh '''
          docker build \
            --tag "$LOCAL_IMAGE_NAME:$BUILD_NUMBER" \
            --tag "$LOCAL_IMAGE_NAME:latest" \
            .
        '''
      }
    }

    stage('Push to Docker Hub') {
      when {
        expression {
          env.BRANCH_NAME == 'main' ||
          env.GIT_BRANCH == 'main' ||
          env.GIT_BRANCH == 'origin/main' ||
          env.GIT_BRANCH == 'refs/remotes/origin/main'
        }
      }
      steps {
        withCredentials([
          usernamePassword(
            credentialsId: 'dockerhub-credentials',
            usernameVariable: 'DOCKERHUB_USERNAME',
            passwordVariable: 'DOCKERHUB_TOKEN'
          )
        ]) {
          sh '''
            set -e
            IMAGE_NAME="$(printf '%s' "$DOCKERHUB_USERNAME" | tr '[:upper:]' '[:lower:]')/jk-docker-ci"
            trap 'docker logout' EXIT
            printf '%s' "$DOCKERHUB_TOKEN" |
              docker login --username "$DOCKERHUB_USERNAME" --password-stdin
            docker tag "$LOCAL_IMAGE_NAME:$BUILD_NUMBER" "$IMAGE_NAME:$BUILD_NUMBER"
            docker tag "$LOCAL_IMAGE_NAME:latest" "$IMAGE_NAME:latest"
            docker push "$IMAGE_NAME:$BUILD_NUMBER"
            docker push "$IMAGE_NAME:latest"
          '''
        }
      }
    }
  }
}

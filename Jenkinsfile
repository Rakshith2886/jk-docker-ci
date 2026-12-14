pipeline {
  agent any

  options {
    skipDefaultCheckout(true)
  }

  environment {
    IMAGE_NAME = 'ghcr.io/rakshith2886/jk-docker-ci'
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
            --tag "$IMAGE_NAME:$BUILD_NUMBER" \
            --tag "$IMAGE_NAME:latest" \
            .
        '''
      }
    }

    stage('Push to GHCR') {
      when {
        branch 'main'
      }
      steps {
        withCredentials([
          usernamePassword(
            credentialsId: 'ghcr-credentials',
            usernameVariable: 'GHCR_USERNAME',
            passwordVariable: 'GHCR_TOKEN'
          )
        ]) {
          sh '''
            set -e
            trap 'docker logout ghcr.io' EXIT
            printf '%s' "$GHCR_TOKEN" |
              docker login ghcr.io --username "$GHCR_USERNAME" --password-stdin
            docker push "$IMAGE_NAME:$BUILD_NUMBER"
            docker push "$IMAGE_NAME:latest"
          '''
        }
      }
    }
  }
}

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
        bat 'docker run --rm --mount "type=bind,source=%WORKSPACE%,target=/app" --workdir /app node:22-alpine npm test'
      }
    }

    stage('Build Docker image') {
      steps {
        bat '''
          @echo off
          docker build --tag "%LOCAL_IMAGE_NAME%:%BUILD_NUMBER%" --tag "%LOCAL_IMAGE_NAME%:latest" .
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
          script {
            env.DOCKERHUB_IMAGE_NAME = "${env.DOCKERHUB_USERNAME.toLowerCase()}/jk-docker-ci"
          }
          bat '''
            @echo off
            echo %DOCKERHUB_TOKEN%| docker login --username "%DOCKERHUB_USERNAME%" --password-stdin
            if errorlevel 1 goto failed
            docker tag "%LOCAL_IMAGE_NAME%:%BUILD_NUMBER%" "%DOCKERHUB_IMAGE_NAME%:%BUILD_NUMBER%"
            if errorlevel 1 goto failed
            docker tag "%LOCAL_IMAGE_NAME%:latest" "%DOCKERHUB_IMAGE_NAME%:latest"
            if errorlevel 1 goto failed
            docker push "%DOCKERHUB_IMAGE_NAME%:%BUILD_NUMBER%"
            if errorlevel 1 goto failed
            docker push "%DOCKERHUB_IMAGE_NAME%:latest"
            if errorlevel 1 goto failed
            docker logout
            exit /b %ERRORLEVEL%
            :failed
            set "BUILD_RESULT=%ERRORLEVEL%"
            docker logout
            exit /b %BUILD_RESULT%
          '''
        }
      }
    }
  }
}

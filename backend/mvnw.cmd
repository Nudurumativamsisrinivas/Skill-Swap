@REM ----------------------------------------------------------------------------
@REM Licensed to the Apache Software Foundation (ASF) under one
@REM or more contributor license agreements.  See the NOTICE file
@REM distributed with this work for additional information
@REM regarding copyright ownership.  The ASF licenses this file
@REM to you under the Apache License, Version 2.0 (the
@REM "License"); you may not use this file except in compliance
@REM with the License.  You may obtain a copy of the License at
@REM
@REM    https://www.apache.org/licenses/LICENSE-2.0
@REM
@REM Unless required by applicable law or agreed to in writing,
@REM software distributed under the License is distributed on an
@REM "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
@REM KIND, either express or implied.  See the rustic language governing
@REM permissions and limitations under the License.
@REM ----------------------------------------------------------------------------

@REM ----------------------------------------------------------------------------
@REM Maven Start Up Batch script
@REM ----------------------------------------------------------------------------

@IF "%DEBUG%" == "" @ECHO off
@TITLE Maven Wrapper

@SETLOCAL

SET MAVEN_PROJECTBASEDIR=%~dp0
IF NOT "%MAVEN_PROJECTBASEDIR%"=="" SET MAVEN_PROJECTBASEDIR=%MAVEN_PROJECTBASEDIR:~0,-1%

IF NOT "%JAVA_HOME%" == "" GOTO checkJavaHome
FOR %%i IN (java.exe) DO SET JAVA_EXE=%%~$PATH:i
IF NOT "%JAVA_EXE%" == "" GOTO init

:checkJavaHome
SET JAVA_EXE=%JAVA_HOME%\bin\java.exe

:init
IF EXIST "%JAVA_EXE%" GOTO run

ECHO JAVA_HOME is not set and no 'java' command could be found in your PATH. >&2
EXIT /B 1

:run
SET WRAPPER_JAR="%MAVEN_PROJECTBASEDIR%\.mvn\wrapper\maven-wrapper.jar"
SET WRAPPER_LAUNCHER=org.apache.maven.wrapper.MavenWrapperMain

IF EXIST %WRAPPER_JAR% GOTO launch

ECHO Downloading Maven Wrapper...
"%JAVA_EXE%" -Dmaven.home="%MAVEN_PROJECTBASEDIR%\.mvn\wrapper" -cp "%MAVEN_PROJECTBASEDIR%\.mvn\wrapper\*" org.apache.maven.wrapper.MavenWrapperDownloader
IF ERRORLEVEL 1 (
    ECHO Failed to download Maven Wrapper JAR >&2
    EXIT /B 1
)

:launch
"%JAVA_EXE%" %MAVEN_OPTS% -classpath %WRAPPER_JAR% %WRAPPER_LAUNCHER% %*

@echo off
"%JAVA_HOME%\bin\java.exe" -classpath "%~dp0.mvn\wrapper\maven-wrapper.jar" "-Dmaven.multiModuleProjectDirectory=%~dp0" "-Dmaven.wrapper.launcher.properties.file=%~dp0.mvn\wrapper\maven-wrapper.properties" org.apache.maven.wrapper.MavenWrapperMain %*

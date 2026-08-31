# Todo API - Proyecto DevSecOps

**Repositorio GitHub:** https://github.com/george017/todo-api-devsecops.git  
**Docker Hub:** https://hub.docker.com/r/george017/todo-api (`george017/todo-api:1.0.1`)

---

## 1. Pasos para Ejecutar Localmente y con Docker

### Ejecución Local (Node.js)
1. Clonar el repositorio:
   ```bash
   git clone [https://github.com/george017/todo-api-devsecops.git](https://github.com/george017/todo-api-devsecops.git)
   cd todo-api-devsecops

   ### Instalar las dependencias del proyecto:
   npm install

   ### Iniciar el servidor:
   npm start

   La API estará escuchando en http://localhost:3000.

   # Ejecución con Docker
Construir la imagen localmente:
docker build -t todo-api:1.0.1 .
Ejecutar el contenedor local:
docker run -d -p 3000:3000 --name todo-app todo-api:1.0.1
O descargar e iniciar directamente la imagen publicada desde Docker Hub:
docker run -d -p 3000:3000 george017/todo-api:1.0.1

2. Archivos de Configuración Docker
Dockerfile
Se implementó una construcción basada en node:20-alpine actualizando los paquetes del sistema operativo mediante apk update && apk upgrade para garantizar la mitigación de vulnerabilidades a nivel de sistema.

FROM node:20-alpine

# Actualizar paquetes del SO para corregir vulnerabilidades
RUN apk update && apk upgrade

# Directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalación limpia de dependencias de producción
RUN npm ci --only=production

# Copiar el resto del código
COPY . .

# Exponer el puerto de la app
EXPOSE 3000

# Comando de inicio
CMD ["npm", "start"]

.dockerignore
node_modules
npm-debug.log
.git
.gitignore
README.md
.env
sonar-project.properties
3. Evidencias del Análisis de Calidad y Seguridad
Análisis de Calidad con SonarQube
Estado del Quality Gate: Passed

Bugs: 0 (Calificación A)

Vulnerabilidades de código: 0 (Calificación A)

Code Smells: 0 (Calificación A)

Security Hotspots: 3 revisados y catalogados.
Escaneo de Vulnerabilidades con Trivy
Acción de mitigación: Se realizó la remediación de vulnerabilidades en dependencias transitivas mediante la configuración de overrides en el package.json (para paquetería vulnerable como tar y glob) y la reconstrucción con una imagen base Alpine actualizada.

4. Registro de Prompts y Aporte de la IA
Prompt 1 (Remediación en Node.js): "¿Cómo soluciono las vulnerabilidades detectadas por Trivy en dependencias transitivas de Node.js sin romper el proyecto?"

Aporte: Guió la implementación de la sección overrides dentro del package.json para forzar versiones parcheadas de dependencias secundarias.

Prompt 2 (Hardening de Imagen Docker): "¿Cómo reduzco vulnerabilidades a nivel de sistema operativo en un Dockerfile de Node.js?"

Aporte: Recomendó migrar a la distribución minimalista node:20-alpine e incluir RUN apk update && apk upgrade en la construcción.

Prompt 3 (Resolución de Red Docker - SonarQube): "Error Unrecognized option o de conexión al ejecutar sonar-scanner-cli contra SonarQube local en Windows."

Aporte: Proporcionó la estrategia de crear una red interna en Docker (sonar-net) para enlazar el contenedor del escáner con el servidor local de SonarQube evitando fallos de resolución en PowerShell.

5. Reflexión Final
Durante la implementación del flujo DevSecOps, el principal problema encontrado estuvo relacionado con la detección de vulnerabilidades en dependencias heredadas y la configuración de redes entre contenedores en un entorno local con Windows. Para solucionarlo, se corrigieron las versiones vulnerables en el archivo de manifiesto de Node.js, se optó por una imagen base minimalista Alpine y se orquestó una red interna en Docker para el análisis estático. A través de esta práctica, aprendí que la seguridad no debe ser una fase final sino un componente integrado desde la construcción del código. El flujo DevSecOps permite automatizar la detección temprana de fallos (SAST y análisis de contenedores), garantizando que solo código de alta calidad y libre de riesgos conocidos sea desplegado a producción.
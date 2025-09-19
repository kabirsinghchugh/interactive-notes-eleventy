I’ve added a Dockerfile, nginx.conf, and docker-compose.yml to the project and packaged everything into a new tarball. Download it here:

Download project with Docker files (interactive-notes-with-docker.tar.gz)

Below are the deployment steps, rationale and commands you’ll need. I keep this concise and practical; follow them in order.

1) Quick checklist before building

Ensure you have package-lock.json in the repo for reproducible builds. If you don’t, run locally:

npm install

This produces package-lock.json. The Dockerfile handles the absence by running npm install inside the image, but for deterministic builds prefer npm ci/lockfile present.

2) Build the production image (single command)

From the repo root (where the Dockerfile is):

docker build -t interactive-notes:latest .

What this does: multi-stage build — installs Node deps, runs npm run build (which compiles Tailwind and runs Eleventy to dist/), then copies dist/ into a slim nginx:stable-alpine image.

If you want to force a fresh dependency install:

docker build --no-cache -t interactive-notes:latest .

3) Run the container locally

Expose container port 80 to host 8080:

docker run --rm -p 8080:80 --name notes interactive-notes:latest

Open http://localhost:8080 in your browser.

To run detached:

docker run -d -p 8080:80 --name notes interactive-notes:latest
docker logs -f notes

Stop and remove:

docker stop notes && docker rm notes

4) Development workflow with docker-compose

Use the dev service in docker-compose.yml for local development with live Tailwind/Elevnty watch:

docker compose up dev

This mounts your project into the container and runs npm run dev (which runs tailwind:watch + eleventy:serve from package.json). The dev server is exposed on port 8080 by default. Edit files locally; changes appear live.

To build and run the production image via compose:

docker compose up --build -d web
docker compose logs -f web

This runs the multi-stage Dockerfile to produce the web service.

5) Push image to a registry (optional)

Tag and push to Docker Hub:

docker tag interactive-notes:latest your-dockerhub-username/interactive-notes:latest
docker push your-dockerhub-username/interactive-notes:latest

Then deploy that image to any container host (ECS, GCP Cloud Run, DigitalOcean App Platform).

6) Short notes for cloud deployments
	•	Google Cloud Run: push to Google Container Registry or Artifact Registry, then gcloud run deploy --image gcr.io/PROJECT/interactive-notes:latest --platform managed --allow-unauthenticated.
	•	AWS ECS / Fargate: push image to ECR, create task definition referencing the image, and expose port 80 in your service.
	•	DigitalOcean App Platform: can build from GitHub or use the pushed image.
	•	Netlify/Vercel: they build static sites directly from source; you can also push dist/ as a static site — Docker not required for those.

7) Useful tweaks and troubleshooting
	•	If build fails due to missing package-lock.json, run npm install locally first.
	•	If npm run build is slow in Docker, use local dev server for iteration and build only for production.
	•	If you need HTTPS locally, run the container behind a reverse proxy (Caddy) or use ngrok while testing.
	•	To change port mapping, adjust -p hostPort:80 in docker run / docker-compose.yml.

8) Next steps I can provide

I can: produce a minimal Dockerfile variant that bundles Chart.js and KaTeX into the final artifact (single-file image with no external CDN calls), or create a CI pipeline config (GitHub Actions) that builds and pushes the Docker image automatically on main. Which would you like? ￼
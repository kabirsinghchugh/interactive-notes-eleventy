# Welcome to Your Interactive Notes!

Hello! This guide will help you turn your markdown notes into a beautiful, interactive website. Think of this as a magic box that takes your plain text notes and makes them come alive on the web.

You don't need to be a programmer to use this. We'll walk you through every step of the way. Let's get started!

---

## Part 1: Getting Your Computer Ready

To run this project, you'll need a tool called **Docker**.

### What is Docker?

Imagine you have a complex recipe that requires a specific oven, a special kind of pot, and a rare spice. Instead of trying to find all those things, what if you could get a magic box that has everything you need inside it, perfectly set up for that recipe?

That's what Docker does for software. It bundles up everything an application needs to run into a neat little package called a "container." This means you don't have to worry about installing a bunch of complicated things on your computer.

### How to Install Docker

You can download Docker for free from the official website. It includes Docker Compose, which we'll need.

*   [Install Docker for Ubuntu](https://docs.docker.com/engine/install/ubuntu/)

Since you're using a home server, you'll likely be installing Docker on Ubuntu. The link above has the official instructions.

After you've installed it, make sure Docker is running.

---

## Part 2: Getting the Project Files

You'll need to get the project files onto your computer. You probably have them in a folder already. If not, you might have a `.zip` file. If so, make sure to unzip it.

---

## Part 3: Adding Your Notes

This is the fun part! All of your notes will be written in **Markdown**, which is a simple way to format text.

All of your note files need to be placed in the `src/site/notes` folder.

You can create new files in this folder (make sure they end with `.md`), or you can edit the existing `difference-in-differences.md` file to see how it works.

---

## Part 4: Viewing Your Notes on Your Computer (Local Preview)

Before you publish your notes to your server, you'll want to see what they look like on your own computer.

1.  **Open a terminal:** On Ubuntu, you can press `Ctrl+Alt+T`.
2.  **Navigate to the project folder:** Use the `cd` command to change directories. For example, if your project is in a folder called `interactive-notes` on your Desktop, you would type: `cd ~/Desktop/interactive-notes`
3.  **Start the local preview:** Run the following command:
    ```bash
    docker compose up dev
    ```
4.  **View your site:** Open a web browser and go to `http://localhost:8080`. You should see your notes!
5.  **Stop the preview:** When you're done, go back to the terminal and press `Ctrl+C` to stop the local server.

Any changes you make to your notes in the `src/site/notes` folder will automatically show up in your browser.

---

## Part 5: Publishing Your Notes on Your Home Server

This is it! Time to publish your notes for your own use. Since you're using Traefik, we'll need to tell it how to find your new website.

We'll do this by creating a special `docker-compose.override.yml` file. This file adds to the existing `docker-compose.yml` without changing it.

1.  **Create a new file:** In the same folder as `docker-compose.yml`, create a new file named `docker-compose.override.yml`.
2.  **Copy and paste this content into the new file:**

    ```yaml
    version: '3.8'
    services:
      web:
        restart: unless-stopped
        labels:
          - "traefik.enable=true"
          - "traefik.http.routers.notes.rule=Host(`notes.your-domain.com`)" # CHANGE THIS
          - "traefik.http.routers.notes.entrypoints=websecure"
          - "traefik.http.services.notes.loadbalancer.server.port=80"
    ```

3.  **IMPORTANT:** Change `notes.your-domain.com` to the actual domain name you want to use for your notes.

4.  **Start your website:** Run this command in the terminal from your project folder:
    ```bash
    docker compose up -d web
    ```
    The `-d` means it will run in the background.

And that's it! Traefik should now be able to see your website and show it at the domain you configured.

### Updating Your Notes

When you add or change your notes, you'll need to tell your server to update the website. To do this, run these two commands from your project folder:

```bash
docker compose build web
docker compose up -d web
```

This will rebuild the website with your latest changes and then restart it.

---

## Part 6: Troubleshooting

-   **"I get an error when I run `docker compose`"**: Make sure Docker is running. You can check with `sudo systemctl status docker`.
-   **"I can't see my changes on the server"**: Make sure you ran the `docker compose build web` and `docker compose up -d web` commands after you made your changes.

Happy note-taking!

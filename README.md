# Welcome to your Lovable project

![E2E Tests](https://github.com/NACOSHI/wezon-togo-stays/actions/workflows/e2e-tests.yml/badge.svg)
![Docker Build](https://github.com/NACOSHI/wezon-togo-stays/actions/workflows/docker-build.yml/badge.svg)
![iOS Build](https://github.com/NACOSHI/wezon-togo-stays/actions/workflows/ios-build.yml/badge.svg)
![Android Build](https://github.com/NACOSHI/wezon-togo-stays/actions/workflows/android-build.yml/badge.svg)
![Huawei Build](https://github.com/NACOSHI/wezon-togo-stays/actions/workflows/huawei-build.yml/badge.svg)

## Project info

**URL**: https://lovable.dev/projects/722009cd-3f00-445c-806d-4fb66e3ccaab

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/722009cd-3f00-445c-806d-4fb66e3ccaab) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <https://github.com/NACOSHI/wezon-togo-stays.git>

# Step 2: Navigate to the project directory.
cd <wezon-togo-stays>

# Step 3: Install the necessary dependencies.
npm  i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev

add platforms
npx cap add ios and npx cap add android

built the project: nmp run build
sync with natives platforms :npx cap sync

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/722009cd-3f00-445c-806d-4fb66e3ccaab) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)

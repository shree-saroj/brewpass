module.exports = {
  apps: [
    {
      name: "brewpass",
      script: "node_modules/.bin/next",
      args: "start",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "development",
        PORT: 3000,
      },
      env_production: {
        NODE_ENV: "production",
        PORT: 3000,
      },
    },
  ],

  deploy: {
    production: {
      user: "root",
      host: "160.187.211.64", // 👈 your server IP
      ref: "origin/main",
      repo: "https://github.com/YOUR_USERNAME/YOUR_REPO.git",
      path: "/var/www/brewpass_final",

      "pre-deploy-local": "",
      "post-deploy":
        "npm install && npm run build && npx prisma generate && npx prisma db push && pm2 restart ecosystem.config.js --env production",
    },
  },
};
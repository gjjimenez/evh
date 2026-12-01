module.exports = {
  apps: [
    {
      name: "evh",
      script: "node_modules/.bin/next",
      args: "start",
      cwd: "/Users/soporte/Documents/evh-2026/echofy",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
    },
  ],
};

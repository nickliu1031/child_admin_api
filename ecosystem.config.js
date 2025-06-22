module.exports = {
    apps: [{
        name: "child_admin_api",
        script: "./main.js",
        cwd: "./",
        watch: false,
        cron_restart: '50 23 * * *',
        exec_mode: "fork", //cluster , default:fork
        error_file: "./child_admin_api/error.log",
        max_memory_restart: "512M",
        env: {
            NODE_ENV: "production",
        }
    }]
}
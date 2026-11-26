#!/bin/sh

# Start Node.js backend in the background
node /app/dist/server.js &

# Start Nginx in the foreground
nginx -g 'daemon off;'

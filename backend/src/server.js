const app = require('./app');
const db = require('./db');

const port = Number(process.env.PORT || 4000);
const server = app.listen(port, () => console.log(`LabTrack API listening on port ${port}`));

// Docker and Kubernetes send SIGTERM to stop a container: finish requests, then exit
function shutdown() {
  server.close(async () => {
    await db.end();
    process.exit(0);
  });
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Passenger / DirectAdmin startup file. Configure environment variables in DirectAdmin.
import('./server.mjs').catch(error => { console.error(error.message); process.exit(1); });

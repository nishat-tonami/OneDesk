import { env } from './config/env.js';
import app from './app.js';

app.listen(env.port, (err) => {
    if (err) {
        console.error(`Could not start on port ${env.port}: ${err.message}`);
        process.exit(1);
    }
    console.log(`API running on port ${env.port}`);
});
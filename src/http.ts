import { createServer } from './core/server.js';
import { registerTools } from './tools/index.js';
import { serveHttp } from './transports/http.js';

await serveHttp(() => {
    const server = createServer({ name: 'my-mcp', version: '1.0.0' });
    registerTools(server);
    return server;
}, {
    port: Number(process.env.PORT ?? 3000)
});

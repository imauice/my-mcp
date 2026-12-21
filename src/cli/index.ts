#!/usr/bin/env node

import { createServer } from '../core/server.js';
import { serveStdio } from '../transports/stdio.js';
import { registerTools } from '../tools/index.js';

async function main() {
    const server = createServer({
        name: 'my-mcp',
        version: '1.2.0'
    });

    registerTools(server);

    await serveStdio(server);

    console.error('MCP Server running on STDIO');
}

main().catch(error => {
    console.error(error);
    process.exit(1);
});
import { McpServer, createMcpHandler } from '@modelcontextprotocol/server';
import express from 'express';
import { toNodeHandler } from '@modelcontextprotocol/node';
import * as z from 'zod/v4';

import { registerTools } from './tools/index.js';

function buildServer(): McpServer {
    const server = new McpServer({
        name: 'my-mcp',
        version: '1.0.0'
    });

    registerTools(server);

    return server;
}

const app = express();

const handler = createMcpHandler(buildServer);

app.all('/mcp', toNodeHandler(handler));

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

const port = Number(process.env.PORT || 3000);

app.listen(port, '127.0.0.1', () => {
    console.log(`MCP Server running on port ${port}`);
    console.log(`Endpoint: http://localhost:${port}/mcp`);
});
import { createMcpHandler, type McpServer } from '@modelcontextprotocol/server';
import { toNodeHandler } from '@modelcontextprotocol/node';
import express, { type RequestHandler } from 'express';
import type { Server } from 'node:http';

export interface HttpOptions {
    /** TCP port; defaults to PORT or 3000. */
    port?: number;
    /** Bind address. Defaults to loopback to avoid accidental public exposure. */
    host?: string;
    /** MCP endpoint path. Defaults to /mcp. */
    path?: string;
    /** Health endpoint path. Defaults to /health; set false to disable. */
    healthPath?: string | false;
    /** Optional middleware for authentication and authorization. */
    middleware?: RequestHandler[];
}

/**
 * Start a Streamable HTTP MCP server.
 *
 * A factory is required so that each MCP session can have its own McpServer
 * instance. Register your custom tools inside the factory.
 *
 * This helper is suitable for local development. When exposing it remotely,
 * configure TLS, Origin/Host validation, authentication, and rate limiting.
 */
export async function serveHttp(
    createServer: () => McpServer,
    options: HttpOptions = {}
): Promise<Server> {
    const port = options.port ?? Number(process.env.PORT ?? 3000);
    const host = options.host ?? '127.0.0.1';
    const path = options.path ?? '/mcp';
    const healthPath = options.healthPath === undefined ? '/health' : options.healthPath;

    if (!Number.isInteger(port) || port < 0 || port > 65535) {
        throw new RangeError('port must be an integer between 0 and 65535');
    }
    if (!path.startsWith('/')) {
        throw new Error('path must start with /');
    }
    if (healthPath !== false && (!healthPath.startsWith('/') || healthPath === path)) {
        throw new Error('healthPath must start with / and differ from path');
    }

    const app = express();
    const handler = createMcpHandler(createServer);
    app.all(path, ...(options.middleware ?? []), toNodeHandler(handler));

    if (healthPath !== false) {
        app.get(healthPath, (_req, res) => {
            res.json({ status: 'ok' });
        });
    }

    return await new Promise<Server>((resolve, reject) => {
        const listener = app.listen(port, host);
        listener.once('error', reject);
        listener.once('listening', () => {
            listener.removeListener('error', reject);
            resolve(listener);
        });
    });
}

import { McpServer } from '@modelcontextprotocol/server';

export interface ServerOptions {
    name: string;
    version: string;
}

export function createServer(options: ServerOptions): McpServer {
    return new McpServer({
        name: options.name,
        version: options.version
    });
}
import { McpServer } from '@modelcontextprotocol/server';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';

export async function serveStdio(server: McpServer) {
    const transport = new StdioServerTransport();

    await server.connect(transport);

    return transport;
}
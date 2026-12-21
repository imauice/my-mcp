import { McpServer } from '@modelcontextprotocol/server';
import { randomUUID } from 'node:crypto';
import * as z from 'zod/v4';

export function registerUuidTool(server: McpServer) {
    server.registerTool(
        'generate_uuid',
        {
            description: 'Generate a random UUID v4',
            inputSchema: z.object({})
        },
        async () => ({
            content: [{
                type: 'text',
                text: randomUUID()
            }]
        })
    );
}
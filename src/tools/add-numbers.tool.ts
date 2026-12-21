import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';

export function registerAddNumbersTool(server: McpServer) {
    server.registerTool(
        'add_numbers',
        {
            description: 'Add two numbers together',
            inputSchema: z.object({
                a: z.number(),
                b: z.number()
            })
        },
        async ({ a, b }) => ({
            content: [{
                type: 'text',
                text: String(a + b)
            }]
        })
    );
}
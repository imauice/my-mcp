import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import {
    textResponse,
    errorResponse
} from '../utils/response.js';

export function registerCalculateTool(server: McpServer) {
    server.registerTool(
        'calculate',
        {
            description: 'Perform arithmetic calculations',
            inputSchema: z.object({
                a: z.number(),
                b: z.number(),
                operation: z.enum([
                    'add',
                    'subtract',
                    'multiply',
                    'divide'
                ])
            })
        },
        async ({ a, b, operation }) => {
            if (operation === 'divide' && b === 0) {
                return errorResponse('Cannot divide by zero');
            }

            const result = {
                add: () => a + b,
                subtract: () => a - b,
                multiply: () => a * b,
                divide: () => a / b
            }[operation]();

            return textResponse(String(result));
        }
    );
}
import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import {
    jsonResponse,
    errorResponse
} from '../utils/response.js';

export function registerCurrentTimeTool(server: McpServer) {
    server.registerTool(
        'get_current_time',
        {
            description: 'Get current date and time in a specified timezone',
            inputSchema: z.object({
                timezone: z.string()
                    .default('Asia/Bangkok')
                    .describe('IANA timezone, e.g. Asia/Bangkok')
            })
        },
        async ({ timezone }) => {
            try {
                const now = new Date();

                return jsonResponse({
                    timezone,
                    datetime: now.toLocaleString('en-GB', {
                        timeZone: timezone
                    }),
                    utc: now.toISOString()
                });
            } catch {
                return errorResponse('Invalid timezone');
            }
        }
    );
}
import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { jsonResponse } from '../utils/response.js';

export function registerServerInfoTool(server: McpServer) {
    server.registerTool(
        'get_server_info',
        {
            description: 'Get basic server runtime information',
            inputSchema: z.object({})
        },
        async () => {
            return jsonResponse({
                status: 'running',
                uptimeSeconds: Math.floor(process.uptime()),
                timestamp: new Date().toISOString()
            });
        }
    );
}
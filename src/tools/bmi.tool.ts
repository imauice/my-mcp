import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { jsonResponse } from '../utils/response.js';

export function registerBmiTool(server: McpServer) {
    server.registerTool(
        'calculate_bmi',
        {
            description: 'Calculate body mass index (BMI)',
            inputSchema: z.object({
                weight: z.number()
                    .positive()
                    .describe('Weight in kilograms'),
                height: z.number()
                    .positive()
                    .describe('Height in centimeters')
            })
        },
        async ({ weight, height }) => {
            const heightMeters = height / 100;
            const bmi = weight / (heightMeters ** 2);

            return jsonResponse({
                weight,
                height,
                bmi: Number(bmi.toFixed(2))
            });
        }
    );
}
import { McpServer } from '@modelcontextprotocol/server';

import { registerGreetTool } from './greet.tool.js';
import { registerAddNumbersTool } from './add-numbers.tool.js';

export function registerTools(server: McpServer) {
    registerGreetTool(server);
    registerAddNumbersTool(server);
}
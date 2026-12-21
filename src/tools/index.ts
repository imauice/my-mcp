import { McpServer } from '@modelcontextprotocol/server';

import { registerGreetTool } from './greet.tool.js';
import { registerAddNumbersTool } from './add-numbers.tool.js';
import { registerCalculateTool } from './calculate.tool.js';
import { registerCurrentTimeTool } from './current-time.tool.js';
import { registerBmiTool } from './bmi.tool.js';
import { registerUuidTool } from './uuid.tool.js';
import { registerServerInfoTool } from './server-info.tool.js';

export function registerTools(server: McpServer) {

    registerGreetTool(server);
    registerAddNumbersTool(server);
    registerCalculateTool(server);
    registerCurrentTimeTool(server);
    registerBmiTool(server);
    registerUuidTool(server);
    registerServerInfoTool(server);

}
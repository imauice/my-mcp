# My MCP — Starter Library

[![npm version](https://img.shields.io/npm/v/@wachirut/my-mcp)](https://www.npmjs.com/package/@wachirut/my-mcp)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/license/isc-license-txt)

A lightweight TypeScript starter library for building Model Context Protocol (MCP) servers using the official MCP SDK.

**Release:** v1.2.1

- [GitHub repository](https://github.com/imauice/my-mcp)
- [npm package](https://www.npmjs.com/package/@wachirut/my-mcp)

## Features

- Reusable MCP server factory and custom tools with Zod schemas.
- STDIO transport API and bundled Streamable HTTP server.
- Text, JSON and error response helpers.
- Seven optional example tools.
- ESM support and TypeScript declarations.

## Requirements

Node.js 22 or later is recommended, subject to the installed SDK requirements.

## Installation

```bash
npm init -y
npm install @wachirut/my-mcp@1.2.1 zod
```

## Quick start — STDIO

Create `server.mjs`:

```javascript
import { createServer, serveStdio, textResponse } from '@wachirut/my-mcp';
import * as z from 'zod/v4';

const server = createServer({
  name: 'custom-mcp',
  version: '1.0.0'
});

server.registerTool('hello', {
  description: 'Greet someone by name',
  inputSchema: z.object({ name: z.string() })
}, async ({ name }) => textResponse(`Hello, ${name}!`));

await serveStdio(server);
```

Test with MCP Inspector:

```bash
npx @modelcontextprotocol/inspector node server.mjs
```

Select STDIO, connect, list tools and call `hello` with `name` set to `auice`. Expected result: `Hello, auice!`

STDIO servers are launched by the client. Write diagnostic logs to stderr, not stdout.

## Streamable HTTP

The bundled HTTP server exposes the seven example tools. It listens on `127.0.0.1` by default and does not require TLS for local testing.

### Run from the installed npm package

From the project where the package was installed:

```bash
node node_modules/@wachirut/my-mcp/build/http.js
```

This runs the bundled example entry point directly; it is not a public library import or a stable subpath export.

### Run from source

```bash
git clone https://github.com/imauice/my-mcp.git
cd my-mcp
npm install
npm run build
npm run start:http
```

### Endpoints

| Method | URL | Purpose |
| --- | --- | --- |
| MCP transport | `http://localhost:3000/mcp` | Streamable HTTP endpoint |
| GET | `http://localhost:3000/health` | Health check |

Expected health response:

```json
{"status":"ok"}
```

PowerShell health check:

```powershell
Invoke-RestMethod http://localhost:3000/health
```

### Change the port

PowerShell:

```powershell
$env:PORT = '3001'
node node_modules/@wachirut/my-mcp/build/http.js
```

Linux/macOS:

```bash
PORT=3001 node node_modules/@wachirut/my-mcp/build/http.js
```

Update the Inspector endpoint accordingly.

### Test with MCP Inspector

Keep the HTTP server running. In a second terminal:

```bash
npx @modelcontextprotocol/inspector
```

1. Select Streamable HTTP.
2. Enter `http://localhost:3000/mcp` (or the configured port).
3. Connect and list tools.
4. Call `add_numbers` with `a: 10` and `b: 20`. Expected numeric result: 30.

### HTTP client configuration

For clients that support URL-based `mcpServers` configuration:

```json
{
  "mcpServers": {
    "my-mcp-http": {
      "url": "http://localhost:3000/mcp"
    }
  }
}
```

Configuration formats vary by client. A remote client cannot access your machine's localhost directly.

### HTTP limitations and deployment

The bundled HTTP server registers the example tools internally. Custom HTTP server integration is available from source through the reusable `serveHttp()` export (not included in the published v1.2.1 package). The bundled server is intended for local development; before public deployment, configure HTTPS (for example, TLS termination at Nginx), host/origin validation, authentication, authorization and rate limiting. Do not expose the unauthenticated example server publicly.

### Reusable Streamable HTTP API (next release)

Use a server **factory**, not a shared server instance: each client session needs an independent MCP server.

```javascript
import { createServer, serveHttp, textResponse } from '@wachirut/my-mcp';
import * as z from 'zod/v4';

const listener = await serveHttp(() => {
  const server = createServer({ name: 'product-mcp', version: '1.0.0' });
  server.registerTool('hello', {
    description: 'Greet a user',
    inputSchema: z.object({ name: z.string() })
  }, async ({ name }) => textResponse(`Hello, ${name}!`));
  return server;
}, {
  host: '127.0.0.1',
  port: 3000,
  path: '/mcp',
  healthPath: '/health'
});

// Close the HTTP listener when shutting down:
// listener.close();
```

The helper returns Node's HTTP `Server` for lifecycle management. Set `healthPath: false` to disable health checks, and supply `middleware` (Express request handlers) for authentication. For internet deployment, add TLS, Origin/Host validation, authorization and rate limiting at the application or reverse proxy layer. The default bind address is loopback only.

## Example tools

The server factory does not register tools automatically. To enable the bundled tools in a custom STDIO server:

```javascript
import { createServer, serveStdio, registerExampleTools } from '@wachirut/my-mcp';

const server = createServer({ name: 'example-mcp', version: '1.0.0' });
registerExampleTools(server);
await serveStdio(server);
```

| Tool | Description | Inputs |
| --- | --- | --- |
| `greet` | Greet someone | `name` |
| `add_numbers` | Add two numbers | `a`, `b` |
| `calculate` | Basic arithmetic | `a`, `b`, `operation` |
| `get_current_time` | Local time in a timezone | `timezone` |
| `calculate_bmi` | Calculate BMI | `weight` (kg), `height` (cm) |
| `generate_uuid` | Generate a UUID v4 | None |
| `get_server_info` | Example server information | None |

## CLI

Run the bundled STDIO server:

```bash
npx -y @wachirut/my-mcp@1.2.1
```

Example client configuration:

```json
{
  "mcpServers": {
    "my-mcp": {
      "command": "npx",
      "args": ["-y", "@wachirut/my-mcp@1.2.1"]
    }
  }
}
```

On Windows, some clients may require `npx.cmd` or a command-shell wrapper.

## Public API

| Export | Purpose |
| --- | --- |
| `createServer(options)` | Create an MCP server without example tools |
| `ServerOptions` | TypeScript server configuration type |
| `serveStdio(server)` | Connect a server to STDIO |
| `serveHttp(factory, options)` | Serve custom MCP tools over Streamable HTTP (next release) |
| `HttpOptions` | TypeScript HTTP transport configuration type (next release) |
| `registerExampleTools(server)` | Register seven example tools |
| `textResponse(text)` | Create a text tool result |
| `jsonResponse(data)` | Serialize JSON into a text tool result |
| `errorResponse(message)` | Create an error tool result |

`jsonResponse` returns serialized text, not MCP structured content.

## Development from source

```bash
npm install
npm run typecheck
npm run build
npm start
```

Test the CLI:

```bash
npx @modelcontextprotocol/inspector node build/cli/index.js
```

## Project structure

```text
src/
├── index.ts              # Public library exports
├── core/server.ts        # Server factory
├── transports/stdio.ts   # STDIO transport
├── transports/http.ts    # Reusable Streamable HTTP transport
├── utils/response.ts     # Response helpers
├── tools/                # Modular example tools
│   └── index.ts          # Tool registration
├── cli/index.ts          # Bundled STDIO CLI
└── http.ts               # HTTP example entry point
```

## Packaging and release checklist

The generated `build/` directory is excluded from Git but included in the npm package. The `prepack` script compiles TypeScript before packaging.

- Run `npm run typecheck` and `npm run build`.
- Test the CLI and all example tools with MCP Inspector.
- Test the HTTP server and health endpoint separately.
- Add and run automated tests (`npm test`).
- Run `npm pack --dry-run` and inspect entry points and declarations.
- Run `npm pack` and install the tarball in a separate project.
- Verify public imports, CLI and HTTP execution before publishing.
- Publish only when the release is ready.

## Roadmap

- [x] Reusable Streamable HTTP transport API (source; next release).
- [ ] Unit and integration tests.
- [ ] Project generator CLI.
- [ ] Resource and prompt examples.
- [ ] Production security and deployment guidance.

## MCP Registry

This package is primarily a developer library distributed through npm. Publishing to the official MCP Registry is optional and separate from npm publishing. Registry registration is not required to build or run a server using this library.

## License

ISC

## Author

wachirut

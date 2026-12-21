# My MCP — Starter Library

[![npm version](https://img.shields.io/npm/v/@wachirut/my-mcp)](https://www.npmjs.com/package/@wachirut/my-mcp)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/license/isc-license-txt)

A lightweight TypeScript starter library for building Model Context Protocol (MCP) servers using the official MCP SDK.

> This README describes the planned v1.2.0 release. The library API is under development; install v1.2.0 from npm only after it has been published.

## Features

- Create custom MCP servers with a reusable server factory.
- Register custom tools using Zod schemas.
- Serve local MCP clients over STDIO.
- Run the bundled Streamable HTTP example server from source.
- Use standard text, JSON and error response helpers.
- Optionally register seven built-in example tools.
- TypeScript declarations and ESM support.

## Installation

After v1.2.0 is published:

```bash
npm install @wachirut/my-mcp@1.2.0 zod
```

Use a Node.js version supported by the installed MCP SDK. Node.js 22 or later is recommended for this project.

## Quick start

Create an ESM file named `server.mjs`:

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

Test using MCP Inspector:

```bash
npx @modelcontextprotocol/inspector node server.mjs
```

STDIO servers are launched by the client. Write diagnostic logs to stderr, not stdout, to avoid corrupting protocol messages.

## Example tools

The server factory does not register tools automatically. To enable the bundled tools:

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
| `get_current_time` | Get local time in a timezone | `timezone` |
| `calculate_bmi` | Calculate BMI | `weight` (kg), `height` (cm) |
| `generate_uuid` | Generate a UUID v4 | None |
| `get_server_info` | Return example server information | None |

## CLI

Run the bundled STDIO server (after release):

```bash
npx -y @wachirut/my-mcp@1.2.0
```

Example configuration for clients supporting `mcpServers`:

```json
{
  "mcpServers": {
    "my-mcp": {
      "command": "npx",
      "args": ["-y", "@wachirut/my-mcp@1.2.0"]
    }
  }
}
```

Client configuration varies by application. On Windows, some clients may require `npx.cmd` or a command-shell wrapper.

## Public API

| Export | Purpose |
| --- | --- |
| `createServer(options)` | Create an MCP server without example tools |
| `ServerOptions` | TypeScript server configuration type |
| `serveStdio(server)` | Connect a server to STDIO |
| `registerExampleTools(server)` | Register the seven example tools |
| `textResponse(text)` | Create a text tool result |
| `jsonResponse(data)` | Serialize JSON into a text tool result |
| `errorResponse(message)` | Create an error tool result |

`jsonResponse` returns serialized text, not MCP structured content. `serveHttp()` is planned and is not yet part of the public library API.

## Development from source

From the project directory:

```bash
npm install
npm run typecheck
npm run build
npm start
```

Test the bundled CLI:

```bash
npx @modelcontextprotocol/inspector node build/cli/index.js
```

### Streamable HTTP example

```bash
npm run build
npm run start:http
```

Default local endpoint: `http://localhost:3000/mcp`

Health check: `http://localhost:3000/health`

Open MCP Inspector, select Streamable HTTP, and enter the endpoint. Keep the HTTP server running while testing.

Before exposing the endpoint publicly, configure HTTPS, host/origin validation, authentication and authorization where needed, and rate limiting. The example is not a production security configuration.

## Project structure

```text
src/
├── index.ts              # Public library exports
├── core/server.ts        # Server factory
├── transports/stdio.ts   # STDIO transport
├── utils/response.ts     # Response helpers
├── tools/                # Modular example tools
│   └── index.ts          # Tool registration
├── cli/index.ts          # Bundled STDIO CLI
└── http.ts               # HTTP example entry point
```

## Release checklist

- Run `npm run typecheck` and `npm run build`.
- Test the CLI and all example tools with MCP Inspector.
- Test the HTTP example separately.
- Add and run automated tests (`npm test`).
- Run `npm pack --dry-run` and inspect the packaged entry points and declarations.
- Run `npm pack` and install the generated tarball in a separate test project.
- Verify imports and CLI execution before publishing.
- Publish with `npm publish` only when the release is ready.

## Roadmap

- [ ] Complete reusable Streamable HTTP transport API.
- [ ] Add unit and integration tests.
- [ ] Add project generator CLI.
- [ ] Add resource and prompt examples.
- [ ] Add production security and deployment guidance.

## MCP Registry

This package is intended primarily as a developer library distributed through npm. Publishing to the official MCP Registry is optional and separate from npm publishing. Registry registration is not required to build or run a server using this library.

## License

ISC

## Author

wachirut

// The MCP client parts the tests use, resolved from this folder's own node_modules (npm ci here), so the hub itself
// stays free of dependencies. test/astras-pet-os-mcp-test-20261026.mjs imports this file. Claude Opus 5.5, 2026-10-26.
// 2026-11-28: the relay test (test/astras-pet-os-mcp-relay-test-20261128.mjs) also builds stand-in pet servers with
// McpServer and zod, and waits for tools/list_changed. Later the same day: a low-level Server stand-in that answers like
// REA 6.9.0 (structured content that does not match its own output schema), and a raw tools/call that checks nothing.
export { Client } from '@modelcontextprotocol/sdk/client/index.js';
export { StdioClientTransport, getDefaultEnvironment } from '@modelcontextprotocol/sdk/client/stdio.js';
export { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
export { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
export { Server } from '@modelcontextprotocol/sdk/server/index.js';
export {
  ToolListChangedNotificationSchema, ListToolsRequestSchema, CallToolRequestSchema, CallToolResultSchema,
} from '@modelcontextprotocol/sdk/types.js';
export { z } from 'zod';

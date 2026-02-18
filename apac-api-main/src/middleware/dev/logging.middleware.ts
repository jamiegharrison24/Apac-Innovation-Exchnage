import { Request, Response, NextFunction } from 'express';

// Color codes
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m'
};

export const loggingMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  const timestamp = new Date().toISOString();
  
  // Log incoming request in yellow (processing)
  console.log(`${colors.yellow}[${timestamp}] → ${req.method} ${req.url}${colors.reset}`);
  
  // Store request details for error logging
  const requestDetails = {
    headers: req.headers,
    body: req.body && Object.keys(req.body).length > 0 ? req.body : undefined,
    query: req.query && Object.keys(req.query).length > 0 ? req.query : undefined,
    params: req.params && Object.keys(req.params).length > 0 ? req.params : undefined
  };
  
  // Capture the original res.json and res.send methods
  const originalJson = res.json;
  const originalSend = res.send;
  
  // Track if response has been logged
  let responseLogged = false;
  
  const logResponse = (data: unknown) => {
    if (responseLogged) return; // Prevent double logging
    responseLogged = true;
    
    const duration = Date.now() - start;
    const status = res.statusCode;
    
    if (status >= 200 && status < 400) {
      // Success - green log with minimal info
      console.log(`${colors.green}[${new Date().toISOString()}] ✓ ${req.method} ${req.url} - ${status} - ${duration}ms${colors.reset}`);
    } else if (status >= 400) {
      // Error - red log with full details
      console.log(`${colors.red}[${new Date().toISOString()}] ✗ ${req.method} ${req.url} - ${status} - ${duration}ms${colors.reset}`);
      console.log(`${colors.red}━━━━━━━━━━━━━━━━ ERROR DETAILS ━━━━━━━━━━━━━━━━${colors.reset}`);
      console.log(`${colors.cyan}Request:${colors.reset}`);
      if (requestDetails.headers) console.log(`  ${colors.gray}Headers:${colors.reset}`, requestDetails.headers);
      if (requestDetails.body) console.log(`  ${colors.gray}Body:${colors.reset}`, requestDetails.body);
      if (requestDetails.query) console.log(`  ${colors.gray}Query:${colors.reset}`, requestDetails.query);
      if (requestDetails.params) console.log(`  ${colors.gray}Params:${colors.reset}`, requestDetails.params);
      console.log(`${colors.cyan}Response:${colors.reset}`);
      console.log(`  ${colors.gray}Status:${colors.reset}`, status);
      console.log(`  ${colors.gray}Data:${colors.reset}`, data);
      console.log(`${colors.red}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
    }
  };
  
  res.json = function(data) {
    logResponse(data);
    return originalJson.call(this, data);
  };
  
  res.send = function(data) {
    logResponse(data);
    return originalSend.call(this, data);
  };
  
  next();
};
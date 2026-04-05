const rateLimit = require('express-rate-limit');

// General rate limiter
const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 500, // limit each IP to 500 requests per windowMs (increased for dashboard polling)
    skip: (req) => {
        const skipPaths = [
            '/status', '/heartbeat', '/iot', '/api/iot-status', 
            '/api/alerts', '/api/iot-status'
        ];
        return skipPaths.some(path => req.path.includes(path));
    }
});

// IoT specific rate limiting (more permissive for NodeMCU heartbeats)
const iotLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 120, // 2 requests per second allowed
    message: { message: "IoT telemetry rate limit exceeded" }
});

// Specific Scan rate limit to prevent abuse
const startScanLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // Limit each IP to 10 scans per hour
    message: { message: "Too many scan requests from this IP, please try again after an hour." }
});

module.exports = {
    generalLimiter,
    iotLimiter,
    startScanLimiter
};

// Country coordinate data (longitude, latitude)
const COUNTRY_COORDS = {
    'Russia':         [37.6173,  55.7558],
    'China':          [116.4074, 39.9042],
    'United States':  [-95.7129, 37.0902],
    'India':          [78.9629,  20.5937],
    'Germany':        [10.4515,  51.1657],
    'United Kingdom': [-3.4360,  55.3781],
    'Brazil':         [-51.9253, -14.235],
    'Iran':           [53.6880,  32.4279],
    'North Korea':    [127.5101, 40.3399],
    'Ukraine':        [31.1656,  48.3794],
    'France':         [2.3522,   48.8566],
    'Japan':          [138.2529, 36.2048],
    'South Korea':    [127.7669, 35.9078],
    'Australia':      [133.7751,-25.2744],
    'Canada':         [-106.346, 56.1304],
    'Netherlands':    [5.2913,   52.1326],
    'Romania':        [24.9668,  45.9432],
    'Pakistan':       [69.3451,  30.3753],
    'Vietnam':        [108.277,  14.0583],
    'Nigeria':        [8.6753,   9.0820],
    'Singapore':      [103.8198, 1.3521],
    'Turkey':         [35.2433,  38.9637],
    'Saudi Arabia':   [45.0792,  23.8859],
    'Israel':         [34.8516,  31.0461],
    'Mexico':         [-102.552, 23.6345],
};

const ATTACK_TYPES = [
    'Port Scan',
    'Brute Force',
    'DDoS Attempt',
    'Malware Communication',
    'SQL Injection',
    'Phishing Campaign',
    'Ransomware Beacon',
    'Zero-Day Exploit',
    'Credential Stuffing',
    'Suspicious Traffic',
];

const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
const SEVERITY_WEIGHTS = [0.3, 0.4, 0.2, 0.1]; // Probability distribution

const countries = Object.keys(COUNTRY_COORDS);

function weightedRandom(items, weights) {
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < items.length; i++) {
        r -= weights[i];
        if (r <= 0) return items[i];
    }
    return items[items.length - 1];
}

function generateEvent() {
    let source, target;
    do {
        source = countries[Math.floor(Math.random() * countries.length)];
        target = countries[Math.floor(Math.random() * countries.length)];
    } while (source === target);

    const attackType = ATTACK_TYPES[Math.floor(Math.random() * ATTACK_TYPES.length)];
    const severity   = weightedRandom(SEVERITIES, SEVERITY_WEIGHTS);

    return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        sourceCountry: source,
        targetCountry: target,
        sourceCoords: COUNTRY_COORDS[source],
        targetCoords: COUNTRY_COORDS[target],
        attackType,
        severity,
        timestamp: new Date().toISOString(),
    };
}

// GET /api/threat-map/events  —  returns a batch of simulated events
const getEvents = (req, res) => {
    const count = parseInt(req.query.count) || 20;
    const events = Array.from({ length: Math.min(count, 50) }, generateEvent);
    res.json(events);
};

// GET /api/threat-map/stream  —  SSE endpoint for real-time events
const streamEvents = (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const sendEvent = () => {
        const evt = generateEvent();
        res.write(`data: ${JSON.stringify(evt)}\n\n`);
    };

    // Send an initial burst
    for (let i = 0; i < 3; i++) sendEvent();

    // Then send one every 2–5 seconds
    const interval = setInterval(() => {
        if (Math.random() > 0.3) sendEvent();
    }, 2500);

    req.on('close', () => clearInterval(interval));
};

// GET /api/threat-map/stats  —  aggregate statistics
const getStats = (req, res) => {
    // Simulate persistent counters (in a real system, these would come from DB)
    const base = Math.floor(Date.now() / 60000); // changes every minute
    res.json({
        totalAttacks:     1200 + (base % 500),
        mostTargeted:     'United States',
        topSource:        'China',
        topAttackType:    'Port Scan',
        criticalCount:    Math.floor(Math.random() * 30) + 5,
        highCount:        Math.floor(Math.random() * 80) + 30,
        mediumCount:      Math.floor(Math.random() * 150) + 80,
        lowCount:         Math.floor(Math.random() * 200) + 100,
    });
};

module.exports = { getEvents, streamEvents, getStats };

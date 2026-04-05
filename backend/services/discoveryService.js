const { exec } = require('child_process');
const net = require('net');

let cachedDevices = null;
let lastScanTime = 0;
const CACHE_DURATION = 60000; // 60 seconds

const commonPorts = [21, 22, 80, 443, 3306, 8080];

/**
 * Scan a single port on an IP
 */
const scanPort = (ip, port, timeout = 500) => {
    return new Promise((resolve) => {
        const socket = new net.Socket();
        let status = 'closed';

        socket.setTimeout(timeout);
        socket.on('connect', () => {
            status = 'open';
            socket.destroy();
        });
        socket.on('timeout', () => {
            socket.destroy();
        });
        socket.on('error', () => {
            socket.destroy();
        });
        socket.on('close', () => {
            resolve({ port, status });
        });

        socket.connect(port, ip);
    });
};

/**
 * Scan all common ports for a device
 */
const scanDevicePorts = async (ip) => {
    const results = await Promise.all(commonPorts.map(port => scanPort(ip, port)));
    return results.filter(r => r.status === 'open').map(r => r.port);
};

/**
 * Parse ARP table output (Windows format)
 */
const parseArpOutput = (output) => {
    const lines = output.split('\n');
    const devices = [];

    // Windows arp -a output usually looks like:
    // Interface: 192.168.1.55 --- 0x13
    //   Internet Address      Physical Address      Type
    //   192.168.1.1           00-11-22-33-44-55     dynamic

    lines.forEach(line => {
        const match = line.trim().match(/^(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\s+([0-9a-fA-F-]{17})\s+(\w+)/);
        if (match) {
            devices.push({
                ip: match[1],
                mac: match[2].replace(/-/g, ':').toUpperCase(),
                type: match[3],
                status: 'online'
            });
        }
    });

    return devices;
};

/**
 * Execute network discovery
 */
const discoverDevices = () => {
    return new Promise((resolve, reject) => {
        exec('arp -a', async (error, stdout, stderr) => {
            if (error) {
                console.error(`ARP Scan Error: ${error.message}`);
                return reject(error);
            }

            try {
                const foundDevices = parseArpOutput(stdout);

                // For each found device, perform a quick port scan
                const enrichedDevices = await Promise.all(
                    foundDevices.map(async (dev) => {
                        const openPorts = await scanDevicePorts(dev.ip);
                        return {
                            ...dev,
                            hostname: dev.ip === '192.168.1.1' ? 'Router' : 'Network Node',
                            vendor: 'Generic', // Would need an OUI lookup table for real implementation
                            openPorts
                        };
                    })
                );

                cachedDevices = enrichedDevices;
                lastScanTime = Date.now();
                resolve(enrichedDevices);
            } catch (err) {
                reject(err);
            }
        });
    });
};

const getCachedResults = () => {
    if (cachedDevices && (Date.now() - lastScanTime < CACHE_DURATION)) {
        return cachedDevices;
    }
    return null;
};

module.exports = {
    discoverDevices,
    getCachedResults
};

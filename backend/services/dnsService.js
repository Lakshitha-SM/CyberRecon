const dns = require('dns').promises;

const getDnsRecords = async (domain) => {
    const timeout = 10000; // 10 seconds
    const withTimeout = (promise) => Promise.race([
        promise,
        new Promise((_, reject) => setTimeout(() => reject(new Error('DNS timeout')), timeout))
    ]);

    try {
        const records = {};
        records.A = await withTimeout(dns.resolve4(domain)).catch(() => []);
        records.AAAA = await withTimeout(dns.resolve6(domain)).catch(() => []);
        records.CNAME = await withTimeout(dns.resolveCname(domain)).catch(() => []);
        records.MX = await withTimeout(dns.resolveMx(domain)).catch(() => []);
        records.TXT = await withTimeout(dns.resolveTxt(domain)).catch(() => []);
        records.NS = await withTimeout(dns.resolveNs(domain)).catch(() => []);

        return records;
    } catch (error) {
        return { error: error.message };
    }
};

module.exports = { getDnsRecords };

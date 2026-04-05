const axios = require('axios');

const detectTechnology = async (url) => {
    try {
        const response = await axios.get(url, { timeout: 5000 });
        const headers = response.headers;
        const body = response.data;

        const techs = [];

        // Extract from headers
        if (headers['server']) {
            const server = headers['server'].toLowerCase();
            const versionMatch = server.match(/\d+\.\d+(\.\d+)?/);

            let name = server.split('/')[0];
            if (server.includes('nginx')) name = 'Nginx';
            if (server.includes('apache')) name = 'Apache';
            if (server.includes('cloudflare')) name = 'Cloudflare';
            if (server.includes('microsoft-iis')) name = 'IIS';
            if (server.includes('litespeed')) name = 'LiteSpeed';

            techs.push({
                name: name,
                version: versionMatch ? versionMatch[0] : null,
                raw: headers['server'],
                type: 'Server'
            });
        }

        if (headers['x-powered-by']) {
            const val = headers['x-powered-by'].toLowerCase();
            let name = headers['x-powered-by'];
            if (val.includes('php')) name = 'PHP';
            if (val.includes('express')) name = 'Express.js';
            if (val.includes('asp.net')) name = 'ASP.NET';

            techs.push({ name: name, type: 'Runtime' });
        }

        // Cookie checks
        const cookies = headers['set-cookie'] ? headers['set-cookie'].join(';').toLowerCase() : '';
        if (cookies.includes('phpsessid')) techs.push({ name: 'PHP', type: 'Language' });
        if (cookies.includes('jsessionid')) techs.push({ name: 'Java/JSP', type: 'Language' });
        if (cookies.includes('asp.net_sessionid')) techs.push({ name: 'ASP.NET', type: 'Framework' });

        // Body checks (Lowercased for case-insensitive matching)
        const lowBody = body.toLowerCase();
        if (lowBody.includes('wp-content') || lowBody.includes('wordpress')) techs.push({ name: 'WordPress', type: 'CMS' });
        if (lowBody.includes('_next')) techs.push({ name: 'Next.js', type: 'Framework' });
        if (lowBody.includes('react')) techs.push({ name: 'React', type: 'Library' });
        if (lowBody.includes('tailwind')) techs.push({ name: 'Tailwind CSS', type: 'Styling' });
        if (lowBody.includes('bootstrap')) techs.push({ name: 'Bootstrap', type: 'Styling' });
        if (lowBody.includes('google-analytics') || lowBody.includes('gtag')) techs.push({ name: 'Google Analytics', type: 'Analytics' });
        if (lowBody.includes('cloudflare')) techs.push({ name: 'Cloudflare', type: 'CDN' });
        if (lowBody.includes('jquery')) techs.push({ name: 'jQuery', type: 'Library' });
        if (lowBody.includes('drupal')) techs.push({ name: 'Drupal', type: 'CMS' });
        if (lowBody.includes('joomla')) techs.push({ name: 'Joomla', type: 'CMS' });

        // deduplicate
        const uniqueTechs = Array.from(new Set(techs.map(t => JSON.stringify(t)))).map(s => JSON.parse(s));

        return uniqueTechs;
    } catch (error) {
        return { error: error.message };
    }
};

module.exports = { detectTechnology };

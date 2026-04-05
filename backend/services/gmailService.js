const { google } = require('googleapis');
const path = require('path');
const fs = require('fs');

class GmailService {
    constructor() {
        this.scopes = [
            'https://www.googleapis.com/auth/gmail.readonly',
            'https://www.googleapis.com/auth/gmail.modify'
        ];
        
        // Initial check if credentials exist
        this.checkInit();
    }

    checkInit() {
        if (this.enabled) return;
        
        const credentialsPath = path.join(__dirname, '../config/gmail-credentials.json');
        if (fs.existsSync(credentialsPath)) {
            const credentials = JSON.parse(fs.readFileSync(credentialsPath));
            const { client_secret, client_id, redirect_uris } = credentials.web || credentials.installed;
            this.oauth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris[0]);
            this.enabled = true;
        }
    }

    /**
     * Safe authorization check — returns false instead of throwing.
     * Use this before calling API methods to avoid uncaught errors.
     */
    isAuthorized() {
        this.checkInit();
        return !!(this.oauth2Client &&
                  this.oauth2Client.credentials &&
                  this.oauth2Client.credentials.access_token);
    }

    getAuthUrl() {
        this.checkInit();
        if (!this.enabled) throw new Error('Gmail Service not configured. Please ensure gmail-credentials.json exists in backend/config/');
        return this.oauth2Client.generateAuthUrl({
            access_type: 'offline',
            scope: this.scopes,
            prompt: 'consent'
        });
    }

    async setToken(code) {
        const { tokens } = await this.oauth2Client.getToken(code);
        this.oauth2Client.setCredentials(tokens);
        return tokens;
    }

    async listMessages(userId = 'me') {
        this.checkInit();
        if (!this.oauth2Client || !this.oauth2Client.credentials || !this.oauth2Client.credentials.access_token) {
            throw new Error('Gmail not authorized');
        }

        const gmail = google.gmail({ version: 'v1', auth: this.oauth2Client });
        const res = await gmail.users.messages.list({
            userId,
            maxResults: 25,
            q: 'label:INBOX'
        });

        const messages = res.data.messages || [];
        const detailedMessages = await Promise.all(messages.map(async (msg) => {
            const detailedMsg = await gmail.users.messages.get({
                userId,
                id: msg.id
            });

            const headers = detailedMsg.data.payload.headers;
            return {
                id: msg.id,
                sender: headers.find(h => h.name === 'From')?.value || 'Unknown',
                subject: headers.find(h => h.name === 'Subject')?.value || '(No Subject)',
                snippet: detailedMsg.data.snippet,
                date: detailedMsg.data.internalDate
            };
        }));

        return detailedMessages;
    }

    async deleteMessage(id, userId = 'me') {
        if (!this.oauth2Client || !this.oauth2Client.credentials.access_token) {
            console.log(`MOCK: Deleted email ${id}`);
            return { status: 'deleted' };
        }

        const gmail = google.gmail({ version: 'v1', auth: this.oauth2Client });
        await gmail.users.messages.trash({
            userId,
            id
        });
        return { status: 'success' };
    }
}

module.exports = new GmailService();

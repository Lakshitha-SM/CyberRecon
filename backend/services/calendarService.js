const { google } = require('googleapis');
const path = require('path');

// NOTE: This usually requires a service account or OAuth2 token.
// For the purpose of this integration, we'll implement the structure
// and mock the actual API call if credentials are missing.

class CalendarService {
    constructor() {
        this.enabled = false;
        try {
            // Placeholder for credentials path
            const KEY_PATH = path.join(__dirname, '../config/calendar-credentials.json');
            // If exists, initialize real client
            // this.auth = new google.auth.GoogleAuth({ keyFile: KEY_PATH, scopes: ['https://www.googleapis.com/auth/calendar'] });
            this.enabled = false; 
        } catch (e) {
            console.warn('Calendar Service: Credentials not found, running in MOCK mode.');
        }
    }

    async createReminder(datetime, incidentType, userEmail = 'victim@example.com') {
        const event = {
            summary: `Cybercrime Follow-up: ${incidentType}`,
            location: 'Official Cybercrime Portal (https://cybercrime.gov.in)',
            description: `Follow-up reminder for the reported ${incidentType} incident. Ensure all evidence is ready for the portal submission.`,
            start: {
                dateTime: new Date(datetime).toISOString(),
                timeZone: 'Asia/Kolkata',
            },
            end: {
                dateTime: new Date(new Date(datetime).getTime() + 30 * 60000).toISOString(),
                timeZone: 'Asia/Kolkata',
            },
            reminders: {
                useDefault: false,
                overrides: [
                    { method: 'email', minutes: 24 * 60 },
                    { method: 'popup', minutes: 30 },
                ],
            },
        };

        if (this.enabled) {
            // Real implementation would go here:
            // const calendar = google.calendar({ version: 'v3', auth: this.auth });
            // return await calendar.events.insert({ calendarId: 'primary', resource: event });
        }

        console.log('MOCK Calendar Event Created:', event);
        return { status: 'success', eventId: 'mock-event-id', link: 'https://calendar.google.com' };
    }
}

module.exports = new CalendarService();

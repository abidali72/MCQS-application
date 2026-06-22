export interface ContactData {
    name: string;
    email: string;
    subject: string;
    message: string;
}

export interface ReportData {
    name?: string;
    email?: string;
    type: 'bug' | 'content' | 'user' | 'other';
    description: string;
    files?: File[];
}

export const supportService = {
    submitContact: async (data: ContactData): Promise<{ success: boolean; message: string }> => {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                console.log('Contact form submitted:', data);
                resolve({ success: true, message: 'Message sent successfully!' });
            }, 1500);
        });
    },

    submitReport: async (data: ReportData): Promise<{ success: boolean; message: string }> => {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                console.log('Report submitted:', data);
                resolve({ success: true, message: 'Report submitted successfully!' });
            }, 2000);
        });
    }
};

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';

@Injectable()
export class LlmService implements OnModuleInit {
    private readonly logger = new Logger(LlmService.name);
    private genAI: GoogleGenerativeAI;
    private model: GenerativeModel;
    private isEnabled = false;

    constructor(private configService: ConfigService) { }

    onModuleInit() {
        const apiKey = this.configService.get<string>('GEMINI_API_KEY');
        if (apiKey && apiKey !== 'YOUR_API_KEY_HERE') {
            this.genAI = new GoogleGenerativeAI(apiKey);
            this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // Use Flash for speed/cost
            this.isEnabled = true;
            this.logger.log('LlmService initialized with Gemini-1.5-Flash 🚀');
        } else {
            this.logger.warn('GEMINI_API_KEY not provided. Smart Bot features will be disabled (or mocked).');
        }
    }

    async generateText(prompt: string): Promise<string> {
        if (!this.isEnabled) {
            return "I'm sorry, my AI brain is currently offline. Please contact admin.";
        }

        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text();
        } catch (error) {
            this.logger.error('Failed to generate content from Gemini', error);
            return "I'm having trouble thinking right now. Please try again later.";
        }
    }

    /**
     * Extracts structured JSON from natural language using the LLM.
     * Useful for intent classification and entity extraction.
     */
    async extractStructuredData(prompt: string): Promise<any> {
        if (!this.isEnabled) {
            this.logger.warn('LLM Disabled. Using Smart Mock for demo purposes.');
            return this.mockExtract(prompt);
        }

        try {
            // Force JSON response via prompt engineering
            const jsonPrompt = `${prompt}\n\nIMPORTANT: Respond ONLY with valid JSON. Do not add markdown formatting like \`\`\`json.`;
            const result = await this.model.generateContent(jsonPrompt);
            const text = result.response.text();

            // Clean up potential markdown code blocks if the model ignores instruction
            const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();

            return JSON.parse(cleanText);
        } catch (error) {
            this.logger.error('Failed to parse structured data from Gemini', error);
            return this.mockExtract(prompt);
        }
    }

    private mockExtract(prompt: string): any {
        const lowerPrompt = prompt.toLowerCase();

        // Mock Case 1: Apartment Search
        if (lowerPrompt.includes('apartment') && lowerPrompt.includes('budget')) {
            return {
                intent: 'SEARCH',
                entities: {
                    category: '3 bedroom apartment',
                    location: 'Independence Layout',
                    budget: 2000000
                },
                confidence: 0.95
            };
        }

        // Mock Case 2: Mechanic Search
        if (lowerPrompt.includes('mechanic') && (lowerPrompt.includes('urgent') || lowerPrompt.includes('new haven'))) {
            return {
                intent: 'SEARCH',
                entities: {
                    category: 'generator mechanic',
                    location: 'New Haven',
                    budget: null
                },
                confidence: 0.92
            };
        }

        return null; // Unknown
    }
}

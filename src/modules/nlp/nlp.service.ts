
import { Injectable } from '@nestjs/common';
import { LlmService } from '../llm/llm.service';

export enum NlpIntent {
    GREETING = 'GREETING',
    SEARCH = 'SEARCH',
    PROVIDE_LOCATION = 'PROVIDE_LOCATION',
    PROVIDE_BUDGET = 'PROVIDE_BUDGET',
    UNKNOWN = 'UNKNOWN',
}

export interface NlpResult {
    intent: NlpIntent;
    entities: {
        category?: string; // e.g. "plumber", "flat"
        location?: string; // e.g. "Enugu", "New Haven"
        budget?: number;
    };
    confidence: number;
}

@Injectable()
export class NlpService {

    constructor(private llmService: LlmService) { }

    async analyze(text: string): Promise<NlpResult> {
        const cleanedText = text.toLowerCase().trim();

        // 1. Regex (Fast Path) - High Confidence Only
        const fastResult = this.analyzeRegex(cleanedText);
        if (fastResult.confidence > 0.8) {
            return fastResult;
        }

        // 2. LLM (Smart Path) - Fallback for complex queries
        return this.analyzeWithLlm(text);
    }

    private analyzeRegex(text: string): NlpResult {
        // 1. Greeting
        if (/^(hi|hello|hey|start|menu|help)/.test(text)) {
            return { intent: NlpIntent.GREETING, entities: {}, confidence: 0.9 };
        }

        // 2. Search Intent (I need X, Find me Y)
        const searchMatch = text.match(/(?:need|find|looking for|want) (?:a )?(.+)/);
        if (searchMatch) {
            const potentialCategory = searchMatch[1];
            // Extract location if "in [Location]" is present
            const locationMatch = potentialCategory.match(/(.+) in (.+)/);

            if (locationMatch) {
                return {
                    intent: NlpIntent.SEARCH,
                    entities: {
                        category: locationMatch[1].trim(),
                        location: locationMatch[2].trim()
                    },
                    confidence: 0.85
                };
            }

            return {
                intent: NlpIntent.SEARCH,
                entities: { category: potentialCategory.trim() },
                confidence: 0.8
            };
        }

        return { intent: NlpIntent.UNKNOWN, entities: {}, confidence: 0 };
    }

    private async analyzeWithLlm(text: string): Promise<NlpResult> {
        const prompt = `
        Act as an intent classifier for a Service Marketplace.
        Analyze the following user input: "${text}"

        Output structure (JSON):
        {
            "intent": "SEARCH" | "GREETING" | "PROVIDE_LOCATION" | "PROVIDE_BUDGET" | "UNKNOWN",
            "entities": {
                "category": string | null, // e.g., "plumber", "cleaner"
                "location": string | null,
                "budget": number | null
            },
            "confidence": number // 0-1
        }
        `;

        const result = await this.llmService.extractStructuredData(prompt);

        if (!result) {
            return { intent: NlpIntent.UNKNOWN, entities: {}, confidence: 0 };
        }

        // Map string intent to Enum
        let intent = NlpIntent.UNKNOWN;
        if (result.intent && NlpIntent[result.intent as keyof typeof NlpIntent]) {
            intent = NlpIntent[result.intent as keyof typeof NlpIntent];
        }

        return {
            intent,
            entities: result.entities || {},
            confidence: result.confidence || 0.5
        };
    }
}

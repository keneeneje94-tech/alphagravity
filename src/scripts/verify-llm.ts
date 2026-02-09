
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { NlpService } from '../modules/nlp/nlp.service';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const nlpService = app.get(NlpService);

    console.log('🤖 Verifying Smart Bot (NlpService + Gemini)...\n');

    const testCases = [
        "Hi, are you there?", // Greeting (Regex)
        "I need a plumber", // Simple Search (Regex)
        "I am looking for a 3 bedroom apartment in Independence Layout, budget is 2m", // Complex (LLM)
        "Can you find me a cheap generator mechanic in New Haven urgently?", // Complex (LLM)
    ];

    for (const text of testCases) {
        console.log(`User: "${text}"`);
        try {
            const start = Date.now();
            const result = await nlpService.analyze(text);
            const duration = Date.now() - start;

            console.log(`Bot (${duration}ms):`, JSON.stringify(result, null, 2));

            if (result.intent === 'SEARCH' && duration > 200) {
                console.log("✅ Using LLM (Latency indicates API call)");
            } else if (duration < 50) {
                console.log("⚡ Using Regex (Fast path)");
            }
        } catch (error) {
            console.error("❌ Error:", error.message);
        }
        console.log('-'.repeat(40));
    }

    await app.close();
}

bootstrap();

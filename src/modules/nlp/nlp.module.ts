import { Module } from '@nestjs/common';
import { NlpService } from './nlp.service';
import { LlmModule } from '../llm/llm.module';

@Module({
    imports: [LlmModule],
    providers: [NlpService],
    exports: [NlpService],
})
export class NlpModule { }

import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
    NODE_ENV: Joi.string()
        .valid('development', 'production', 'test', 'provision')
        .default('development'),
    PORT: Joi.number().default(3000),
    DB_TYPE: Joi.string().valid('postgres', 'sqlite').default('postgres'),
    DB_HOST: Joi.string().when('DB_TYPE', { is: 'postgres', then: Joi.required() }),
    DB_PORT: Joi.number().default(5432),
    DB_USER: Joi.string().when('DB_TYPE', { is: 'postgres', then: Joi.required() }),
    DB_PASSWORD: Joi.string().when('DB_TYPE', { is: 'postgres', then: Joi.required() }),
    DB_NAME: Joi.string().when('DB_TYPE', { is: 'postgres', then: Joi.required() }),
    JWT_SECRET: Joi.string().required(),
    REDIS_HOST: Joi.string().optional().default('memory'), // Fallback to memory

    REDIS_PORT: Joi.number().default(6379),
    WHATSAPP_TOKEN: Joi.string().optional(), // Optional for now as we might be mocking
    WHATSAPP_PHONE_ID: Joi.string().optional(),
    GEMINI_API_KEY: Joi.string().optional(), // Optional to allow app to start without AI
});

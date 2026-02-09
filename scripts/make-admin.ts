import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User, UserRole } from '../src/modules/users/entities/user.entity';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const userRepository = app.get(getRepositoryToken(User));

    const targetPhone = process.argv[2];
    // Expecting raw phone since MVP stores raw phone in phoneHash

    if (!targetPhone) {
        console.error('Please provide a phone number: npx ts-node scripts/make-admin.ts <phone>');
        process.exit(1);
    }

    const user = await userRepository.findOne({ where: { phoneHash: targetPhone } });

    if (!user) {
        console.error(`User with phone ${targetPhone} not found.`);
        process.exit(1);
    }

    if (!user.roles.includes(UserRole.ADMIN)) {
        user.roles.push(UserRole.ADMIN);
        await userRepository.save(user);
        console.log(`User ${targetPhone} promoted to ADMIN.`);
    } else {
        console.log(`User ${targetPhone} is already an ADMIN.`);
    }

    await app.close();
}

bootstrap();

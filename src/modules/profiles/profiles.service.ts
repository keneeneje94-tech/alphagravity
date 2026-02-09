import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Profile } from './entities/profile.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class ProfilesService {
    constructor(
        @InjectRepository(Profile)
        private profilesRepository: Repository<Profile>,
    ) { }

    async createOrUpdate(user: User, data: Partial<Profile>): Promise<Profile> {
        let profile = await this.profilesRepository.findOne({ where: { user: { id: user.id } } });

        if (!profile) {
            profile = this.profilesRepository.create({ ...data, user });
        } else {
            Object.assign(profile, data);
        }

        return this.profilesRepository.save(profile);
    }

    async findByUser(userId: string): Promise<Profile | null> {
        return this.profilesRepository.findOne({ where: { user: { id: userId } }, relations: ['user'] });
    }
}

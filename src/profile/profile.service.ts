import { Profiletype } from '@/profile/types/profile.types';
import { IProfileResponse } from '@/profile/types/profileReponse.inferface';
import { UserEntity } from '@/user/user.entity';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async getProfile(
    currentUserid: number,
    profileUsername: string,
  ): Promise<Profiletype> {
    const profile = await this.userRepository.findOne({
      where: {
        username: profileUsername,
      },
    });

    if (!profile) {
      throw new HttpException('Profile not found', HttpStatus.NOT_FOUND);
    }

    delete profile?.password;
    delete profile?.email;

    return { ...profile, following: false };
  }

  generateProfileResponse(profile: Profiletype): IProfileResponse {
    return {
      profile,
    };
  }
}

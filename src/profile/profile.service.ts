import { FollowEntity } from '@/profile/follow.entity';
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

    @InjectRepository(FollowEntity)
    private readonly followRepository: Repository<FollowEntity>,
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

    let isFollowed = false;

    if (currentUserid) {
      const follow = await this.followRepository.findOne({
        where: {
          followerId: currentUserid,
          followingId: profile.id,
        },
      });

      isFollowed = Boolean(follow);
    }

    return { ...profile, following: isFollowed };
  }

  async followProfile(
    currentUserId: number,
    followingUsername: string,
  ): Promise<Profiletype> {
    const followingProfile = await this.userRepository.findOne({
      where: {
        username: followingUsername,
      },
    });

    if (!followingProfile) {
      throw new HttpException('Profile does not exist', HttpStatus.NOT_FOUND);
    }

    const follow = await this.followRepository.findOne({
      where: {
        followerId: currentUserId,
        followingId: followingProfile.id,
      },
    });

    if (currentUserId === followingProfile.id) {
      throw new HttpException(
        'You cant follow yourself',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!follow) {
      const newFollow = new FollowEntity();
      newFollow.followerId = currentUserId;
      newFollow.followingId = followingProfile.id;
      await this.followRepository.save(newFollow);
    }

    return { ...followingProfile, following: true };
  }

  async unfollowProfile(
    currentUserId,
    followingUsername,
  ): Promise<Profiletype> {
    const followingProfile = await this.userRepository.findOne({
      where: {
        username: followingUsername,
      },
    });

    if (!followingProfile) {
      throw new HttpException('Profile does not exist', HttpStatus.NOT_FOUND);
    }

    await this.followRepository.delete({
      followerId: currentUserId,
      followingId: followingProfile.id,
    });

    return { ...followingProfile, following: false };
  }

  generateProfileResponse(profile: Profiletype): IProfileResponse {
    delete profile?.password;
    delete profile?.email;

    return {
      profile,
    };
  }
}

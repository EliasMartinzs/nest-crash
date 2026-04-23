import { IsString } from 'class-validator';

export class UpdateUserDto {
  @IsString()
  readonly username: string;
  readonly email: string;
  readonly bio: string;
  readonly image: string;
}

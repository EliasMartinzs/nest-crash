import { UserType } from '@/types/user.type';

export type Profiletype = UserType & { following: boolean };

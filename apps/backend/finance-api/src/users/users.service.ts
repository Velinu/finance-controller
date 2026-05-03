import { PrismaService } from 'prisma/prisma.service';
import { ErrorMessages } from '../common/constants/error-messages';
import { BadRequestException, Injectable } from '@nestjs/common';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findByEmailOrElseThrow(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user)
      throw new BadRequestException(ErrorMessages.USER_EMAIL_NOT_FOUND);
    return user;
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async create(data: {
    name: string;
    email: string;
    passwordHash?: string;
    googleId?: string;
  }) {
    const existing = await this.findByEmail(data.email);

    if (existing) {
      throw new BadRequestException(ErrorMessages.USER_EMAIL_ALREADY_IN_USE);
    }

    return this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        googleId: data.googleId,
      },
    });
  }

  async updateRefreshToken(id: string, refreshToken: string | null) {
    return this.prisma.user.update({
      where: { id },
      data: { refreshToken },
    });
  }
}

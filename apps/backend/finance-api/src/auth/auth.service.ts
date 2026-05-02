import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { ErrorMessages } from 'src/common/constants/error-messages';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  private async generateTokens(userId: string, email: string) {
    const payload = { sub: userId, email };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_ACCESS_SECRET,
        expiresIn: '15m',
      }),
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: '7d',
      }),
    ]);

    return { accessToken, refreshToken };
  }

  async login(id: string, email: string) {
    const tokens = await this.generateTokens(id, email);
    await this.usersService.updateRefreshToken(id, tokens.refreshToken);
    return tokens;
  }

  async logout(id: string) {
    await this.usersService.updateRefreshToken(id, null);
  }

  async validateCredentials(email: string, password: string) {
    const user = await this.usersService.findByEmailOrElseThrow(email);

    if (!user.passwordHash) {
      throw new UnauthorizedException(ErrorMessages.UNAUTHORIZED);
    }

    const passwordMatch = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatch) {
      throw new UnauthorizedException(ErrorMessages.UNAUTHORIZED);
    }

    return user;
  }

  async validateRefreshToken(userId: string, refreshToken: string) {
    const user = await this.usersService.findById(userId);

    if (!user || !user.refreshToken) {
      throw new UnauthorizedException(ErrorMessages.UNAUTHORIZED);
    }

    const tokenMatch = await bcrypt.compare(refreshToken, user.refreshToken);

    if (!tokenMatch) {
      throw new UnauthorizedException(ErrorMessages.UNAUTHORIZED);
    }

    return user;
  }

  async refreshTokens(userId: string, refreshToken: string) {
    const user = await this.validateRefreshToken(userId, refreshToken);
    const tokens = await this.generateTokens(user.id, user.email);
    await this.updateRefreshToken(user.id, tokens.refreshToken);
    return tokens;
  }

  private async updateRefreshToken(userId: string, refreshToken: string) {
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    await this.usersService.updateRefreshToken(userId, hashedRefreshToken);
  }
}

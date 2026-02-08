import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new BadRequestException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    const user = await this.usersService.create({
      ...registerDto,
      password: hashedPassword,
    });

    const { accessToken, refreshToken, hashedRefreshTokenForDb } = await this.generateTokens(user.id);
    await this.usersService.updateRefreshToken(user.id, hashedRefreshTokenForDb);
    return { user: { id: user.id, email: user.email, name: user.name }, accessToken, refreshToken };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { accessToken, refreshToken, hashedRefreshTokenForDb } = await this.generateTokens(user.id);
    await this.usersService.updateRefreshToken(user.id, hashedRefreshTokenForDb);
    return { user: { id: user.id, email: user.email, name: user.name }, accessToken, refreshToken };
  }

  async refreshTokens(userId: string, currentRefreshToken: string) {
    const user = await this.usersService.findById(userId);
    if (!user || !user.refreshToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // This check is already done in JwtRefreshStrategy, but good for redundancy or direct calls
    const isRefreshTokenMatching = await bcrypt.compare(currentRefreshToken, user.refreshToken);
    if (!isRefreshTokenMatching) {
        throw new UnauthorizedException('Invalid refresh token');
    }

    const { accessToken, refreshToken, hashedRefreshTokenForDb } = await this.generateTokens(user.id);
    await this.usersService.updateRefreshToken(user.id, hashedRefreshTokenForDb);
    return { accessToken, refreshToken };
  }

  async generateTokens(userId: string) {
    const payload = { sub: userId };
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get('JWT_SECRET'),
      expiresIn: this.configService.get('JWT_ACCESS_TOKEN_EXPIRATION_TIME'),
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get('JWT_SECRET'),
      expiresIn: this.configService.get('JWT_REFRESH_TOKEN_EXPIRATION_TIME'),
    });
    
    const hashedRefreshTokenForDb = await bcrypt.hash(refreshToken, 10);
    return { accessToken, refreshToken, hashedRefreshTokenForDb };
  }

  async compareRefreshTokens(plainRefreshToken: string, hashedRefreshToken: string): Promise<boolean> {
    return bcrypt.compare(plainRefreshToken, hashedRefreshToken);
  }

  async invalidateRefreshToken(userId: string) {
    return this.usersService.updateRefreshToken(userId, null);
  }
}

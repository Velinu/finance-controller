import {
  Body,
  Controller,
  Post,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LocalGuard } from './guards/local.guard';
import { ZodValidationPipe } from 'src/pipes/zod-validation.pipe';
import { type LoginDto, LoginSchema } from './dto/login.dto';
import { type Request } from 'node_modules/@types/express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(LocalGuard)
  @HttpCode(HttpStatus.OK)
  @Post('login')
  signIn(
    @Req() req: Request,
    @Body(new ZodValidationPipe(LoginSchema)) _body: LoginDto,
  ) {
    const user = req.user as { id: string; email: string };
    return this.authService.login(user.id, user.email);
  }
}

import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import { type Request, type Response } from 'express';
import { JwtGuard } from 'src/auth/guards/jwt.guard';
import { InsightsService } from './insights.service';

@UseGuards(JwtGuard)
@Controller('insights')
export class InsightsController {
  constructor(private readonly insightsService: InsightsService) {}

  @Get('stream')
  async stream(@Req() req: Request, @Res() res: Response) {
    const user = req.user as { id: string; email: string };
    return this.insightsService.streamInsights(user.id, res);
  }
}

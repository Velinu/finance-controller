import {
  BadRequestException,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { type Request } from 'express';
import { JwtGuard } from 'src/auth/guards/jwt.guard';
import { TransactionsService } from './transactions.service';
import { ErrorMessages } from 'src/common/constants/error-messages';
import { ZodValidationPipe } from 'src/pipes/zod-validation.pipe';
import { type PaginationDto, PaginationSchema } from './dto/transactions.dto';

@UseGuards(JwtGuard)
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Post('upload')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() req: Request,
  ) {
    if (!file) {
      throw new BadRequestException(ErrorMessages.NO_FILE_UPLOADED);
    }

    /* if (!file.filename.endsWith('.csv')) {
      throw new BadRequestException(ErrorMessages.NO_FILE_UPLOADED);
    } */
    const user = req.user as { id: string; email: string };
    return this.transactionsService.importFromCSV(file.buffer, user.id);
  }

  @Get('page')
  @HttpCode(HttpStatus.OK)
  async findAll(
    @Req() req: Request,
    @Query(new ZodValidationPipe(PaginationSchema)) params: PaginationDto,
  ) {
    const user = req.user as { id: string; email: string };
    return this.transactionsService.getAllPaginated(user.id, params);
  }

  @Get('kpi')
  @HttpCode(HttpStatus.OK)
  async findKpi(@Req() req: Request) {
    const user = req.user as { id: string; email: string };
    return this.transactionsService.getKpi(user.id);
  }
}

import { Module } from '@nestjs/common';
import { TransactionsModule } from '../transactions/transactions.module';
import { InsightsController } from './insights.controller';
import { InsightsService } from './insights.service';

@Module({
  imports: [TransactionsModule],
  providers: [InsightsService],
  controllers: [InsightsController],
})
export class InsightsModule {}

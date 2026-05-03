import { Injectable } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async findByKeyword(keyword: string) {
    return this.prisma.category.findFirst({
      where: { name: keyword },
    });
  }

  async findAll() {
    return this.prisma.category.findMany();
  }
}

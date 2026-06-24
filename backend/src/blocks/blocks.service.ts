import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBlockDto } from './dto/create-block.dto';
import { UpdateBlockDto } from './dto/update-block.dto';
import { ReorderBlocksDto } from './dto/reorder-blocks.dto';

@Injectable()
export class BlocksService {
  constructor(private readonly prisma: PrismaService) {}

  findByPage(pageId: string) {
    return this.prisma.block.findMany({
      where: { pageId },
      orderBy: { position: 'asc' },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.block.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Blok bulunamadı');
    return item;
  }

  async create(dto: CreateBlockDto) {
    const count = await this.prisma.block.count({ where: { pageId: dto.pageId } });
    return this.prisma.block.create({
      data: { ...dto, position: dto.position ?? count },
    });
  }

  async update(id: string, dto: UpdateBlockDto) {
    await this.findOne(id);
    return this.prisma.block.update({ where: { id }, data: dto });
  }

  async reorder(dto: ReorderBlocksDto) {
    await Promise.all(
      dto.items.map((item) =>
        this.prisma.block.update({
          where: { id: item.id },
          data: { position: item.position },
        }),
      ),
    );
    return this.findByPage(dto.pageId);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.block.delete({ where: { id } });
  }
}

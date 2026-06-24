import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDecisionDto } from './dto/create-decision.dto';
import { UpdateDecisionDto } from './dto/update-decision.dto';
import { AddApprovalStepDto, ReviewApprovalDto } from './dto/review-approval.dto';

@Injectable()
export class DecisionsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(organizationId?: string) {
    return this.prisma.decision.findMany({
      where: organizationId ? { organizationId } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        page: { select: { id: true, title: true, slug: true } },
        approvalSteps: {
          orderBy: { stepOrder: 'asc' },
          include: { teamMember: { include: { user: { select: { id: true, name: true, email: true } } } } },
        },
      },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.decision.findUnique({
      where: { id },
      include: {
        page: true,
        approvalSteps: {
          orderBy: { stepOrder: 'asc' },
          include: { teamMember: { include: { user: true } } },
        },
      },
    });
    if (!item) throw new NotFoundException('Karar kaydı bulunamadı');
    return item;
  }

  create(dto: CreateDecisionDto) {
    return this.prisma.decision.create({
      data: dto,
      include: { approvalSteps: true },
    });
  }

  async update(id: string, dto: UpdateDecisionDto) {
    await this.findOne(id);
    return this.prisma.decision.update({ where: { id }, data: dto });
  }

  async addApprovalStep(dto: AddApprovalStepDto) {
    const decision = await this.findOne(dto.decisionId);
    const count = decision.approvalSteps.length;
    const step = await this.prisma.approvalStep.create({
      data: {
        decisionId: dto.decisionId,
        teamMemberId: dto.teamMemberId,
        stepOrder: dto.stepOrder ?? count,
      },
      include: { teamMember: { include: { user: true } } },
    });
    if (decision.status === 'proposed') {
      await this.prisma.decision.update({
        where: { id: dto.decisionId },
        data: { status: 'in_review' },
      });
    }
    return step;
  }

  async reviewApproval(dto: ReviewApprovalDto) {
    const step = await this.prisma.approvalStep.findUnique({
      where: { id: dto.stepId },
      include: { decision: { include: { approvalSteps: true } } },
    });
    if (!step) throw new NotFoundException('Onay adımı bulunamadı');
    if (step.status !== 'pending') {
      throw new BadRequestException('Bu onay adımı zaten tamamlanmış.');
    }

    await this.prisma.approvalStep.update({
      where: { id: dto.stepId },
      data: { status: dto.status, comment: dto.comment ?? '', decidedAt: new Date() },
    });

    if (dto.status === 'rejected') {
      await this.prisma.decision.update({
        where: { id: step.decisionId },
        data: { status: 'rejected' },
      });
      return { decisionStatus: 'rejected' };
    }

    const pending = step.decision.approvalSteps.filter((s) => s.id !== dto.stepId && s.status === 'pending');
    if (pending.length === 0) {
      await this.prisma.decision.update({
        where: { id: step.decisionId },
        data: { status: 'approved' },
      });
      return { decisionStatus: 'approved' };
    }
    return { decisionStatus: 'in_review' };
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.decision.delete({ where: { id } });
  }
}

import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { TeamMembersModule } from './team-members/team-members.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { SettingsModule } from './settings/settings.module';
import { PagesModule } from './pages/pages.module';
import { BlocksModule } from './blocks/blocks.module';
import { DecisionsModule } from './decisions/decisions.module';
import { PageSessionsModule } from './page-sessions/page-sessions.module';
import { PublicModule } from './public/public.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    HealthModule,
    DashboardModule,
    OrganizationsModule,
    TeamMembersModule,
    AuditLogsModule,
    SettingsModule,
    PagesModule,
    BlocksModule,
    DecisionsModule,
    PageSessionsModule,
    PublicModule,
  ],
})
export class AppModule {}

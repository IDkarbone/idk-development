import { Client, Collection, CommandInteraction, ButtonInteraction, SelectMenuInteraction, ModalSubmitInteraction } from 'discord.js';

export interface ICommand {
  data: any;
  execute: (interaction: CommandInteraction) => Promise<void>;
  cooldown?: number;
}

export interface IButton {
  customId: string;
  execute: (interaction: ButtonInteraction) => Promise<void>;
}

export interface ISelectMenu {
  customId: string;
  execute: (interaction: SelectMenuInteraction) => Promise<void>;
}

export interface IModal {
  customId: string;
  execute: (interaction: ModalSubmitInteraction) => Promise<void>;
}

export interface IBotClient extends Client {
  commands: Collection<string, ICommand>;
  buttons: Collection<string, IButton>;
  selectMenus: Collection<string, ISelectMenu>;
  modals: Collection<string, IModal>;
  cooldowns: Collection<string, Collection<string, number>>;
}

export interface IConfig {
  discord: {
    token: string;
    clientId: string;
    clientSecret: string;
    guildId: string;
  };
  database: {
    url: string;
  };
  dashboard: {
    url: string;
    port: number;
    host: string;
  };
  oauth2: {
    redirectUri: string;
    sessionSecret: string;
  };
  tebex: {
    apiKey: string;
    webhookSecret: string;
  };
  api: {
    port: number;
    host: string;
  };
}

export interface IUser {
  id: string;
  discordId: string;
  username: string;
  email?: string;
  avatar?: string;
  isPremium: boolean;
  role: string;
  language: string;
  theme: string;
}

export interface ITicket {
  id: string;
  ticketId: string;
  guildId: string;
  userId: string;
  channelId?: string;
  subject: string;
  category: string;
  description: string;
  status: 'open' | 'closed' | 'locked' | 'archived';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  assignedTo?: string;
  createdAt: Date;
  closedAt?: Date;
  responseTime?: number;
  resolutionTime?: number;
}

export interface IOrder {
  id: string;
  orderId: string;
  userId: string;
  totalAmount: number;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  paymentMethod?: string;
  tebexOrderId?: string;
  items: any[];
  createdAt: Date;
  completedAt?: Date;
}

export interface IReview {
  id: string;
  userId: string;
  rating: number;
  comment: string;
  isPublished: boolean;
  publishedAt?: Date;
  createdAt: Date;
}

export interface ILog {
  id: string;
  guildId: string;
  userId?: string;
  type: string;
  action: string;
  details?: string;
  severity: 'info' | 'warning' | 'error';
  createdAt: Date;
}

export interface IStatistic {
  totalClients: number;
  totalTickets: number;
  totalCommands: number;
  revenue: number;
  totalServers: number;
  totalMembers: number;
  avgResponseTime: number;
  uptime: number;
}

export type TicketCategory = 
  | 'fivem_development'
  | 'web_development'
  | 'support'
  | 'tebex_invoice'
  | 'question'
  | 'bug'
  | 'recruitment'
  | 'partnership'
  | 'report';

export type UserRole = 'admin' | 'support' | 'developer' | 'client' | 'manager' | 'user';

export type PermissionType = 'admin' | 'support' | 'developer' | 'client' | 'manager';

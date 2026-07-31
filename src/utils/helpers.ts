import { User, GuildMember } from 'discord.js';

export const isStaff = (member: GuildMember): boolean => {
  return member.permissions.has('ModerateMembers') || member.permissions.has('Administrator');
};

export const isAdmin = (member: GuildMember): boolean => {
  return member.permissions.has('Administrator');
};

export const isBotOwner = (userId: string): boolean => {
  return userId === process.env.BOT_OWNER_ID;
};

export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
};

export const formatTime = (seconds: number): string => {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
  return `${Math.floor(seconds / 86400)}j ${Math.floor((seconds % 86400) / 3600)}h`;
};

export const generateId = (prefix: string): string => {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const truncate = (str: string, length: number): string => {
  if (str.length <= length) return str;
  return str.substring(0, length - 3) + '...';
};

export const removeMarkdown = (str: string): string => {
  return str
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/__/g, '')
    .replace(/_/g, '')
    .replace(/~~(?=\S)/gm, '')
    .replace(/~~$/gm, '');
};

export const parseTime = (timeString: string): number => {
  const units: { [key: string]: number } = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  const match = timeString.match(/(\d+)([smhd])/i);
  if (!match) return 0;

  const amount = parseInt(match[1]);
  const unit = match[2].toLowerCase();

  return amount * (units[unit] || 0);
};

export const chunk = <T>(array: T[], size: number): T[][] => {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};

export const sleep = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const mentionUser = (userId: string): string => {
  return `<@${userId}>`;
};

export const mentionRole = (roleId: string): string => {
  return `<@&${roleId}>`;
};

export const mentionChannel = (channelId: string): string => {
  return `<#${channelId}>`;
};

export const randomColor = (): number => {
  return Math.floor(Math.random() * 0xffffff);
};

export const paginate = <T>(array: T[], page: number, pageSize: number = 10): { items: T[]; totalPages: number } => {
  const totalPages = Math.ceil(array.length / pageSize);
  const start = (page - 1) * pageSize;
  const items = array.slice(start, start + pageSize);

  return { items, totalPages };
};

export const percentageChange = (newValue: number, oldValue: number): number => {
  if (oldValue === 0) return 100;
  return ((newValue - oldValue) / oldValue) * 100;
};

export const capitalize = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};

export const camelCase = (str: string): string => {
  return str.replace(/[-_\s](.)/g, (_, c) => c.toUpperCase());
};

export const getCategoryEmoji = (category: string): string => {
  const emojis: { [key: string]: string } = {
    fivem_development: '🎮',
    web_development: '🌐',
    support: '🆘',
    tebex_invoice: '💳',
    question: '❓',
    bug: '🐛',
    recruitment: '👥',
    partnership: '🤝',
    report: '📋',
  };
  return emojis[category] || '📌';
};

export const getPriorityColor = (priority: string): number => {
  const colors: { [key: string]: number } = {
    low: 0x43B581,
    normal: 0x5865F2,
    high: 0xFFA500,
    urgent: 0xF04747,
  };
  return colors[priority] || 0x5865F2;
};

export const getPriorityEmoji = (priority: string): string => {
  const emojis: { [key: string]: string } = {
    low: '🟢',
    normal: '🔵',
    high: '🟠',
    urgent: '🔴',
  };
  return emojis[priority] || '⚪';
};

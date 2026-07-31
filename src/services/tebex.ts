import axios, { AxiosInstance } from 'axios';
import logger from '@/utils/logger.js';
import config from '@/config/index.js';
import DatabaseService from './database.js';
import { PrismaClient } from '@prisma/client';

class TebexService {
  private api: AxiosInstance;
  private prisma: PrismaClient;

  constructor() {
    this.api = axios.create({
      baseURL: 'https://api.tebex.io/api',
      headers: {
        'X-API-Token': config.tebex.apiKey,
        'Content-Type': 'application/json',
      },
    });

    this.prisma = DatabaseService.getInstance();
  }

  async getAccount() {
    try {
      const response = await this.api.get('/account');
      return response.data;
    } catch (error) {
      logger.error('Erreur lors de la récupération du compte Tebex:', error);
      throw error;
    }
  }

  async getProducts() {
    try {
      const response = await this.api.get('/products');
      return response.data;
    } catch (error) {
      logger.error('Erreur lors de la récupération des produits Tebex:', error);
      throw error;
    }
  }

  async getOrders() {
    try {
      const response = await this.api.get('/orders');
      return response.data;
    } catch (error) {
      logger.error('Erreur lors de la récupération des commandes Tebex:', error);
      throw error;
    }
  }

  async getOrder(orderId: string) {
    try {
      const response = await this.api.get(`/orders/${orderId}`);
      return response.data;
    } catch (error) {
      logger.error('Erreur lors de la récupération de la commande Tebex:', error);
      throw error;
    }
  }

  async syncProducts(): Promise<void> {
    try {
      const tebexProducts = await this.getProducts();

      for (const product of tebexProducts) {
        const existing = await this.prisma.product.findUnique({
          where: { tebexProductId: product.id.toString() },
        });

        if (!existing) {
          await this.prisma.product.create({
            data: {
              name: product.name,
              description: product.description,
              price: product.price / 100, // Convertir depuis cents
              tebexProductId: product.id.toString(),
              category: product.category || 'Uncategorized',
              isActive: true,
              image: product.image || null,
            },
          });
        } else {
          await this.prisma.product.update({
            where: { tebexProductId: product.id.toString() },
            data: {
              name: product.name,
              description: product.description,
              price: product.price / 100,
              category: product.category || 'Uncategorized',
              image: product.image || null,
            },
          });
        }
      }

      logger.info(`✅ ${tebexProducts.length} produits synchronisés depuis Tebex`);
    } catch (error) {
      logger.error('Erreur lors de la synchronisation des produits Tebex:', error);
      throw error;
    }
  }

  async syncOrders(): Promise<void> {
    try {
      const tebexOrders = await this.getOrders();

      for (const order of tebexOrders) {
        const existing = await this.prisma.order.findUnique({
          where: { tebexOrderId: order.id.toString() },
        });

        if (!existing && order.customer?.uuid) {
          await this.prisma.order.create({
            data: {
              orderId: `order_${Date.now()}`,
              userId: order.customer.uuid,
              totalAmount: order.total_price / 100,
              status: order.status === 'completed' ? 'completed' : 'pending',
              paymentMethod: order.payment_method,
              tebexOrderId: order.id.toString(),
              items: JSON.stringify(order.items || []),
              completedAt: order.status === 'completed' ? new Date(order.created_at) : null,
            },
          });
        } else if (existing) {
          await this.prisma.order.update({
            where: { tebexOrderId: order.id.toString() },
            data: {
              status: order.status === 'completed' ? 'completed' : 'pending',
              completedAt: order.status === 'completed' ? new Date(order.created_at) : null,
            },
          });
        }
      }

      logger.info(`✅ ${tebexOrders.length} commandes synchronisées depuis Tebex`);
    } catch (error) {
      logger.error('Erreur lors de la synchronisation des commandes Tebex:', error);
      throw error;
    }
  }

  async createPromotion(code: string, discountType: 'percentage' | 'fixed', discountValue: number, maxUses?: number, expiresAt?: Date) {
    try {
      const promotion = await this.prisma.promotion.create({
        data: {
          code,
          discountType,
          discountValue: discountValue,
          maxUses: maxUses || null,
          expiresAt: expiresAt || null,
        },
      });

      logger.info(`Promotion créée: ${code}`);
      return promotion;
    } catch (error) {
      logger.error('Erreur lors de la création de la promotion:', error);
      throw error;
    }
  }

  async getPromotions() {
    try {
      return await this.prisma.promotion.findMany({
        where: { isActive: true },
      });
    } catch (error) {
      logger.error('Erreur lors de la récupération des promotions:', error);
      throw error;
    }
  }

  async disablePromotion(code: string) {
    try {
      return await this.prisma.promotion.update({
        where: { code },
        data: { isActive: false },
      });
    } catch (error) {
      logger.error('Erreur lors de la désactivation de la promotion:', error);
      throw error;
    }
  }

  validateWebhook(signature: string, payload: string): boolean {
    // Implémentation simple - à adapter selon la documentation Tebex
    const crypto = require('crypto');
    const hash = crypto
      .createHmac('sha256', config.tebex.webhookSecret)
      .update(payload)
      .digest('hex');

    return hash === signature;
  }

  async handleWebhook(data: any): Promise<void> {
    try {
      const eventType = data.event;

      switch (eventType) {
        case 'order.complete':
          await this.handleOrderComplete(data.data);
          break;
        case 'order.create':
          await this.handleOrderCreate(data.data);
          break;
        default:
          logger.info(`Événement Tebex non géré: ${eventType}`);
      }
    } catch (error) {
      logger.error('Erreur lors du traitement du webhook Tebex:', error);
      throw error;
    }
  }

  private async handleOrderComplete(orderData: any): Promise<void> {
    try {
      logger.info(`Commande Tebex complétée: ${orderData.id}`);
      // Logique personnalisée pour gérer la complétion de la commande
    } catch (error) {
      logger.error('Erreur lors du traitement de la commande complétée:', error);
    }
  }

  private async handleOrderCreate(orderData: any): Promise<void> {
    try {
      logger.info(`Nouvelle commande Tebex: ${orderData.id}`);
      // Logique personnalisée pour gérer la création de commande
    } catch (error) {
      logger.error('Erreur lors du traitement de la nouvelle commande:', error);
    }
  }
}

export default new TebexService();

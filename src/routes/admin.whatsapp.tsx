import { createFileRoute } from '@tanstack/react-router';
import { WhatsAppPage } from '@/features/admin/components/WhatsAppPage';

export const Route = createFileRoute('/admin/whatsapp')({ component: WhatsAppPage });

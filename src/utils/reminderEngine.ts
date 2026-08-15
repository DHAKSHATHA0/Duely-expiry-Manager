import { ServiceItem, ServiceStatus, AppNotification } from '../types';

export function calculateDaysRemaining(renewalDateStr: string): number {
  if (!renewalDateStr) return 999;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const targetDate = new Date(renewalDateStr);
  targetDate.setHours(0, 0, 0, 0);

  const diffTime = targetDate.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function determineServiceStatus(renewalDateStr: string): ServiceStatus {
  const daysLeft = calculateDaysRemaining(renewalDateStr);
  if (daysLeft < 0) return 'Expired';
  if (daysLeft <= 14) return 'Expiring Soon';
  return 'Active';
}

export function checkAndGenerateNotifications(services: ServiceItem[], existingNotifications: AppNotification[]): AppNotification[] {
  const newNotifications: AppNotification[] = [...existingNotifications];
  let changed = false;

  services.forEach(service => {
    if (!service.reminderEnabled) return;

    const daysLeft = calculateDaysRemaining(service.renewalDate);

    // Check if notification already generated recently for this service and condition
    const existingForService = newNotifications.find(n => n.serviceId === service.id && !n.isDismissed);

    if (daysLeft < 0) {
      if (!existingForService || existingForService.type !== 'expired') {
        newNotifications.unshift({
          id: `notif_exp_${service.id}_${Date.now()}`,
          serviceId: service.id,
          title: `Expired: ${service.name}`,
          message: `${service.name} (${service.category}) expired on ${service.renewalDate}. Update your plan or renew now.`,
          type: 'expired',
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          isRead: false,
          isDismissed: false,
        });
        changed = true;
      }
    } else if (daysLeft <= 7) {
      if (!existingForService || (existingForService.type !== 'warning' && existingForService.type !== 'expired')) {
        newNotifications.unshift({
          id: `notif_warn_${service.id}_${Date.now()}`,
          serviceId: service.id,
          title: `Upcoming Renewal: ${service.name}`,
          message: `${service.name} expires in ${daysLeft === 0 ? 'today!' : `${daysLeft} day(s)`}. Renewal date: ${service.renewalDate}.`,
          type: daysLeft <= 3 ? 'warning' : 'reminder',
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          isRead: false,
          isDismissed: false,
        });
        changed = true;
      }
    }
  });

  return newNotifications;
}

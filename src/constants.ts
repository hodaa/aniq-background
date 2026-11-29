export const CRON_JOB = {
  PAYMOB_RECONCILIATION: 'paymob-reconciliation',
  SHIPPING_COMPENSATION: 'shipping-compensation',
  EXPIRED_CONFIRMATION_RELEASE: 'expired-confirmation-release',
  ORDER_CANCELLATION: 'order-cancellation',
  PRODUCT_REVIEW: 'product-review',
} as const;

export type CronJobName = (typeof CRON_JOB)[keyof typeof CRON_JOB];

export const CRON_JOB_ENDPOINT: Record<CronJobName, string> = {
  [CRON_JOB.PAYMOB_RECONCILIATION]: '/api/v1/internal/cron/paymob-reconciliation',
  [CRON_JOB.SHIPPING_COMPENSATION]: '/api/v1/internal/cron/shipping-compensation',
  [CRON_JOB.EXPIRED_CONFIRMATION_RELEASE]: '/api/v1/internal/cron/expired-confirmation-release',
  [CRON_JOB.ORDER_CANCELLATION]: '/api/v1/internal/cron/order-cancellation',
  [CRON_JOB.PRODUCT_REVIEW]: '/api/v1/internal/cron/product-review',
};

export const CRON_SCHEDULE = {
  EVERY_FIVE_MINUTES: '*/5 * * * *',
  EVERY_FIFTEEN_MINUTES: '*/15 * * * *',
  DAILY_MIDNIGHT: '0 0 * * *'
} as const;

export const CRON_JOBS_BY_SCHEDULE: Record<string, readonly CronJobName[]> = {
  [CRON_SCHEDULE.EVERY_FIVE_MINUTES]: [
    CRON_JOB.PAYMOB_RECONCILIATION,
    CRON_JOB.SHIPPING_COMPENSATION,
    CRON_JOB.PRODUCT_REVIEW,
  ],
  [CRON_SCHEDULE.EVERY_FIFTEEN_MINUTES]: [CRON_JOB.EXPIRED_CONFIRMATION_RELEASE],
  [CRON_SCHEDULE.DAILY_MIDNIGHT]: [CRON_JOB.ORDER_CANCELLATION]
};

export const CRON_EVENT = {
  JOB_STARTED: 'cron.job.started',
  JOB_SUCCEEDED: 'cron.job.succeeded',
  JOB_HTTP_ERROR: 'cron.job.http_error',
  JOB_NETWORK_ERROR: 'cron.job.network_error',
  JOB_FAILED: 'cron.job.failed'
} as const;

export const HTTP_METHOD = { GET: 'GET' } as const;
export const HTTP_HEADER = { ACCEPT: 'Accept', AUTHORIZATION: 'Authorization' } as const;
export const MEDIA_TYPE = { JSON: 'application/json' } as const;
export const WORKER_MESSAGE = {
  METHOD_NOT_ALLOWED: 'Method Not Allowed',
  RUNNING: 'ANIQ cron worker is running'
} as const;

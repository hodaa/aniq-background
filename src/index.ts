import {
  CRON_EVENT,
  CRON_JOB_ENDPOINT,
  CRON_JOBS_BY_SCHEDULE,
  HTTP_HEADER,
  HTTP_METHOD,
  MEDIA_TYPE,
  WORKER_MESSAGE,
  type CronJobName
} from './constants';

export interface Env {
  BACKEND_URL: string;
  CRON_SECRET: string;
}

function jobsForCron(cron: string): CronJobName[] {
  return [...(CRON_JOBS_BY_SCHEDULE[cron] ?? [])];
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function safeEndpoint(url: string): string {
  const parsed = new URL(url);
  return `${parsed.origin}${parsed.pathname}`;
}

async function runJob(job: CronJobName, env: Env): Promise<void> {
  const url = new URL(CRON_JOB_ENDPOINT[job], env.BACKEND_URL).toString();
  const endpoint = safeEndpoint(url);
  console.log(JSON.stringify({ event: CRON_EVENT.JOB_STARTED, job, endpoint }));

  let response: Response;
  try {
    response = await fetch(url, {
      method: HTTP_METHOD.GET,
      headers: {
        [HTTP_HEADER.AUTHORIZATION]: `Bearer ${env.CRON_SECRET}`,
        [HTTP_HEADER.ACCEPT]: MEDIA_TYPE.JSON
      }
    });
  } catch (error) {
    const message = errorMessage(error);
    console.error(JSON.stringify({ event: CRON_EVENT.JOB_NETWORK_ERROR, job, endpoint, message }));
    throw new Error(`${job} network request failed: ${message}`);
  }

  if (!response.ok) {
    const responseBody = (await response.text()).slice(0, 500);
    console.error(JSON.stringify({
      event: CRON_EVENT.JOB_HTTP_ERROR,
      job,
      endpoint,
      status: response.status,
      responseBody
    }));
    throw new Error(`${job} failed with HTTP ${response.status}`);
  }

  console.log(JSON.stringify({ event: CRON_EVENT.JOB_SUCCEEDED, job, endpoint, status: response.status }));
}

const worker: ExportedHandler<Env> = {
  async scheduled(controller, env): Promise<void> {
    const jobs = jobsForCron(controller.cron);
    if (jobs.length === 0) {
      console.warn(`No jobs configured for cron expression: ${controller.cron}`);
      return;
    }

    const results = await Promise.allSettled(jobs.map((job) => runJob(job, env)));
    const failures = results.filter((result): result is PromiseRejectedResult => result.status === 'rejected');
    for (const [index, result] of results.entries()) {
      if (result.status === 'rejected') {
        console.error(JSON.stringify({
          event: CRON_EVENT.JOB_FAILED,
          job: jobs[index],
          message: errorMessage(result.reason)
        }));
      }
    }

    if (failures.length > 0) {
      throw new Error(`${failures.length} of ${jobs.length} cron jobs failed`);
    }
  },

  async fetch(request): Promise<Response> {
    if (request.method !== HTTP_METHOD.GET) {
      return new Response(WORKER_MESSAGE.METHOD_NOT_ALLOWED, { status: 405 });
    }
    return new Response(WORKER_MESSAGE.RUNNING, { status: 200 });
  }
};

export { worker as default };

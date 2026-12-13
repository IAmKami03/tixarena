import { Request, Response } from 'express'
import { startEmailCron } from '../jobs/emailCron.js'
import { isAuthorizedCronCall } from '../lib/cronAuth.js'
import { sendTsRestError, sendTsRestSuccess } from '../lib/responseHandler.js'
import tryCatchWrapper from '../lib/tryCatchWrapper.js'

export const checkEmailCron = tryCatchWrapper(async (req: Request, res: Response) => {
  // Vercel Cron sends `Authorization: Bearer <CRON_SECRET>`, not x-cron-secret,
  // so share the same check the other cron endpoints use.
  if (!isAuthorizedCronCall(req)) {
    return sendTsRestError(res, 401, 'Unauthorized: invalid or missing CRON_SECRET')
  }

  const result = await startEmailCron()

  return sendTsRestSuccess(res, 200, {
    success: true,
    message: 'Email cron job completed',
    body: result,
  })
})
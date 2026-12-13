import { Request, Response } from 'express'
import { sendDailySalesSummaries } from '../jobs/dailySalesSummaryCron.js'
import { processDuePayouts } from '../jobs/payoutCron.js'
import { expirePromotions } from '../jobs/promotionExpiryCron.js'
import { isAuthorizedCronCall } from '../lib/cronAuth.js'
import { sendTsRestError, sendTsRestSuccess } from '../lib/responseHandler.js'
import tryCatchWrapper from '../lib/tryCatchWrapper.js'

export const checkPayoutCron = tryCatchWrapper(async (req: Request, res: Response) => {
  if (!isAuthorizedCronCall(req)) {
    return sendTsRestError(res, 401, 'Unauthorized: invalid or missing CRON_SECRET')
  }

  const result = await processDuePayouts()

  return sendTsRestSuccess(res, 200, {
    success: true,
    message: 'Payout cron job completed',
    body: result,
  })
})

export const checkPromotionExpiryCron = tryCatchWrapper(async (req: Request, res: Response) => {
  if (!isAuthorizedCronCall(req)) {
    return sendTsRestError(res, 401, 'Unauthorized: invalid or missing CRON_SECRET')
  }

  const result = await expirePromotions()

  return sendTsRestSuccess(res, 200, {
    success: true,
    message: 'Promotion expiry cron job completed',
    body: result,
  })
})

export const checkDailySalesSummaryCron = tryCatchWrapper(async (req: Request, res: Response) => {
  if (!isAuthorizedCronCall(req)) {
    return sendTsRestError(res, 401, 'Unauthorized: invalid or missing CRON_SECRET')
  }

  const result = await sendDailySalesSummaries()

  return sendTsRestSuccess(res, 200, {
    success: true,
    message: 'Daily sales summary cron job completed',
    body: result,
  })
})

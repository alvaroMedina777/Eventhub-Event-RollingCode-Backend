import * as conciergeService from "../services/concierge.service.js";

export const sendConciergeMessage = async (req, res) => {
  const result = await conciergeService.getConciergeResponse(req.body.message);

  return res.status(200).json({
    ok: true,
    ...result,
  });
};
